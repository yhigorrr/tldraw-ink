import { spring } from "motion/react";
import type { CSSProperties } from "react";

export const SNAP = { type: "spring", visualDuration: 0.17, bounce: 0.3 } as const;

export const SNAP_STYLE = {
    "--snap": spring({ ...SNAP, keyframes: [0, 1] }).toString(),
} as CSSProperties;
