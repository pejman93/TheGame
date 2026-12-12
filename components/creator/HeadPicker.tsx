"use client";
import { useEffect, useRef, useState } from "react";
import { NewsMini } from "@/components/player/NewsMini";
import {
  DEFAULT_MOUTH,
  HEAD_ASPECT,
  cutHead,
  findHead,
  guessHead,
  loadImage,
  type HeadGeo,
} from "@/lib/client/face";

/** The face that will take over the news anchor's head. */
export interface HeadValue {
  blob: Blob;
  /** Object URL of `blob`, for previews. */
  url: string;
  mouth: number;
  geo: HeadGeo;
  /** The photo it was cut from. */
  src: string;
}

type Status = "idle" | "finding" | "found" | "none" | "failed";

function makeValue(blob: Blob, geo: HeadGeo, src: string): HeadValue {
  return { blob, url: URL.createObjectURL(blob), mouth: geo.mouth, geo, src };
}

/**
 * Looks for a face in the photos (on this device) and shows the news anchor
 * wearing it. The creator can adjust it by hand or switch it off.
 */
export function HeadPicker({
  sources,
  name,
  value,
  onChange,
  off,
  onOff,
}: {
  /** The photos, in order (object or data URLs). */
  sources: string[];
  name: string;
  value: HeadValue | null;
  onChange: (v: HeadValue | null) => void;
  off: boolean;
  onOff: (off: boolean) => void;
}) {
  const [status, setStatus] = useState<Status>(value ? "found" : "idle");
  const [editing, setEditing] = useState(false);
  const run = useRef(0);
  const valueRef = useRef(value);
  valueRef.current = value;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const set = (v: HeadValue | null) => {
    const old = valueRef.current;
    if (old && old.url !== v?.url) URL.revokeObjectURL(old.url);
    valueRef.current = v;
    onChangeRef.current(v);
  };

  const key = sources.join("|");
  useEffect(() => {
    const current = valueRef.current;
    if (!sources.length) {
      run.current++;
      if (current) set(null);
      setStatus("idle");
      return;
    }
    if (current && sources.includes(current.src)) {
      setStatus("found");
      return;
    }
    const mine = ++run.current;
    setStatus("finding");
    (async () => {
      let failed = false;
      for (const src of sources) {
        try {
          const img = await loadImage(src);
          const geo = await findHead(img);
          if (mine !== run.current) return;
          if (geo) {
            const blob = await cutHead(img, geo);
            if (mine !== run.current) return;
            set(makeValue(blob, geo, src));
            setStatus("found");
            return;
          }
        } catch {
          failed = true;
        }
      }
      if (mine !== run.current) return;
      if (valueRef.current) set(null);
      setStatus(failed ? "failed" : "none");
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const found = status === "found" && value;
  let text: string;
  if (!sources.length) text = `Add a photo where ${name}'s face is visible: mid-broadcast, the news anchor's head turns into theirs.`;
  else if (status === "finding") text = `Looking for ${name}'s face…`;
  else if (found && off) text = "Face swap is off. The anchor's head will go crazy instead.";
  else if (found) text = `Plot twist: mid-broadcast, the anchor's head turns into ${name}'s. It even talks. 😂`;
  else if (status === "failed") text = "The face finder couldn't start on this device. You can place the face yourself.";
  else text = "No clear face in these photos, so the anchor's head will go crazy instead 🤡";

  return (
    <div className="head-card">
      <NewsMini face={found && !off ? { url: value.url, mouth: value.mouth } : null} alternate className="head-tv" />
      <div className="head-text">
        <strong>📺 The breaking-news twist</strong>
        <p>
          {status === "finding" && <span className="spinner" aria-hidden />}
          {text}
        </p>
        {sources.length > 0 && status !== "finding" && (
          <div className="pill-row">
            {found && !off && (
              <>
                <button type="button" className="pill" onClick={() => setEditing(true)}>
                  Adjust
                </button>
                <button type="button" className="pill" onClick={() => onOff(true)}>
                  Turn off
                </button>
              </>
            )}
            {found && off && (
              <button type="button" className="pill" onClick={() => onOff(false)}>
                Turn it back on
              </button>
            )}
            {!found && (
              <button type="button" className="pill" onClick={() => setEditing(true)}>
                Place it myself
              </button>
            )}
          </div>
        )}
      </div>
      {editing && (
        <HeadEditor
          sources={sources}
          name={name}
          initial={value}
          onClose={() => setEditing(false)}
          onSave={(v) => {
            set(v);
            onOff(false);
            setStatus("found");
            setEditing(false);
          }}
        />
      )}
    </div>
  );
}

/** Drag the oval onto the face; sliders for size, tilt and the mouth line. */
function HeadEditor({
  sources,
  name,
  initial,
  onClose,
  onSave,
}: {
  sources: string[];
  name: string;
  initial: HeadValue | null;
  onClose: () => void;
  onSave: (v: HeadValue) => void;
}) {
  const [src, setSrc] = useState(initial && sources.includes(initial.src) ? initial.src : sources[0]);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [geo, setGeo] = useState<HeadGeo | null>(null);
  const [preview, setPreview] = useState<{ url: string; mouth: number } | null>(null);
  const [saving, setSaving] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; cx: number; cy: number } | null>(null);

  useEffect(() => {
    let alive = true;
    loadImage(src)
      .then((el) => {
        if (!alive) return;
        setImg(el);
        setGeo(initial && initial.src === src ? { ...initial.geo } : guessHead(el));
      })
      .catch(() => onClose());
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  // Live preview of the cut-out.
  useEffect(() => {
    if (!img || !geo) return;
    let url = "";
    const t = setTimeout(async () => {
      try {
        const blob = await cutHead(img, geo);
        url = URL.createObjectURL(blob);
        setPreview((old) => {
          if (old) URL.revokeObjectURL(old.url);
          return { url, mouth: geo.mouth };
        });
      } catch {
        /* keep the old preview */
      }
    }, 140);
    return () => clearTimeout(t);
  }, [img, geo]);

  const previewUrl = useRef("");
  previewUrl.current = preview?.url ?? "";
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    };
  }, []);

  const scale = () => (stageRef.current && img ? stageRef.current.getBoundingClientRect().width / img.naturalWidth : 1);

  const update = (patch: Partial<HeadGeo>) => setGeo((g) => (g ? { ...g, ...patch } : g));

  const save = async () => {
    if (!img || !geo) return;
    setSaving(true);
    try {
      const blob = await cutHead(img, geo);
      onSave(makeValue(blob, geo, src));
    } catch {
      setSaving(false);
    }
  };

  const maxH = img ? Math.min(img.naturalHeight, img.naturalWidth / HEAD_ASPECT) * 1.2 : 1;
  const minH = img ? Math.min(img.naturalHeight, img.naturalWidth) * 0.08 : 1;

  return (
    <div className="modal head-modal" role="dialog" aria-modal="true" aria-label={`Place ${name}'s face`}>
      <div className="card he-card">
        <h2 className="he-title">Place {name}&apos;s face</h2>
        <p className="muted small">Drag the oval onto the face. The pink line goes through the mouth: that&apos;s where the jaw moves.</p>

        {sources.length > 1 && (
          <div className="he-thumbs">
            {sources.map((s, i) => (
              <button
                type="button"
                key={s}
                className={`he-thumb ${s === src ? "on" : ""}`}
                onClick={() => setSrc(s)}
                aria-label={`Photo ${i + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s} alt="" />
              </button>
            ))}
          </div>
        )}

        <div
          ref={stageRef}
          className="he-stage"
          onPointerDown={(e) => {
            if (!geo) return;
            (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY, cx: geo.cx, cy: geo.cy };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d || !img) return;
            const k = scale();
            update({
              cx: Math.min(img.naturalWidth, Math.max(0, d.cx + (e.clientX - d.x) / k)),
              cy: Math.min(img.naturalHeight, Math.max(0, d.cy + (e.clientY - d.y) / k)),
            });
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="" className="he-img" draggable={false} />
          {img && geo && (
            <div
              className="he-oval"
              style={{
                left: `${((geo.cx - (geo.h * HEAD_ASPECT) / 2) / img.naturalWidth) * 100}%`,
                top: `${((geo.cy - geo.h / 2) / img.naturalHeight) * 100}%`,
                width: `${((geo.h * HEAD_ASPECT) / img.naturalWidth) * 100}%`,
                height: `${(geo.h / img.naturalHeight) * 100}%`,
                transform: `rotate(${geo.tilt}deg)`,
              }}
            >
              <i className="he-mouth" style={{ top: `${geo.mouth * 100}%` }} />
            </div>
          )}
        </div>

        {geo && (
          <div className="he-controls">
            <label>
              <span>Size</span>
              <input
                type="range"
                min={minH}
                max={maxH}
                step={1}
                value={geo.h}
                onChange={(e) => update({ h: Number(e.target.value) })}
              />
            </label>
            <label>
              <span>Tilt</span>
              <input
                type="range"
                min={-35}
                max={35}
                step={1}
                value={geo.tilt}
                onChange={(e) => update({ tilt: Number(e.target.value) })}
              />
            </label>
            <label>
              <span>Mouth</span>
              <input
                type="range"
                min={0.5}
                max={0.92}
                step={0.01}
                value={geo.mouth || DEFAULT_MOUTH}
                onChange={(e) => update({ mouth: Number(e.target.value) })}
              />
            </label>
          </div>
        )}

        <NewsMini face={preview} className="he-preview" />

        <div className="row">
          <button type="button" className="btn btn-primary" disabled={!geo || saving} onClick={save}>
            {saving ? "Saving…" : "Use this face"}
          </button>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
