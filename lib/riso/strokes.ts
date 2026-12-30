import {
    EASINGS,
    getDisplayValues,
    getPointsFromDrawSegments,
    getStroke,
    getStrokePoints,
    getSvgPathFromPoints,
    getSvgPathFromStrokePoints,
    modulate,
    type DrawShapeUtil,
    type Editor,
    type StrokeOptions,
    type TLDrawShape,
    type TLShape,
} from "tldraw";

export type Stroke = { path: Path2D; line?: { width: number; dash: number[] } };

export function isDrawing(shape: TLShape): shape is TLDrawShape {
    return shape.type === "draw" && (shape as TLDrawShape).props.dash !== "none";
}

export function isFilled({ props }: TLDrawShape) {
    return props.isClosed && props.fill !== "none";
}

function freehand(shape: TLDrawShape, width: number): StrokeOptions {
    const last = shape.props.isComplete;
    const streamline = modulate(width, [9, 16], [0.64, 0.74], true);
    if (shape.props.dash !== "draw")
        return {
            size: width,
            thinning: 0,
            streamline,
            smoothing: 0.62,
            simulatePressure: false,
            easing: EASINGS.linear,
            last,
        };
    return shape.props.isPen
        ? {
              size: 1 + width * 1.2,
              thinning: 0.62,
              streamline: 0.62,
              smoothing: 0.62,
              simulatePressure: false,
              easing: (t) => t * 0.65 + Math.sin((t * Math.PI) / 2) * 0.35,
              last,
          }
        : {
              size: width,
              thinning: 0.5,
              streamline,
              smoothing: 0.62,
              simulatePressure: true,
              easing: EASINGS.easeOutSine,
              last,
          };
}

function dashes(shape: TLDrawShape, width: number) {
    if (shape.props.dash === "dashed") return [width * 2, width * 2];
    if (shape.props.dash === "dotted") return [0.1, width * 2];
    return [];
}

export function drawnStroke(editor: Editor, shape: TLDrawShape): Stroke {
    const { segments, scale, scaleX, scaleY } = shape.props;
    const width =
        (getDisplayValues(editor.getShapeUtil<DrawShapeUtil>("draw"), shape).strokeWidth + 1) *
        scale;
    const points = getPointsFromDrawSegments(segments, scaleX, scaleY);
    const options = freehand(shape, width);
    if (shape.props.dash === "draw")
        return { path: new Path2D(getSvgPathFromPoints(getStroke(points, options), true)) };
    const line = getStrokePoints(points, options);
    if (line.length < 2) {
        const path = new Path2D();
        path.arc(points[0]?.x ?? 0, points[0]?.y ?? 0, (width + 1) / 2, 0, Math.PI * 2);
        return { path };
    }
    return {
        path: new Path2D(getSvgPathFromStrokePoints(line, isFilled(shape))),
        line: { width, dash: dashes(shape, width) },
    };
}
