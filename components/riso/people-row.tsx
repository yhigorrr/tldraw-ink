"use client";

import { AnimatePresence, motion } from "motion/react";
import { DefaultSharePanel, useEditor, useValue } from "tldraw";
import { isPrinting } from "@/lib/riso/people";
import { SNAP } from "@/lib/riso/snap";

export function PeopleRow() {
    const editor = useEditor();
    const printing = useValue("printing", () => isPrinting(editor), [editor]);
    return (
        <AnimatePresence initial={false}>
            {!printing && (
                <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ ...SNAP, bounce: 0 }}
                >
                    <DefaultSharePanel />
                </motion.div>
            )}
        </AnimatePresence>
    );
}
