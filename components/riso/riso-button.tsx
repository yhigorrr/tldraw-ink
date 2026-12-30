"use client";

import clsx from "clsx";
import { useSearchParams } from "next/navigation";
import { useEditor, useValue } from "tldraw";
import { isPrinting, togglePrinting } from "@/lib/riso/people";
import { inksFromQuery } from "@/lib/riso/themes";

export function RisoButton() {
    const editor = useEditor();
    const printing = useValue("printing", () => isPrinting(editor), [editor]);
    const [, , third, last] = inksFromQuery(useSearchParams().get("inks"));
    return (
        <button
            type="button"
            title={`Turn riso ${printing ? "off" : "on"}`}
            aria-pressed={printing}
            onClick={() => togglePrinting(editor)}
            className={clsx(
                "pointer-events-auto flex h-8 cursor-pointer items-center gap-1.75 rounded-lg pr-2.5 pl-2 text-xs font-medium transition-colors duration-200",
                printing ? "bg-black/6 text-foreground" : "text-muted-foreground hover:bg-black/4",
            )}
        >
            <svg viewBox="0 0 19 16" className="isolate h-4 w-4.75" strokeWidth={1.3}>
                {[last, third].map(({ hex }, i) => (
                    <circle
                        key={i}
                        cx={7 + i * 5}
                        cy={8}
                        r={4.5}
                        className="mix-blend-multiply transition-[fill,stroke] duration-200"
                        style={{
                            fill: printing ? hex : "transparent",
                            stroke: printing ? hex : "currentColor",
                        }}
                    />
                ))}
            </svg>
            Riso
        </button>
    );
}
