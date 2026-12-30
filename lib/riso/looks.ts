import { TEXTURES, type Texture } from "riso-ink";

type Look = { id: string; name: string; texture: Texture };

const LOOKS: Look[] = [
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

export function lookNamed(id: string | null) {
    return LOOKS.find((look) => look.id === id) ?? LOOKS[3];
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
