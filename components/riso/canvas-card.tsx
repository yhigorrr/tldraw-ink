"use client";

import { useContext } from "react";
import { DefaultCanvas, useEditor, useValue, type TLCanvasComponentProps } from "tldraw";
import { isPrinting } from "@/lib/riso/people";
import { PrintSlot } from "@/lib/riso/print-slot";

export function CanvasCard(props: TLCanvasComponentProps) {
    const editor = useEditor();
    const inset = useValue("inset", () => isPrinting(editor), [editor]);
    const print = useContext(PrintSlot);
    return (
        <div data-inset={inset} className="absolute inset-0 bg-(--background)">
            <div className="canvas-card absolute inset-0">
                <DefaultCanvas {...props} />
                {print}
            </div>
        </div>
    );
}
