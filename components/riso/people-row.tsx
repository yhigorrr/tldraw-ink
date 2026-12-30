"use client";

import clsx from "clsx";
import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { Ink } from "riso-ink";
import { DefaultSharePanel, useEditor, useValue } from "tldraw";
import { hiddenPeople, isPrinting, pagePeople, toggleHidden } from "@/lib/riso/people";
import { SNAP } from "@/lib/riso/snap";
import { inksFromQuery } from "@/lib/riso/themes";

function InkDots() {
    const editor = useEditor();
    const inks = inksFromQuery(useSearchParams().get("inks"));
    const people = useValue("page people", () => pagePeople(editor), [editor]);
    const hidden = useValue("hidden people", () => hiddenPeople(editor), [editor]);
    const me = editor.getAttributionUserId();
    return (
        <div className="pointer-events-auto mr-2 flex sm:w-37 sm:px-0.5">
            {people.map((person, slot) => {
                const { hex } = inks[slot];
                const off = hidden.includes(person);
                return (
                    <button
                        key={person}
                        type="button"
                        aria-pressed={off}
                        aria-label={`${off ? "Show" : "Hide"} ink ${slot + 1}`}
                        onClick={() => toggleHidden(editor, person)}
                        className="flex w-7 cursor-pointer sm:w-9 flex-col items-center gap-1 pt-1.5"
                    >
                        {off ? (
                            <span
                                className="block size-5 rounded-full border-2"
                                style={{ borderColor: hex }}
                            />
                        ) : (
                            <Ink texture="pen" color={hex} className="size-5">
                                <span className="block size-5 rounded-full bg-current" />
                            </Ink>
                        )}
                        <span
                            className={clsx(
                                "size-1 rounded-full bg-foreground",
                                person !== me && "invisible",
                            )}
                        />
                    </button>
                );
            })}
        </div>
    );
}

export function PeopleRow() {
    const editor = useEditor();
    const printing = useValue("printing", () => isPrinting(editor), [editor]);
    return (
        <AnimatePresence initial={false}>
            <motion.div
                key={printing ? "dots" : "faces"}
                className={printing ? "order-1" : undefined}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ ...SNAP, bounce: 0 }}
            >
                {printing ? <InkDots /> : <DefaultSharePanel />}
            </motion.div>
        </AnimatePresence>
    );
}
