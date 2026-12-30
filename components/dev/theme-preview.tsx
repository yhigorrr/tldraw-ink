"use client";

import { Ink, Print } from "riso-ink";
import { inkNamed } from "@/lib/riso/inks";
import { DEFAULT_LOOK } from "@/lib/riso/looks";
import { SAMPLE, SAMPLE_SHAPES } from "@/lib/riso/sample";
import { pickedTheme, useThemeStore } from "@/stores/theme-store";

const DISC = "M50 0A50 50 0 1 1 50 100A50 50 0 1 1 50 0Z";
const PAIRS = [
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 2],
    [1, 3],
    [2, 3],
];

export function ThemePreview() {
    const { hexes } = useThemeStore(pickedTheme);
    return (
        <div className="min-w-0 flex-1 overflow-y-auto p-10">
            {/* Sample drawing */}
            <Print
                texture={DEFAULT_LOOK.texture}
                mixing="layered"
                className="relative mx-auto max-w-6xl px-4"
            >
                <div className="relative" style={{ aspectRatio: `${SAMPLE.w} / ${SAMPLE.h}` }}>
                    {SAMPLE_SHAPES.map((shapes, slot) =>
                        shapes.map((shape, layer) => (
                            <Ink
                                key={`${slot}-${layer}`}
                                color={hexes[slot]}
                                slot={slot}
                                shape={shape}
                                className="absolute inset-0"
                            />
                        )),
                    )}
                </div>
                {/* Overlaps */}
                <div className="mt-10 grid grid-cols-6 gap-4">
                    {PAIRS.map((pair) => (
                        <div key={pair.join()}>
                            <div className="flex">
                                {pair.map((slot, side) => (
                                    <Ink
                                        key={slot}
                                        color={hexes[slot]}
                                        slot={slot}
                                        shape={DISC}
                                        className={side ? "-ml-8 block size-18" : "block size-18"}
                                    />
                                ))}
                            </div>
                            <p className="mt-2 text-xs text-muted-foreground">
                                {pair.map((slot) => inkNamed(hexes[slot]).name).join(" + ")}
                            </p>
                        </div>
                    ))}
                </div>
            </Print>
        </div>
    );
}
