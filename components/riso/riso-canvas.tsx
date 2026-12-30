"use client";

import { useSearchParams } from "next/navigation";
import { lookNamed } from "@/lib/riso/looks";
import { TldrawCanvas } from "./tldraw-canvas";
import { PrintLayer } from "./print-layer";

export function RisoCanvas({ room }: { room: string }) {
    const look = lookNamed(useSearchParams().get("look"));
    return (
        <div className="fixed inset-0">
            <TldrawCanvas room={room}>
                <PrintLayer texture={look.texture} />
            </TldrawCanvas>
        </div>
    );
}
