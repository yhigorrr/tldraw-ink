"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { TldrawCanvas } from "@/components/riso/tldraw-canvas";
import { PrintLayer } from "@/components/riso/print-layer";
import { LOOKS } from "@/lib/riso/looks";
import { useColourStore } from "@/stores/colour-store";
import { allLooks, useLookStore } from "@/stores/look-store";
import { LookBar } from "./look-bar";

function SidePrint({ side }: { side: "before" | "after" }) {
    const id = useLookStore((state) => state[side]);
    const pasted = useLookStore((state) => state.pasted);
    const look = allLooks(pasted).find((look) => look.id === id) ?? LOOKS[0];
    return <PrintLayer texture={look.texture} />;
}

export function ComparePanes({ room }: { room: string }) {
    const [pane, setPane] = useState<HTMLDivElement | null>(null);
    const canvas = useColourStore((state) => state.canvas);
    return (
        <main className="grid h-screen grid-cols-2 grid-rows-[auto_1fr] bg-paper font-sans text-sm">
            <LookBar side="before" />
            <LookBar side="after" />
            <div className="relative min-h-0 border-r border-border">
                <TldrawCanvas room={room}>
                    <SidePrint side="before" />
                    {pane && createPortal(<SidePrint side="after" />, pane)}
                </TldrawCanvas>
            </div>
            <div
                ref={setPane}
                className="pointer-events-none relative min-h-0 overflow-hidden"
                style={{ backgroundColor: canvas }}
            />
        </main>
    );
}
