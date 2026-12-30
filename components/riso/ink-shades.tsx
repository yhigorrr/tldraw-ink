"use client";

import { motion } from "motion/react";
import {
    TldrawUiGrid,
    TldrawUiToolbar,
    TldrawUiToolbarToggleGroup,
    TldrawUiToolbarToggleItem,
    getColorValue,
    useEditor,
    useStylePanelContext,
    useValue,
} from "tldraw";

const SHADES = [
    { opacity: 1, replaces: "black" },
    { opacity: 0.75, replaces: "grey" },
    { opacity: 0.5, replaces: "light-violet" },
    { opacity: 0.25, replaces: "violet" },
];

export function InkShades({ hex }: { hex: string }) {
    const editor = useEditor();
    const { onHistoryMark, onOpacityChange } = useStylePanelContext();
    const opacity = useValue("shade", () => editor.getSharedOpacity(), [editor]);
    const colours = useValue(
        "tldraw colours",
        () => editor.getCurrentTheme().colors[editor.getColorMode()],
        [editor],
    );
    const picked = opacity.type === "shared" ? opacity.value : null;
    return (
        <TldrawUiToolbar label="Ink shade">
            <TldrawUiToolbarToggleGroup type="single" value={picked && String(picked)} asChild>
                <TldrawUiGrid>
                    {SHADES.map(({ opacity, replaces }, i) => {
                        const from = { backgroundColor: getColorValue(colours, replaces, "solid") };
                        return (
                            <TldrawUiToolbarToggleItem
                                key={opacity}
                                type="icon"
                                value={String(opacity)}
                                title={`Ink at ${opacity * 100}%`}
                                aria-label={`Ink at ${opacity * 100}%`}
                                data-state={picked === opacity ? "on" : "off"}
                                data-isactive={picked === opacity}
                                onClick={() => {
                                    onHistoryMark("ink shade");
                                    onOpacityChange(opacity);
                                }}
                            >
                                <motion.span
                                    className="size-4 rounded-full"
                                    initial={from}
                                    animate={{
                                        backgroundColor: `${hex}${Math.round(opacity * 255).toString(16)}`,
                                    }}
                                    exit={from}
                                    transition={{ duration: 0.3, delay: i * 0.04 }}
                                />
                            </TldrawUiToolbarToggleItem>
                        );
                    })}
                </TldrawUiGrid>
            </TldrawUiToolbarToggleGroup>
        </TldrawUiToolbar>
    );
}
