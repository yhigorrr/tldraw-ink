import { getStroke, getSvgPathFromPoints } from "tldraw";

export const SAMPLE = { w: 900, h: 480 };

const RADIUS = 120;
const CENTRES = [
    [160, 165],
    [270, 165],
    [160, 315],
    [270, 315],
];
const WAVES = [
    { from: [440, 90], to: [870, 330], sway: 45 },
    { from: [440, 330], to: [870, 90], sway: 45 },
    { from: [560, 30], to: [700, 450], sway: 55 },
    { from: [440, 390], to: [870, 230], sway: -50 },
];

function disc([x, y]: number[]) {
    const points = Array.from({ length: 96 }, (_, i) => {
        const angle = (i / 96) * Math.PI * 2;
        return { x: x + Math.cos(angle) * RADIUS, y: y + Math.sin(angle) * RADIUS };
    });
    return toShape(points);
}

function wave({ from, to, sway }: (typeof WAVES)[number], drop: number, size: number) {
    const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
    const length = Math.hypot(dx, dy);
    const points = Array.from({ length: 60 }, (_, i) => {
        const t = i / 59;
        const side = Math.sin(t * Math.PI * 2) * sway;
        return {
            x: from[0] + dx * t - (dy / length) * side,
            y: from[1] + dy * t + (dx / length) * side + drop,
        };
    });
    return toShape(
        getStroke(points, { size, thinning: 0.4, simulatePressure: true, end: { cap: false } }),
    );
}

function toShape(points: { x: number; y: number }[]) {
    return getSvgPathFromPoints(
        points.map(({ x, y }) => ({ x: (x / SAMPLE.w) * 100, y: (y / SAMPLE.h) * 100 })),
        true,
    );
}

export const SAMPLE_SHAPES = WAVES.map((line, slot) => [
    disc(CENTRES[slot]),
    wave(line, 0, 18),
    wave(line, 34, 6),
]);
