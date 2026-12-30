"use client";

import { useState } from "react";
import { RISO_INKS, inkNamed } from "@/lib/riso/inks";
import { isHex } from "@/lib/riso/themes";
import { useThemeStore } from "@/stores/theme-store";

function swapped(hexes: string[], a: number, b: number) {
    return hexes.with(a, hexes[b]).with(b, hexes[a]);
}

function HexField({
    label,
    hex,
    onPick,
}: {
    label: string;
    hex: string;
    onPick: (hex: string) => void;
}) {
    const [draft, setDraft] = useState<string | null>(null);
    return (
        <input
            aria-label={label}
            value={draft ?? hex}
            spellCheck={false}
            onFocus={(event) => event.target.select()}
            onChange={({ target }) => {
                const typed = `#${target.value.trim().replace("#", "").toLowerCase()}`;
                setDraft(target.value);
                if (isHex(typed) && typed !== hex) onPick(typed);
            }}
            onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
            onBlur={() => setDraft(null)}
            className="w-19 rounded-md border border-border px-2 py-1 font-mono text-xs"
        />
    );
}

export function InkFields({ hexes }: { hexes: string[] }) {
    const recolour = useThemeStore((state) => state.recolour);
    return (
        <div>
            <p className="pb-1 text-xs text-muted-foreground">
                Inks, in print order. Click a dot or type a hex.
            </p>
            {hexes.map((hex, slot) => {
                const ink = inkNamed(hex);
                return (
                    <div key={slot} className="flex items-center gap-2 py-1">
                        <label
                            className="relative size-7 shrink-0 rounded-full focus-within:outline-2 focus-within:outline-offset-2"
                            style={{ backgroundColor: hex }}
                        >
                            <input
                                type="color"
                                value={hex}
                                aria-label={`Ink ${slot + 1} colour`}
                                onChange={(event) => recolour(hexes.with(slot, event.target.value))}
                                className="absolute inset-0 size-full cursor-pointer opacity-0"
                            />
                        </label>
                        <select
                            aria-label={`Ink ${slot + 1} name`}
                            value={hex}
                            onChange={(event) => recolour(hexes.with(slot, event.target.value))}
                            className="min-w-0 flex-1 cursor-pointer rounded-md py-1 hover:bg-selected"
                        >
                            {ink.name === "Custom" && <option value={hex}>Custom</option>}
                            {RISO_INKS.map(({ name, hex }) => (
                                <option key={hex} value={hex}>
                                    {name}
                                </option>
                            ))}
                        </select>
                        <HexField
                            label={`Ink ${slot + 1} hex`}
                            hex={hex}
                            onPick={(picked) => recolour(hexes.with(slot, picked))}
                        />
                        <button
                            type="button"
                            aria-label={`Print ink ${slot + 1} earlier`}
                            disabled={slot === 0}
                            onClick={() => recolour(swapped(hexes, slot, slot - 1))}
                            className="size-6 cursor-pointer rounded-md hover:bg-selected disabled:invisible"
                        >
                            ↑
                        </button>
                    </div>
                );
            })}
        </div>
    );
}
