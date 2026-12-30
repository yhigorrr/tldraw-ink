import type { Editor, TLShape } from "tldraw";
import type { PrintFrame } from "./frame";
import { MASK_MARGIN, isPrintable, printsWhileEditing, type ShapeMasks } from "./masks";
import { makerOf } from "./people";
import { isPenStroke } from "./strokes";

const ERASING = 0.3;

export function sharpnessFor(zoom: number, density: number) {
    return 2 ** Math.ceil(Math.log2(zoom * density));
}

export function shapesBy(editor: Editor, person: string | undefined) {
    return person
        ? editor
              .getCurrentPageShapesSorted()
              .filter((shape) => makerOf(shape) === person && isPrintable(shape))
        : [];
}

export function sameShapes(a: TLShape[], b: TLShape[]) {
    return a.length === b.length && a.every((shape, i) => shape === b[i]);
}

export function drawPlate(
    ctx: CanvasRenderingContext2D,
    editor: Editor,
    masks: ShapeMasks,
    strokes: { get(id: string): Path2D | undefined },
    shapes: TLShape[],
    frame: PrintFrame,
    density: number,
) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    const k = frame.zoom * density;
    const sharpness = sharpnessFor(frame.zoom, density);
    const erasing = new Set(editor.getErasingShapeIds());
    const editing = editor.getEditingShapeId();
    const shadeOf = (shape: TLShape) => (erasing.has(shape.id) ? ERASING : shape.opacity);
    const inkOnce = (shade: number, draw: () => void) => {
        if (shade < 1) {
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = "destination-out";
            draw();
        }
        ctx.globalAlpha = shade;
        ctx.globalCompositeOperation = shade < 1 ? "lighter" : "source-over";
        draw();
    };
    ctx.fillStyle = "#f00";
    for (const shape of shapes.toSorted((a, b) => shadeOf(a) - shadeOf(b))) {
        if (editor.isShapeHidden(shape)) continue;
        if (shape.id === editing && !printsWhileEditing(shape)) continue;
        const bounds = editor.getShapePageBounds(shape);
        if (
            !bounds ||
            bounds.maxX < frame.x ||
            bounds.maxY < frame.y ||
            bounds.x > frame.x + frame.w ||
            bounds.y > frame.y + frame.h
        )
            continue;
        if (isPenStroke(shape)) {
            const path = strokes.get(shape.id);
            const m = editor.getShapePageTransform(shape);
            ctx.setTransform(
                k * m.a,
                k * m.b,
                k * m.c,
                k * m.d,
                k * (m.e - frame.x),
                k * (m.f - frame.y),
            );
            if (path) inkOnce(shadeOf(shape), () => ctx.fill(path));
            continue;
        }
        const mask = masks.get(shape, sharpness);
        if (!mask) continue;
        ctx.setTransform(k, 0, 0, k, -frame.x * k, -frame.y * k);
        inkOnce(shadeOf(shape), () =>
            ctx.drawImage(
                mask.canvas,
                bounds.x - MASK_MARGIN,
                bounds.y - MASK_MARGIN,
                mask.canvas.width / mask.scale,
                mask.canvas.height / mask.scale,
            ),
        );
    }
}
