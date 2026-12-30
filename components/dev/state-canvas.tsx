"use client";

import { useEffect, useState } from "react";
import { Tldraw, type Editor } from "tldraw";
import "tldraw/tldraw.css";
import { CanvasCard } from "@/components/riso/canvas-card";
import { RisoMenu } from "@/components/riso/riso-menu";
import { pickTheme } from "@/lib/riso/themes";
import { SNAP_STYLE } from "@/lib/riso/snap";

const COMPONENTS = {
    Canvas: CanvasCard,
    MenuPanel: RisoMenu,
    NavigationPanel: null,
    SharePanel: null,
    StylePanel: null,
    Toolbar: null,
};

export function StateCanvas({
    on = true,
    people,
    mine = 0,
    hidden,
    theme = "original",
}: {
    on?: boolean;
    people: number;
    mine?: number;
    hidden?: number;
    theme?: string;
}) {
    const [editor, setEditor] = useState<Editor | null>(null);
    useEffect(() => {
        if (!editor) return;
        const names = Array.from({ length: people }, (_, slot) =>
            slot === mine ? editor.getAttributionUserId() : `person-${slot}`,
        );
        pickTheme(editor, theme);
        const page = editor.getCurrentPage();
        editor.updatePage({ id: page.id, meta: { ...page.meta, people: names } });
        editor.updateInstanceState({
            meta: {
                ...editor.getInstanceState().meta,
                plain: !on,
                hidden: names.filter((_, slot) => slot === hidden),
            },
        });
    }, [editor, on, people, mine, hidden, theme]);
    return (
        <div className="size-full" style={SNAP_STYLE}>
            <Tldraw autoFocus={false} components={COMPONENTS} onMount={setEditor} />
        </div>
    );
}
