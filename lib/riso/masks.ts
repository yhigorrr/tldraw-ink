import { atom, type Box, type Editor, type Geometry2d, type TLShape, type TLShapeId } from "tldraw";

export const MASK_MARGIN = 24;
const UNPRINTED = ["image", "video", "bookmark", "embed", "frame", "group"];
const LONGEST = 4096;
const AT_ONCE = 3;
const BLACK = 0x1d / 255;

type Pose = { geometry: Geometry2d; rotation: number };
type Mask = Pose & { canvas: HTMLCanvasElement; scale: number; order: number; at: Box };
type Entry = Pose & { scale: number; order: number; mask?: Mask };

export function isPrintable(shape: TLShape) {
    return !UNPRINTED.includes(shape.type);
}

export function printsWhileEditing(shape: TLShape) {
    return shape.type !== "note";
}

function inked(image: HTMLImageElement, opacity: number) {
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(image, 0, 0);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const { data } = pixels;
    for (let i = 0; i < data.length; i += 4) {
        const light = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
        data[i + 3] = (data[i + 3] / opacity) * Math.min(1, (1 - light) / (1 - BLACK));
        data[i] = 255;
        data[i + 1] = 0;
        data[i + 2] = 0;
    }
    ctx.putImageData(pixels, 0, 0);
    return canvas;
}

export class ShapeMasks {
    readonly drawn = atom("masks drawn", 0);
    private entries = new Map<TLShapeId, Entry>();
    private waiting = new Map<TLShapeId, Entry>();
    private running = 0;
    private asked = 0;

    constructor(private editor: Editor) {}

    get(shape: TLShape, sharpness: number) {
        this.drawn.get();
        const bounds = this.editor.getShapePageBounds(shape);
        if (!bounds) return undefined;
        const geometry = this.editor.getShapeGeometry(shape);
        const rotation = this.editor.getShapePageTransform(shape).rotation();
        const scale = Math.min(
            sharpness,
            LONGEST / (Math.max(bounds.w, bounds.h) + MASK_MARGIN * 2),
        );
        const entry = this.entries.get(shape.id);
        const fresh =
            entry?.geometry === geometry && entry.rotation === rotation && entry.scale === scale;
        if (!fresh) {
            const next = { geometry, rotation, scale, order: ++this.asked, mask: entry?.mask };
            this.entries.set(shape.id, next);
            this.waiting.set(shape.id, next);
            this.pump();
        }
        const mask = entry?.mask;
        if (mask?.geometry === geometry && mask.rotation === rotation)
            return { ...mask, at: bounds };
        return mask;
    }

    forget(id: TLShapeId) {
        this.entries.delete(id);
        this.waiting.delete(id);
    }

    private pump() {
        while (this.running < AT_ONCE) {
            const first = this.waiting.entries().next();
            if (first.done) return;
            const [id, entry] = first.value;
            this.waiting.delete(id);
            this.running += 1;
            void this.render(id, entry).finally(() => {
                this.running -= 1;
                this.pump();
            });
        }
    }

    private async render(id: TLShapeId, entry: Entry) {
        const shape = this.editor.getShape(id);
        const at = this.editor.getShapePageBounds(id);
        if (!shape || !at) return;
        const geometry = this.editor.getShapeGeometry(shape);
        const rotation = this.editor.getShapePageTransform(shape).rotation();
        const result = await this.editor.getSvgString([id], {
            scale: entry.scale,
            background: false,
            padding: MASK_MARGIN,
            darkMode: false,
        });
        if (!result) return;
        const image = new Image();
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(result.svg)}`;
        await image.decode();
        const latest = this.entries.get(id);
        if (!latest || !image.naturalWidth || entry.order < (latest.mask?.order ?? 0)) return;
        latest.mask = {
            canvas: inked(image, shape.opacity),
            scale: entry.scale,
            order: entry.order,
            geometry,
            rotation,
            at,
        };
        this.drawn.update((count) => count + 1);
    }
}
