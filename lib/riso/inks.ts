export type InkColour = { name: string; hex: string };

export const INK_COUNT = 4;

export const RISO_INKS: InkColour[] = [
    { name: "Blue", hex: "#0078bf" },
    { name: "Medium Blue", hex: "#3255a4" },
    { name: "Federal Blue", hex: "#3d5588" },
    { name: "Cornflower", hex: "#62a8e5" },
    { name: "Teal", hex: "#00838a" },
    { name: "Light Teal", hex: "#009da5" },
    { name: "Green", hex: "#00a95c" },
    { name: "Yellow", hex: "#ffe800" },
    { name: "Sunflower", hex: "#ffb511" },
    { name: "Orange", hex: "#ff6c2f" },
    { name: "Bright Red", hex: "#f15060" },
    { name: "Fluorescent Pink", hex: "#ff48b0" },
    { name: "Burgundy", hex: "#914e72" },
    { name: "Purple", hex: "#765ba7" },
    { name: "Violet", hex: "#9d7ad2" },
    { name: "Black", hex: "#000000" },
];

export function inkNamed(hex: string): InkColour {
    return RISO_INKS.find((ink) => ink.hex === hex) ?? { name: "Custom", hex };
}
