"use client";

import { useSyncDemo } from "@tldraw/sync";
import { spring } from "motion/react";
import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import {
    Tldraw,
    UserRecordType,
    computed,
    createUserId,
    react,
    uniqueId,
    useTldrawCurrentUser,
    type Editor,
    type TLUserStore,
} from "tldraw";
import "tldraw/tldraw.css";
import { joinPage, makerOf, shapeVisibility } from "@/lib/riso/people";
import { PrintSlot } from "@/lib/riso/print-slot";
import { SNAP } from "@/lib/riso/snap";
import { CanvasCard } from "./canvas-card";
import { PeopleRow } from "./people-row";
import { RisoMenu } from "./riso-menu";
import { ShapeWrapper } from "./shape-wrapper";
import { StylePanel } from "./style-panel";

const COMPONENTS = {
    Canvas: CanvasCard,
    SharePanel: PeopleRow,
    ShapeWrapper,
    MenuPanel: RisoMenu,
    StylePanel,
};
const BROWSER_USER = "tldraw-ink-user";
const SNAP_STYLE = {
    "--snap": spring({ ...SNAP, keyframes: [0, 1] }).toString(),
} as CSSProperties;

function browserUser() {
    const id = localStorage.getItem(BROWSER_USER) ?? uniqueId();
    localStorage.setItem(BROWSER_USER, id);
    return id;
}

function openCanvas(editor: Editor) {
    const me = editor.getAttributionUserId();
    editor.getInitialMetaForShape = () => ({ maker: me });
    const stopJoining = react("join page", () => joinPage(editor));
    const stopGuarding = editor.sideEffects.registerBeforeDeleteHandler(
        "shape",
        (shape, source) => {
            const maker = makerOf(shape);
            if (source === "user" && maker && maker !== me) return false;
        },
    );
    return () => {
        stopJoining();
        stopGuarding();
    };
}

export function TldrawCanvas({ room, children }: { room: string; children: ReactNode }) {
    const [id] = useState(browserUser);
    const users: TLUserStore = useMemo(
        () => ({
            currentUser: computed("current user", () =>
                UserRecordType.create({ id: createUserId(id), name: "", color: "" }),
            ),
        }),
        [id],
    );
    const store = useSyncDemo({ roomId: room, users });
    const user = useTldrawCurrentUser({ userPreferences: { id } });
    return (
        <PrintSlot value={children}>
            <div className="size-full" style={SNAP_STYLE}>
                <Tldraw
                    store={store}
                    user={user}
                    components={COMPONENTS}
                    getShapeVisibility={shapeVisibility}
                    onMount={openCanvas}
                />
            </div>
        </PrintSlot>
    );
}
