"use client";

import { createContext, useContext } from "react";
import { board as base, type Board } from "@/lib/board";

const BoardCtx = createContext<Board>(base);
export const BoardProvider = BoardCtx.Provider;
export function useBoard(): Board {
  return useContext(BoardCtx);
}
