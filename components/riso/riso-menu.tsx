"use client";

import { AnimatePresence, motion } from "motion/react";
import { DefaultMenuPanel, useEditor, useValue } from "tldraw";
import { isPrinting } from "@/lib/riso/people";
import { SNAP } from "@/lib/riso/snap";
import { ColourPickers } from "./colour-pickers";
import { RisoButton } from "./riso-button";

export function RisoMenu() {
    const editor = useEditor();
    const printing = useValue("printing", () => isPrinting(editor), [editor]);
    return (
        <div className="flex items-start">
            <DefaultMenuPanel />
            <div className="riso-controls mt-1.5 ml-2 flex h-10 items-center gap-2">
                <RisoButton />
                <AnimatePresence initial={false}>
                    {printing && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.6 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.6 }}
                            transition={SNAP}
                        >
                            <ColourPickers />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
