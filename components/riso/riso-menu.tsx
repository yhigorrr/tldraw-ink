"use client";

import { useSearchParams } from "next/navigation";
import { DefaultMenuPanel } from "tldraw";
import { RisoButton } from "./riso-button";
import { ThemeButton } from "./theme-button";

export function RisoMenu() {
    const still = useSearchParams().get("dots") === "still";
    return (
        <div className="flex items-start">
            <DefaultMenuPanel />
            <div className="riso-bar">
                <div className="riso-controls group/riso relative p-1">
                    <ThemeButton still={still} />
                    <RisoButton still={still} />
                </div>
            </div>
        </div>
    );
}
