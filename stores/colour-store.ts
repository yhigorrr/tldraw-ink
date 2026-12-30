import { create } from "zustand";
import { persist } from "zustand/middleware";
import { isHex } from "@/lib/riso/themes";

type ColourState = {
    background: string;
    canvas: string;
    paint: (part: "background" | "canvas", hex: string) => void;
};

export const useColourStore = create<ColourState>()(
    persist(
        (set) => ({
            background: "#f9fafb",
            canvas: "#efe7dc",
            paint: (part, hex) => set({ [part]: hex }),
        }),
        {
            name: "tldraw-ink-colours",
            partialize: ({ background, canvas }) => ({ background, canvas }),
            merge: (saved, state) => {
                const { background, canvas } = (saved ?? {}) as Record<string, unknown>;
                return {
                    ...state,
                    background: isHex(background) ? background : state.background,
                    canvas: isHex(canvas) ? canvas : state.canvas,
                };
            },
        },
    ),
);
