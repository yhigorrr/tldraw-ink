"use client";

import dynamic from "next/dynamic";

const RisoCanvas = dynamic(() => import("./riso-canvas").then((module) => module.RisoCanvas), {
    ssr: false,
});

export function Room({ room }: { room: string }) {
    return <RisoCanvas room={room} />;
}
