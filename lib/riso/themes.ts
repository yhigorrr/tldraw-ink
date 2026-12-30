import { TLDOCUMENT_ID, type Editor, type TLStore } from "tldraw";

export const THEMES = [
    { id: "original", name: "Original", inks: ["#f0dc00", "#ff6c2f", "#ff48b0", "#0058ac"] },
    { id: "summer", name: "Summer", inks: ["#9fdee9", "#bfde68", "#ffb511", "#ff2e9d"] },
    { id: "blood", name: "Blood", inks: ["#c9d0ee", "#b8b7b7", "#fe0002", "#3f3131"] },
    { id: "le-corb", name: "Le Corb", inks: ["#9c9c96", "#259ad2", "#e3d054", "#eb2e26"] },
];

export function roomTheme(store: TLStore) {
    const picked = store.get(TLDOCUMENT_ID)?.meta.theme;
    return THEMES.find(({ id }) => id === picked) ?? THEMES[0];
}

export function pickTheme(editor: Editor, theme: string) {
    const { meta } = editor.getDocumentSettings();
    editor.updateDocumentSettings({ meta: { ...meta, theme } });
}
