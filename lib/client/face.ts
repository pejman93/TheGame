/**
 * Finds a face in a photo and cuts out the head, on the creator's own device.
 * The cut-out (a small oval image with soft edges) takes over the news
 * anchor's head in the breaking-news scene. Nothing here is sent anywhere:
 * only the finished head image is uploaded, together with the other photos.
 */

/** Where the head is in a photo, in the photo's own pixels. */
export interface HeadGeo {
  /** Center of the head oval. */
  cx: number;
  cy: number;
  /** Height of the oval (its width is HEAD_ASPECT times this). */
  h: number;
  /** How much the head leans, in degrees (positive: clockwise). */
  tilt: number;
  /** The mouth line inside the oval: 0 is the top, 1 the bottom. */
  mouth: number;
}

export const HEAD_ASPECT = 0.8;
/** Size of the cut-out image. */
export const HEAD_W = 240;
export const HEAD_H = 300;
export const DEFAULT_MOUTH = 0.72;

type FaceApi = typeof import("@vladmandic/face-api");
let api: Promise<FaceApi> | null = null;

/** Loads the detector (about 0.6 MB) the first time it's needed. */
function loadApi(): Promise<FaceApi> {
  if (!api) {
    api = (async () => {
      const faceapi = await import("@vladmandic/face-api");
      // The bundled TensorFlow picks WebGL when it can, else the CPU.
      await (faceapi.tf as unknown as { ready?: () => Promise<void> }).ready?.();
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri("/models/face"),
        faceapi.nets.faceLandmark68TinyNet.loadFromUri("/models/face"),
      ]);
      return faceapi;
    })();
    api.catch(() => {
      api = null; // let a later photo try again
    });
  }
  return api;
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read that image"));
    img.src = src;
  });
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Turns 68 face landmarks into a head oval that includes hair and chin. */
export function headFromLandmarks(points: { x: number; y: number }[]): HeadGeo {
  const avg = (from: number, to: number) => {
    let x = 0;
    let y = 0;
    for (let i = from; i <= to; i++) {
      x += points[i].x;
      y += points[i].y;
    }
    const n = to - from + 1;
    return { x: x / n, y: y / n };
  };
  const leftEye = avg(36, 41);
  const rightEye = avg(42, 47);
  const tilt = (Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x) * 180) / Math.PI;
  const c = { x: (leftEye.x + rightEye.x) / 2, y: (leftEye.y + rightEye.y) / 2 };

  // Work in a "level" copy of the face, then turn the result back.
  const rad = (-tilt * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const level = points.map((p) => ({
    x: c.x + (p.x - c.x) * cos - (p.y - c.y) * sin,
    y: c.y + (p.x - c.x) * sin + (p.y - c.y) * cos,
  }));

  const jaw = level.slice(0, 17);
  const minX = Math.min(...jaw.map((p) => p.x));
  const maxX = Math.max(...jaw.map((p) => p.x));
  const browY = Math.min(...level.slice(17, 27).map((p) => p.y));
  const chinY = level[8].y;
  const faceH = Math.max(1, chinY - browY);

  let top = browY - faceH * 0.72; // forehead and hair
  let bottom = chinY + faceH * 0.07;
  let h = bottom - top;
  const w = (maxX - minX) * 1.16;
  if (w > h * HEAD_ASPECT) {
    const grow = w / HEAD_ASPECT - h;
    top -= grow * 0.6;
    bottom += grow * 0.4;
    h = bottom - top;
  }
  const mouthY = (level[48].y + level[54].y) / 2;

  // Center of the oval, turned back into the photo's own angle.
  const qx = (minX + maxX) / 2 - c.x;
  const qy = (top + bottom) / 2 - c.y;
  const back = (tilt * Math.PI) / 180;
  return {
    cx: c.x + qx * Math.cos(back) - qy * Math.sin(back),
    cy: c.y + qx * Math.sin(back) + qy * Math.cos(back),
    h,
    tilt: clamp(tilt, -35, 35),
    mouth: clamp((mouthY - top) / h, 0.5, 0.92),
  };
}

/** Finds the biggest clear face in the photo. Resolves null when there is none. */
export async function findHead(img: HTMLImageElement): Promise<HeadGeo | null> {
  const faceapi = await loadApi();
  for (const inputSize of [416, 608]) {
    const result = await faceapi
      .detectSingleFace(img, new faceapi.TinyFaceDetectorOptions({ inputSize, scoreThreshold: 0.45 }))
      .withFaceLandmarks(true);
    if (result) {
      const box = result.detection.box;
      // Ignore tiny faces in the background: they'd be a blurry mess on the anchor.
      if (box.height < img.naturalHeight * 0.06 && box.height < 48) return null;
      return headFromLandmarks(result.landmarks.positions);
    }
  }
  return null;
}

/** A starting oval for placing the head by hand. */
export function guessHead(img: HTMLImageElement): HeadGeo {
  const h = Math.min(img.naturalHeight, img.naturalWidth / HEAD_ASPECT) * 0.55;
  return { cx: img.naturalWidth / 2, cy: img.naturalHeight * 0.42, h, tilt: 0, mouth: DEFAULT_MOUTH };
}

/** Cuts the head out as a small image with soft oval edges (WebP or PNG, with transparency). */
export async function cutHead(img: HTMLImageElement, geo: HeadGeo): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = HEAD_W;
  canvas.height = HEAD_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser can't cut photos");
  ctx.imageSmoothingQuality = "high";

  const s = HEAD_H / geo.h;
  ctx.save();
  ctx.translate(HEAD_W / 2, HEAD_H / 2);
  ctx.rotate((-geo.tilt * Math.PI) / 180);
  ctx.scale(s, s);
  ctx.drawImage(img, -geo.cx, -geo.cy);
  ctx.restore();

  // Soft oval edge.
  ctx.globalCompositeOperation = "destination-in";
  ctx.save();
  ctx.translate(HEAD_W / 2, HEAD_H / 2);
  ctx.scale(1, HEAD_H / HEAD_W);
  const r = HEAD_W / 2;
  const fade = ctx.createRadialGradient(0, 0, r * 0.8, 0, 0, r);
  fade.addColorStop(0, "rgba(0,0,0,1)");
  fade.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = fade;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const encode = (type: string, quality?: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  const webp = await encode("image/webp", 0.86);
  if (webp && webp.type === "image/webp") return webp;
  const png = await encode("image/png");
  if (!png) throw new Error("Could not process image");
  return png;
}
