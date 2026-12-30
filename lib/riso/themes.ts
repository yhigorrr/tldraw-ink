import { INK_COUNT, inkNamed, type InkColour } from "./inks";

export type Theme = { id: string; name: string; hexes: string[] };

export const PRESETS: Theme[] = [
    { id: "original", name: "Original", hexes: ["#f0dc00", "#ff6c2f", "#ff48b0", "#0058ac"] },
    { id: "summer", name: "Summer", hexes: ["#9fdee9", "#bfde68", "#ffb511", "#ff2e9d"] },
    { id: "blood", name: "Blood", hexes: ["#c9d0ee", "#b8b7b7", "#fe0002", "#3f3131"] },
    { id: "le-corb", name: "Le Corb", hexes: ["#9c9c96", "#259ad2", "#e3d054", "#eb2e26"] },
];

export function isHex(value: unknown): value is string {
    return typeof value === "string" && /^#[0-9a-f]{6}$/.test(value);
}

function areInks(value: unknown): value is string[] {
    return Array.isArray(value) && value.length === INK_COUNT && value.every(isHex);
}

export function parseThemes(value: unknown): Theme[] {
    if (!Array.isArray(value)) return [];
    return value.flatMap((theme: Partial<Record<keyof Theme, unknown>> | null) =>
        typeof theme?.id === "string" && typeof theme.name === "string" && areInks(theme.hexes)
            ? [{ id: theme.id, name: theme.name, hexes: theme.hexes }]
            : [],
    );
}

export function copyName(name: string, taken: string[]) {
    const base = name.replace(/ \d+$/, "");
    let number = 2;
    while (taken.includes(`${base} ${number}`)) number += 1;
    return `${base} ${number}`;
}

export function hexesToQuery(hexes: string[]) {
    return hexes.map((hex) => hex.slice(1)).join("-");
}

export function inksFromQuery(query: string | null): InkColour[] {
    const hexes = query
        ?.toLowerCase()
        .split("-")
        .map((hex) => `#${hex}`);
    return (areInks(hexes) ? hexes : PRESETS[0].hexes).map(inkNamed);
}
