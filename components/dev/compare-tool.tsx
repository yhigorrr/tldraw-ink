"use client";

import dynamic from "next/dynamic";

const ComparePanes = dynamic(
    () => import("./compare-panes").then((module) => module.ComparePanes),
    {
        ssr: false,
    },
);

export function CompareTool({ room }: { room: string }) {
    return <ComparePanes room={room} />;
}
