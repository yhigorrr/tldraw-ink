import { create } from "zustand";
import { persist } from "zustand/middleware";
import { PRESETS, copyName, parseThemes, type Theme } from "@/lib/riso/themes";

type ThemeState = {
    mine: Theme[];
    pickedId: string;
    pick: (id: string) => void;
    copyPicked: () => void;
    recolour: (hexes: string[]) => void;
    rename: (name: string) => void;
    removePicked: () => void;
};

export function pickedTheme({ mine, pickedId }: Pick<ThemeState, "mine" | "pickedId">) {
    return [...PRESETS, ...mine].find(({ id }) => id === pickedId) ?? PRESETS[0];
}

function withCopy(state: ThemeState, hexes: string[]) {
    const taken = [...PRESETS, ...state.mine].map(({ name }) => name);
    const copy = {
        id: `mine-${Date.now().toString(36)}`,
        name: copyName(pickedTheme(state).name, taken),
        hexes,
    };
    return { mine: [...state.mine, copy], pickedId: copy.id };
}

function withPicked(state: ThemeState, change: Partial<Theme>) {
    return {
        mine: state.mine.map((theme) =>
            theme.id === state.pickedId ? { ...theme, ...change } : theme,
        ),
    };
}

export const useThemeStore = create<ThemeState>()(
    persist(
        (set) => ({
            mine: [],
            pickedId: PRESETS[0].id,
            pick: (pickedId) => set({ pickedId }),
            copyPicked: () => set((state) => withCopy(state, pickedTheme(state).hexes)),
            recolour: (hexes) =>
                set((state) =>
                    PRESETS.includes(pickedTheme(state))
                        ? withCopy(state, hexes)
                        : withPicked(state, { hexes }),
                ),
            rename: (name) => set((state) => withPicked(state, { name })),
            removePicked: () =>
                set((state) => ({
                    mine: state.mine.filter(({ id }) => id !== state.pickedId),
                    pickedId: PRESETS[0].id,
                })),
        }),
        {
            name: "tldraw-ink-themes",
            partialize: ({ mine, pickedId }) => ({ mine, pickedId }),
            merge: (saved, state) => {
                const { mine, pickedId } = (saved ?? {}) as Record<string, unknown>;
                return {
                    ...state,
                    mine: parseThemes(mine),
                    pickedId: typeof pickedId === "string" ? pickedId : state.pickedId,
                };
            },
        },
    ),
);
