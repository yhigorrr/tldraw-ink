"use client";

import clsx from "clsx";
import { motion } from "motion/react";
import {
    TldrawUiDropdownMenuContent,
    TldrawUiDropdownMenuItem,
    TldrawUiDropdownMenuRoot,
    TldrawUiDropdownMenuTrigger,
    TldrawUiIcon,
    useEditor,
    useValue,
} from "tldraw";
import { openAt } from "@/lib/riso/dots";
import { INK_COUNT } from "@/lib/riso/inks";
import { isPrinting, pagePeople } from "@/lib/riso/people";
import { SNAP } from "@/lib/riso/snap";
import { THEMES, pickTheme, roomTheme } from "@/lib/riso/themes";

const APPEAR = { ...SNAP, bounce: 0, delay: 0.2 };
const LEAVE = { duration: 0.08 };

export function ThemeButton({ still }: { still: boolean }) {
    const editor = useEditor();
    const printing = useValue("printing", () => isPrinting(editor), [editor]);
    const picked = useValue("theme", () => roomTheme(editor.store).id, [editor]);
    const people = useValue("people count", () => pagePeople(editor).length, [editor]);
    const spread = still ? people : INK_COUNT;
    return (
        <div inert={!printing} className="absolute inset-y-1 -right-8 left-1">
            <TldrawUiDropdownMenuRoot id="riso colours">
                <TldrawUiDropdownMenuTrigger>
                    <button
                        type="button"
                        title="Riso colours"
                        aria-label="Riso colours"
                        className="group pointer-events-none flex size-full cursor-pointer justify-end outline-none group-hover/riso:pointer-events-auto aria-expanded:pointer-events-auto pointer-coarse:pointer-events-auto"
                    >
                        <motion.span
                            initial={false}
                            animate={{ opacity: printing ? 1 : 0, scale: printing ? 1 : 0.8 }}
                            transition={printing ? APPEAR : LEAVE}
                        >
                            <span className="flex size-8 -translate-x-2 items-center justify-center rounded-xl bg-switch text-(--tl-color-text-1) opacity-0 transition-[background-color,scale,translate,opacity] duration-150 group-hover/riso:translate-x-0 group-hover/riso:opacity-100 group-hover:bg-switch-hover group-aria-expanded:translate-x-0 group-aria-expanded:opacity-100 not-in-[[class*=no-focus-ring]]:group-focus-visible:translate-x-0 not-in-[[class*=no-focus-ring]]:group-focus-visible:opacity-100 not-in-[[class*=no-focus-ring]]:group-focus-visible:ring-2 not-in-[[class*=no-focus-ring]]:group-focus-visible:ring-(--tl-color-focus) pointer-coarse:translate-x-0 pointer-coarse:opacity-100 group-active:scale-97 group-active:bg-switch-press group-aria-expanded:bg-switch-press">
                                <TldrawUiIcon icon="chevron-down" label="" small />
                            </span>
                        </motion.span>
                    </button>
                </TldrawUiDropdownMenuTrigger>
                <TldrawUiDropdownMenuContent
                    className="min-w-(--radix-dropdown-menu-trigger-width) overflow-hidden! rounded-xl! bg-switch! text-xs font-medium text-(--tl-color-text-1) shadow-none! outline-none data-[state=closed]:pointer-events-none data-[state=closed]:animate-fold data-[state=open]:animate-unfold"
                    sideOffset={4}
                    alignOffset={0}
                >
                    {THEMES.map(({ id, name, inks }) => (
                        <TldrawUiDropdownMenuItem key={id}>
                            <button
                                type="button"
                                role="menuitemradio"
                                aria-checked={id === picked}
                                onClick={() => pickTheme(editor, id)}
                                className={clsx(
                                    "flex h-8 w-full cursor-pointer items-center pr-3 whitespace-nowrap transition-colors duration-150 bg-(--row) outline-none active:[--row:var(--color-switch-press)]",
                                    id === picked
                                        ? "[--row:var(--color-switch-press)]"
                                        : "[--row:var(--color-switch)] hover:[--row:var(--color-switch-hover)] focus:[--row:var(--color-switch-hover)]",
                                )}
                            >
                                <span
                                    className="relative h-5"
                                    style={{ width: openAt(INK_COUNT - 1, spread) + 28 }}
                                >
                                    {inks.map((hex, slot) => (
                                        <span
                                            key={hex}
                                            className="absolute size-5 rounded-lg ring-[1.5px] ring-(--row) transition-shadow duration-150"
                                            style={{
                                                left: openAt(slot, spread),
                                                zIndex: INK_COUNT - slot,
                                                backgroundColor: hex,
                                            }}
                                        />
                                    ))}
                                </span>
                                {name}
                            </button>
                        </TldrawUiDropdownMenuItem>
                    ))}
                </TldrawUiDropdownMenuContent>
            </TldrawUiDropdownMenuRoot>
        </div>
    );
}
