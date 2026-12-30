import { UNINITIALIZED, type Editor } from "tldraw";

const BUFFER = 0.1;

export type PrintFrame = { x: number; y: number; w: number; h: number; zoom: number };

export function printFrame(editor: Editor, last: PrintFrame | typeof UNINITIALIZED): PrintFrame {
    const view = editor.getViewportPageBounds();
    const zoom = editor.getZoomLevel();
    if (
        last !== UNINITIALIZED &&
        (last.zoom === zoom || editor.getCameraState() === "moving") &&
        view.x >= last.x &&
        view.y >= last.y &&
        view.maxX <= last.x + last.w &&
        view.maxY <= last.y + last.h
    )
        return last;
    const margin = Math.max(view.w, view.h) * BUFFER;
    const whole = (page: number) => Math.round(page * zoom) / zoom;
    return {
        x: whole(view.x - margin),
        y: whole(view.y - margin),
        w: whole(view.w + margin * 2),
        h: whole(view.h + margin * 2),
        zoom,
    };
}
