"use client";

import dynamic from "next/dynamic";

const ThemePanel = dynamic(() => import("./theme-panel").then((module) => module.ThemePanel), {
    ssr: false,
});
const ThemePreview = dynamic(
    () => import("./theme-preview").then((module) => module.ThemePreview),
    { ssr: false },
);

export function ThemeTool() {
    return (
        <main className="flex h-screen bg-paper font-sans text-sm">
            <ThemePanel />
            <ThemePreview />
        </main>
    );
}
