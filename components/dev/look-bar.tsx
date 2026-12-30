"use client";

import { useState } from "react";
import { parseRecipe } from "@/lib/riso/looks";
import { allLooks, useLookStore } from "@/stores/look-store";

export function LookBar({ side }: { side: "before" | "after" }) {
    const shown = useLookStore((state) => state[side]);
    const pasted = useLookStore((state) => state.pasted);
    const { show, paste } = useLookStore.getState();
    const [problem, setProblem] = useState("");
    const pasteRecipe = async () => {
        const texture = parseRecipe(await navigator.clipboard.readText().catch(() => ""));
        setProblem(texture ? "" : "Use Copy recipe in the studio first.");
        if (texture) paste(texture);
    };
    return (
        <div className="flex h-12 items-center gap-3 border-r border-b border-border bg-panel px-4 last:border-r-0">
            <label className="flex items-center gap-2">
                <span className="text-muted-foreground">
                    {side === "before" ? "Before" : "After"}
                </span>
                <select
                    value={shown}
                    onChange={(event) => show(side, event.target.value)}
                    className="cursor-pointer rounded-md py-1 font-medium hover:bg-selected"
                >
                    {allLooks(pasted).map(({ id, name }) => (
                        <option key={id} value={id}>
                            {name}
                        </option>
                    ))}
                </select>
            </label>
            {side === "after" && (
                <>
                    <button
                        type="button"
                        onClick={pasteRecipe}
                        className="ml-auto cursor-pointer rounded-md border border-border px-3 py-1.5 hover:bg-selected"
                    >
                        Paste from studio
                    </button>
                    <span role="status" className="text-muted-foreground empty:hidden">
                        {problem}
                    </span>
                </>
            )}
        </div>
    );
}
