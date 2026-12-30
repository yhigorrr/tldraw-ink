"use client";

import { DefaultMenuPanel } from "tldraw";
import { RisoButton } from "./riso-button";

export function RisoMenu() {
    return (
        <div className="flex items-start">
            <DefaultMenuPanel />
            <div className="riso-controls mt-1.5 ml-2 flex h-10 items-center">
                <RisoButton />
            </div>
        </div>
    );
}
