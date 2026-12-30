"use client";

import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import {
    DefaultStylePanel,
    StylePanelArrowKindPicker,
    StylePanelArrowheadPicker,
    StylePanelColorPicker,
    StylePanelDashPicker,
    StylePanelFillPicker,
    StylePanelFontPicker,
    StylePanelGeoShapePicker,
    StylePanelLabelAlignPicker,
    StylePanelOpacityPicker,
    StylePanelSection,
    StylePanelSizePicker,
    StylePanelSplinePicker,
    StylePanelTextAlignPicker,
    useEditor,
    useValue,
    type TLUiStylePanelProps,
} from "tldraw";
import { isPrinting, pagePeople } from "@/lib/riso/people";
import { SNAP } from "@/lib/riso/snap";
import { inksFromQuery } from "@/lib/riso/themes";
import { InkShades } from "./ink-shades";

function Colours() {
    const editor = useEditor();
    const inks = inksFromQuery(useSearchParams().get("inks"));
    const printing = useValue("printing", () => isPrinting(editor), [editor]);
    const people = useValue("page people", () => pagePeople(editor), [editor]);
    const me = editor.getAttributionUserId();
    const ink = printing ? inks[people.findIndex((person) => person === me)] : undefined;
    return (
        <div className="relative">
            <motion.div
                inert={!!ink}
                className="overflow-clip opacity-(--shown)"
                initial={false}
                animate={{ height: ink ? 40 : "auto", "--shown": ink ? 0 : 1 }}
                transition={{ ...SNAP, bounce: 0 }}
            >
                <StylePanelColorPicker />
                <StylePanelOpacityPicker />
            </motion.div>
            <AnimatePresence initial={false}>
                {ink && (
                    <motion.div key="shades" className="absolute inset-x-0 top-0">
                        <InkShades hex={ink.hex} />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export function StylePanel(props: TLUiStylePanelProps) {
    return (
        <DefaultStylePanel {...props}>
            <StylePanelSection>
                <Colours />
            </StylePanelSection>
            <StylePanelSection>
                <StylePanelFillPicker />
                <StylePanelDashPicker />
                <StylePanelSizePicker />
            </StylePanelSection>
            <StylePanelSection>
                <StylePanelFontPicker />
                <StylePanelTextAlignPicker />
                <StylePanelLabelAlignPicker />
            </StylePanelSection>
            <StylePanelSection>
                <StylePanelGeoShapePicker />
                <StylePanelArrowKindPicker />
                <StylePanelArrowheadPicker />
                <StylePanelSplinePicker />
            </StylePanelSection>
        </DefaultStylePanel>
    );
}
