import {
    EASINGS,
    getDisplayValues,
    getPointsFromDrawSegments,
    getStroke,
    getSvgPathFromPoints,
    modulate,
    type DrawShapeUtil,
    type Editor,
    type StrokeOptions,
    type TLDrawShape,
    type TLShape,
} from "tldraw";

export function isPenStroke(shape: TLShape): shape is TLDrawShape {
    return (
        shape.type === "draw" &&
        (shape as TLDrawShape).props.dash === "draw" &&
        (shape as TLDrawShape).props.fill === "none"
    );
}

function freehand(shape: TLDrawShape, width: number): StrokeOptions {
    const last = shape.props.isComplete;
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
              streamline: modulate(width, [9, 16], [0.64, 0.74], true),
              smoothing: 0.62,
              simulatePressure: true,
              easing: EASINGS.easeOutSine,
              last,
          };
}

export function strokePath(editor: Editor, shape: TLDrawShape) {
    const { segments, scale, scaleX, scaleY } = shape.props;
    const width =
        (getDisplayValues(editor.getShapeUtil<DrawShapeUtil>("draw"), shape).strokeWidth + 1) *
        scale;
    const outline = getStroke(
        getPointsFromDrawSegments(segments, scaleX, scaleY),
        freehand(shape, width),
    );
    return new Path2D(getSvgPathFromPoints(outline, true));
}
