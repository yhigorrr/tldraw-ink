"use client";

import clsx from "clsx";
import { PRESETS, hexesToQuery, type Theme } from "@/lib/riso/themes";
import { pickedTheme, useThemeStore } from "@/stores/theme-store";
import { InkFields } from "./ink-fields";

function ThemeList({ title, themes }: { title: string; themes: Theme[] }) {
    const picked = useThemeStore(pickedTheme);
    const pick = useThemeStore((state) => state.pick);
    return (
        <section>
            <h2 className="px-2 pb-1 text-xs text-muted-foreground">{title}</h2>
            {themes.map(({ id, name, hexes }) => (
                <button
                    key={id}
                    type="button"
                    aria-pressed={id === picked.id}
                    onClick={() => pick(id)}
                    className={clsx(
                        "flex w-full cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 text-left hover:bg-selected",
                        id === picked.id && "bg-selected font-medium",
                    )}
                >
                    <span className="flex shrink-0">
                        {hexes.map((hex, slot) => (
                            <span
                                key={slot}
                                className={clsx("size-4 rounded-full", slot > 0 && "-ml-1")}
                                style={{ backgroundColor: hex }}
                            />
                        ))}
                    </span>
                    <span className="truncate">{name}</span>
                </button>
            ))}
        </section>
    );
}

export function ThemePanel() {
    const mine = useThemeStore((state) => state.mine);
    const picked = useThemeStore(pickedTheme);
    const { copyPicked, rename, removePicked } = useThemeStore.getState();
    const isPreset = PRESETS.includes(picked);
    return (
        <aside className="flex w-80 shrink-0 flex-col border-r border-border bg-panel">
            {/* Themes */}
            <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
                <ThemeList title="Presets" themes={PRESETS} />
                {mine.length > 0 && <ThemeList title="My themes" themes={mine} />}
                <button
                    type="button"
                    onClick={copyPicked}
                    className="cursor-pointer rounded-md border border-border px-3 py-2 hover:bg-selected"
                >
                    New theme from this one
                </button>
            </div>
            {/* Picked theme */}
            <div className="flex flex-col gap-3 border-t border-border p-4">
                {isPreset ? (
                    <div>
                        <h1 className="text-base font-semibold">{picked.name}</h1>
                        <p className="text-xs text-muted-foreground">
                            Changing a preset makes your own copy.
                        </p>
                    </div>
                ) : (
                    <div className="flex items-center gap-2">
                        <input
                            aria-label="Theme name"
                            value={picked.name}
                            onChange={(event) => rename(event.target.value)}
                            className="min-w-0 flex-1 rounded-md border border-border px-2 py-1 text-base font-semibold"
                        />
                        <button
                            type="button"
                            onClick={() =>
                                window.confirm(`Delete "${picked.name}"?`) && removePicked()
                            }
                            className="cursor-pointer rounded-md px-2 py-1 text-muted-foreground hover:bg-selected"
                        >
                            Delete
                        </button>
                    </div>
                )}
                <InkFields hexes={picked.hexes} />
                <a
                    href={`/themes?inks=${hexesToQuery(picked.hexes)}`}
                    target="ink-canvas"
                    className="rounded-md bg-action px-3 py-2 text-center font-medium text-white"
                >
                    Try on the canvas
                </a>
            </div>
        </aside>
    );
}
