"use client";

import { useColourStore } from "@/stores/colour-store";

function ColourPicker({ part }: { part: "background" | "canvas" }) {
    const hex = useColourStore((state) => state[part]);
    const paint = useColourStore((state) => state.paint);
    const label = part === "background" ? "Background colour" : "Canvas colour";
    return (
        <label
            title={label}
            className="relative flex size-10 items-center justify-center rounded-(--tl-radius-3) focus-within:outline-2"
        >
            <span
                className={
                    part === "background"
                        ? "flex size-6 rounded-md border-5 ring-1 ring-black/20"
                        : "size-6 rounded-md ring-1 ring-black/20"
                }
                style={part === "background" ? { borderColor: hex } : { backgroundColor: hex }}
            >
                {part === "background" && (
                    <span className="flex-1 rounded-xs ring-1 ring-black/20" />
                )}
            </span>
            <input
                type="color"
                aria-label={label}
                value={hex}
                onChange={(event) => paint(part, event.target.value)}
                className="absolute inset-0 size-full cursor-pointer opacity-0"
            />
        </label>
    );
}

export function ColourPickers() {
    return (
        <div className="pointer-events-auto flex rounded-(--tl-radius-3) bg-(--tl-color-panel) shadow-(--tl-shadow-2)">
            <ColourPicker part="background" />
            <ColourPicker part="canvas" />
        </div>
    );
}
