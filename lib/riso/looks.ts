import { TEXTURES, type Texture } from "riso-ink";

export type Look = { id: string; name: string; texture: Texture };

const LIMITS = {
    grain: [0, 100],
    chips: [0, 100],
    edgeSize: [0, 100],
    bleed: [0, 100],
    mottle: [0, 100],
    banding: [0, 100],
    overprint: [0, 100],
    spread: [0, 12],
    scale: [0.25, 4],
    spacing: [1, 12],
};
const MODES = ["fine", "soft", "screen"] as const;

export const LOOKS: Look[] = [
    { id: "original", name: "Original", texture: TEXTURES.poster },
    {
        id: "fine",
        name: "Fine round grain",
        texture: { ...TEXTURES.poster, scale: 1 / 3, round: true, edgeSize: 16, bleed: 17 },
    },
    {
        id: "studio",
        name: "Studio pick",
        texture: {
            mode: "soft",
            grain: 100,
            chips: 5,
            edgeSize: 2,
            bleed: 20,
            spread: 2.5,
            scale: 0.45,
            mottle: 25,
            overprint: 100,
        },
    },
    {
        id: "studio-2",
        name: "Studio pick 2",
        texture: {
            mode: "soft",
            grain: 100,
            chips: 5,
            edgeSize: 25,
            bleed: 20,
            spread: 2.5,
            scale: 0.7,
            mottle: 25,
            overprint: 100,
        },
    },
];

export const DEFAULT_LOOK = LOOKS[3];

export function lookNamed(id: string | null) {
    return LOOKS.find((look) => look.id === id) ?? DEFAULT_LOOK;
}

export function parseStudioTexture(value: unknown): Texture | null {
    const input = value as Record<string, unknown> | null;
    const mode = MODES.find((name) => name === input?.mode);
    const inRange = Object.entries(LIMITS).every(([key, [least, most]]) => {
        const amount = input?.[key];
        return typeof amount === "number" && amount >= least && amount <= most;
    });
    if (!input || !mode || !inRange) return null;
    const amounts = Object.keys(LIMITS).map((key) => [key, input[key]]);
    return { ...Object.fromEntries(amounts), mode } as Texture;
}

export function parseRecipe(json: string) {
    try {
        return parseStudioTexture((JSON.parse(json) as { texture?: unknown } | null)?.texture);
    } catch {
        return null;
    }
}

export function enlarged(texture: Texture, zoom: number): Texture {
    if ((texture.mode ?? "classic") === "classic") return texture;
    return {
        ...texture,
        scale: (texture.scale ?? 1) * zoom,
        spread: (texture.spread ?? 0) * zoom,
        bleed: texture.bleed * zoom,
        edgeSize: texture.edgeSize + 100 * Math.log10(zoom),
    };
}
