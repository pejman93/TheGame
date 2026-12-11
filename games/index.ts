import type { GameId } from "@/lib/types";
import type { GameScript } from "./types";
import { giftDepartment } from "./gift-department";
import { theHaunting } from "./the-haunting";
import { secretAdmirer } from "./secret-admirer";
import { theGame } from "./the-game";

export const SCRIPTS: Partial<Record<GameId, GameScript>> = {
  "the-game": theGame,
  "gift-department": giftDepartment,
  "the-haunting": theHaunting,
  "secret-admirer": secretAdmirer,
};
