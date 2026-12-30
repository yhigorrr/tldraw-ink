import type { Texture } from "riso-ink";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_LOOK, LOOKS, parseStudioTexture, type Look } from "@/lib/riso/looks";

type LookState = {
    before: string;
    after: string;
    pasted: Texture | null;
    show: (side: "before" | "after", id: string) => void;
    paste: (texture: Texture) => void;
};

export function allLooks(pasted: Texture | null): Look[] {
    return pasted ? [...LOOKS, { id: "pasted", name: "Pasted", texture: pasted }] : LOOKS;
}

export const useLookStore = create<LookState>()(
    persist(
        (set) => ({
            before: LOOKS[0].id,
            after: DEFAULT_LOOK.id,
            pasted: null,
            show: (side, id) => set(side === "before" ? { before: id } : { after: id }),
            paste: (pasted) => set({ pasted, after: "pasted" }),
        }),
        {
            name: "tldraw-ink-looks",
            partialize: ({ before, after, pasted }) => ({ before, after, pasted }),
            merge: (saved, state) => {
                const { before, after, pasted } = (saved ?? {}) as Record<string, unknown>;
                return {
                    ...state,
                    before: typeof before === "string" ? before : state.before,
                    after: typeof after === "string" ? after : state.after,
                    pasted: parseStudioTexture(pasted ?? null),
                };
            },
        },
    ),
);
