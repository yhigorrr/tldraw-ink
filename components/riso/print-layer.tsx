"use client";

import clsx from "clsx";
import { useSearchParams } from "next/navigation";
import { memo, useEffect, useMemo, useRef, type RefObject } from "react";
import { Print, type PrintHandle, type Texture } from "riso-ink";
import {
    atom,
    computed,
    react,
    useEditor,
    useQuickReactor,
    useValue,
    type Editor,
    type TLDrawShape,
} from "tldraw";
import { printFrame, type PrintFrame } from "@/lib/riso/frame";
import { inksFromQuery } from "@/lib/riso/themes";
import { enlarged } from "@/lib/riso/looks";
import { ShapeMasks } from "@/lib/riso/masks";
import { isInked, isPrinting, markInkReady, pagePeople } from "@/lib/riso/people";
import { drawPlate, sameShapes, shapesBy } from "@/lib/riso/plate";
import { strokePath } from "@/lib/riso/strokes";

const REST_MS = 200;

type Shared = {
    frame: { get(): PrintFrame };
    beforePrint: () => void;
    afterPrint: () => void;
    masks: ShapeMasks;
    strokes: { get(id: string): Path2D | undefined };
};

function Plate({
    slot,
    hex,
    print,
    shared,
}: {
    slot: number;
    hex: string;
    print: RefObject<PrintHandle | null>;
    shared: Shared;
}) {
    const editor = useEditor();
    const plate = useRef<HTMLCanvasElement>(null);
    const mine = useMemo(
        () =>
            computed("plate shapes", () => shapesBy(editor, pagePeople(editor)[slot]), {
                isEqual: sameShapes,
            }),
        [editor, slot],
    );
    useEffect(() => {
        let resting: ReturnType<typeof setTimeout>;
        const stop = react(
            `plate ${slot}`,
            () => {
                const canvas = plate.current;
                if (!canvas) return;
                const frame = shared.frame.get();
                const density = Math.min(devicePixelRatio, 2);
                const w = Math.round(frame.w * frame.zoom * density);
                const h = Math.round(frame.h * frame.zoom * density);
                if (canvas.width !== w) canvas.width = w;
                if (canvas.height !== h) canvas.height = h;
                canvas.style.left = `${frame.x}px`;
                canvas.style.top = `${frame.y}px`;
                canvas.style.width = `${frame.w}px`;
                canvas.style.height = `${frame.h}px`;
                canvas.style.transform = `translate(${-frame.x}px, ${-frame.y}px) scale(${frame.zoom})`;
                drawPlate(
                    canvas.getContext("2d")!,
                    editor,
                    shared.masks,
                    shared.strokes,
                    mine.get(),
                    frame,
                    density,
                );
                shared.beforePrint();
                print.current?.reprint(canvas);
            },
            {
                scheduleEffect: (draw) => {
                    clearTimeout(resting);
                    if (isPrinting(editor)) draw();
                    else resting = setTimeout(draw, REST_MS);
                },
            },
        );
        return () => {
            clearTimeout(resting);
            stop();
        };
    }, [editor, mine, shared, print, slot]);
    return (
        <canvas
            ref={plate}
            data-plate={100}
            data-ink={slot}
            data-coverage={100}
            className="absolute origin-top-left opacity-0"
            style={{ color: hex }}
        />
    );
}

const Plates = memo(function Plates({ shared, texture }: { shared: Shared; texture: Texture }) {
    const print = useRef<PrintHandle>(null);
    const query = useSearchParams();
    const inks = inksFromQuery(query.get("inks"));
    const zoom = useValue("print zoom", () => shared.frame.get().zoom, [shared]);
    const drawn = useMemo(() => enlarged(texture, zoom), [texture, zoom]);
    return (
        <Print
            ref={print}
            texture={drawn}
            mixing="layered"
            onPrint={shared.afterPrint}
            className="absolute inset-0"
        >
            {inks.map(({ hex }, slot) => (
                <Plate key={slot} slot={slot} hex={hex} print={print} shared={shared} />
            ))}
        </Print>
    );
});

function position(layer: HTMLDivElement, editor: Editor, frame: PrintFrame) {
    const { x, y } = editor.pageToViewport(frame);
    const scale = editor.getZoomLevel() / frame.zoom;
    const whole = (px: number) => Math.round(px * devicePixelRatio) / devicePixelRatio;
    layer.style.width = `${frame.w * frame.zoom}px`;
    layer.style.height = `${frame.h * frame.zoom}px`;
    layer.style.transform = `translate(${whole(x)}px, ${whole(y)}px) scale(${scale})`;
}

export function PrintLayer({ texture }: { texture: Texture }) {
    const editor = useEditor();
    const layer = useRef<HTMLDivElement>(null);
    const waiting = useRef(false);
    const shared = useMemo(() => {
        const frame = computed<PrintFrame>("print frame", (last) => printFrame(editor, last));
        const placed = atom("placed frame", frame.get());
        return {
            frame,
            placed,
            beforePrint: () => {
                if (waiting.current) return;
                waiting.current = true;
                requestAnimationFrame(() => {
                    if (waiting.current && layer.current) layer.current.style.transform = "none";
                });
            },
            afterPrint: () => {
                waiting.current = false;
                markInkReady(editor);
                placed.set(frame.get());
                if (layer.current) position(layer.current, editor, placed.get());
            },
            masks: new ShapeMasks(editor),
            strokes: editor.store.createComputedCache<Path2D, TLDrawShape>(
                "riso stroke",
                (shape) => strokePath(editor, shape),
                { areRecordsEqual: (a, b) => a.props === b.props },
            ),
        };
    }, [editor]);
    const inked = useValue("inked", () => isInked(editor), [editor]);
    useQuickReactor(
        "position print",
        () => {
            const frame = shared.placed.get();
            if (layer.current) position(layer.current, editor, frame);
        },
        [editor, shared],
    );
    return (
        <div
            ref={layer}
            className={clsx(
                "pointer-events-none absolute top-0 left-0 origin-top-left mix-blend-multiply transition-[opacity,visibility] duration-200",
                !inked && "invisible opacity-0",
            )}
        >
            <Plates shared={shared} texture={texture} />
        </div>
    );
}
