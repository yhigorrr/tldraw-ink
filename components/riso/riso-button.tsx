"use client";

import clsx from "clsx";
import { motion } from "motion/react";
import { useState } from "react";
import { useEditor, useValue } from "tldraw";
import { openAt } from "@/lib/riso/dots";
import { INK_COUNT } from "@/lib/riso/inks";
import {
    hiddenPeople,
    isPrinting,
    pagePeople,
    toggleHidden,
    togglePrinting,
} from "@/lib/riso/people";
import { SNAP } from "@/lib/riso/snap";
import { roomTheme } from "@/lib/riso/themes";

const SMOOTH = { ...SNAP, bounce: 0 };
const OPEN = { ...SMOOTH, delay: 0.1 };
const JOIN = { ...SNAP, visualDuration: 0.35, bounce: 0.4 };
const CLOSED = [5, 12, 12, 12];
const FADE = 0.3;

function InkDot({ slot, hex }: { slot: number; hex: string }) {
    const editor = useEditor();
    const person = useValue("person", () => pagePeople(editor)[slot], [editor, slot]);
    const hidden = useValue("hidden", () => hiddenPeople(editor).includes(person), [
        editor,
        person,
    ]);
    const people = useValue("people count", () => pagePeople(editor).length, [editor]);
    const fill = person ? hex : "var(--color-free)";
    const mine = !!person && person === editor.getAttributionUserId();
    const label = person
        ? `${hidden ? "Show" : "Hide"} ink ${slot + 1}`
        : `Free ink, up to ${INK_COUNT} people`;
    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={person ? !hidden : undefined}
            disabled={!person}
            onClick={() => toggleHidden(editor, person)}
            className={clsx(
                "group flex h-8 w-5 items-center justify-center enabled:cursor-pointer",
            )}
        >
            <span
                className={clsx(
                    "size-5 rounded-lg transition-[background-color,border-color,opacity,scale] duration-200 group-enabled:group-hover:scale-110 group-enabled:group-active:scale-95",
                    mine ? "bg-clip-padding border" : "border-[1.5px]",
                )}
                style={{
                    borderColor: mine ? "var(--color-mine)" : fill,
                    backgroundColor: hidden ? "var(--pill)" : fill,
                    opacity: person ? 1 : 1 - Math.max(slot - Math.max(people, 1), 0) * FADE,
                    boxShadow: mine && hidden ? `inset 0 0 0 2px ${hex}` : undefined,
                }}
            />
        </button>
    );
}

export function RisoButton({ still }: { still: boolean }) {
    const editor = useEditor();
    const printing = useValue("printing", () => isPrinting(editor), [editor]);
    const people = useValue("people count", () => pagePeople(editor).length, [editor]);
    const choosing = useValue("choosing", () => editor.menus.isMenuOpen("riso colours"), [editor]);
    const inks = useValue("inks", () => roomTheme(editor.store).inks, [editor]);
    const [last, setLast] = useState({ printing, people, choosing, joining: false });
    if (last.printing !== printing || last.people !== people || last.choosing !== choosing)
        setLast({
            printing,
            people,
            choosing,
            joining: last.people !== people && last.printing === printing,
        });
    const spread = choosing && !still ? INK_COUNT : people;
    const spring = last.joining ? JOIN : printing ? OPEN : SMOOTH;
    return (
        <div
            inert={choosing}
            className={clsx(
                "pointer-events-auto relative flex h-8 items-center text-xs font-medium text-(--tl-color-text-1) transition-[background-color,border-radius,scale] duration-150 has-[>button:active]:scale-97",
                printing
                    ? "rounded-xl bg-(--pill) [--pill:var(--color-switch)] hover:has-[>button:hover]:[--pill:var(--color-switch-hover)] active:has-[>button:active]:[--pill:var(--color-switch-press)]!"
                    : "rounded-md hover:bg-black/5.5 active:bg-black/10",
            )}
        >
            <button
                type="button"
                title={`Turn riso ${printing ? "off" : "on"}`}
                aria-label="Riso"
                aria-pressed={printing}
                onClick={() => togglePrinting(editor)}
                className="absolute inset-0 cursor-pointer rounded-lg"
            />
            <motion.div
                inert={!printing}
                className="pointer-events-none relative h-8"
                initial={false}
                animate={{ width: printing ? openAt(INK_COUNT - 1, spread) + 28 : 36 }}
                transition={{ ...spring, bounce: 0 }}
            >
                {[7, 14].map((left) => (
                    <span
                        key={left}
                        className={clsx(
                            "absolute top-2 size-4 scale-87.5 rounded-full border-[1.5px] border-current transition-opacity duration-75",
                            printing ? "opacity-0" : "delay-100",
                        )}
                        style={{ left }}
                    />
                ))}
                {inks.map((hex, slot) => (
                    <motion.div
                        key={slot}
                        className={clsx("absolute left-0", printing && "pointer-events-auto")}
                        style={{ zIndex: INK_COUNT - slot }}
                        initial={false}
                        animate={{
                            x: printing ? openAt(slot, spread) : CLOSED[slot],
                            scale: printing ? 1 : 0.875,
                            opacity: printing ? 1 : 0,
                        }}
                        transition={{
                            ...spring,
                            opacity: { duration: 0.08, delay: printing ? 0 : 0.1 },
                        }}
                    >
                        <InkDot slot={slot} hex={hex} />
                    </motion.div>
                ))}
            </motion.div>
            <span className="pointer-events-none relative pr-2.5 font-wordmark text-xl leading-none font-normal">
                riso
            </span>
        </div>
    );
}
