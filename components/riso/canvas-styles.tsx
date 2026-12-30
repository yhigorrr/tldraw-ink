"use client";

import { spring } from "motion/react";
import type { CSSProperties, ReactNode } from "react";
import { SNAP } from "@/lib/riso/snap";
import { useColourStore } from "@/stores/colour-store";

const SNAP_CSS = spring({ ...SNAP, keyframes: [0, 1] }).toString();

export function CanvasStyles({ children }: { children: ReactNode }) {
    const background = useColourStore((state) => state.background);
    const canvas = useColourStore((state) => state.canvas);
    return (
        <div
            className="size-full"
            style={
                {
                    "--background": background,
                    "--canvas": canvas,
                    "--snap": SNAP_CSS,
                } as CSSProperties
            }
        >
            {children}
        </div>
    );
}
