"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

const StateCanvas = dynamic(() => import("./state-canvas").then((module) => module.StateCanvas), {
    ssr: false,
});

type State = {
    id: string;
    label: string;
    on?: boolean;
    people: number;
    mine?: number;
    hidden?: number;
    theme?: string;
};

const GROUPS: { name: string; states: State[] }[] = [
    { name: "Riso", states: [{ id: "off", label: "Off", on: false, people: 1 }] },
    {
        name: "People",
        states: [
            { id: "just-you", label: "Just you", people: 1 },
            { id: "two-people", label: "2 people", people: 2 },
            { id: "three-people", label: "3 people", people: 3 },
            { id: "four-people", label: "4 people", people: 4 },
            { id: "you-joined-third", label: "4 people, you joined third", people: 4, mine: 2 },
            { id: "full", label: "Full, you are the fifth", people: 4, mine: 4 },
        ],
    },
    {
        name: "Hidden inks",
        states: [
            { id: "yours-hidden", label: "Your ink hidden", people: 1, hidden: 0 },
            {
                id: "yours-hidden-of-four",
                label: "Your ink hidden, 4 people",
                people: 4,
                hidden: 0,
            },
            { id: "other-hidden", label: "Someone's ink hidden", people: 4, hidden: 2 },
        ],
    },
    {
        name: "Themes",
        states: [
            { id: "summer", label: "Summer", people: 4, theme: "summer" },
            { id: "blood", label: "Blood", people: 4, theme: "blood" },
            { id: "le-corb", label: "Le Corb", people: 4, theme: "le-corb" },
        ],
    },
];
const STATES = GROUPS.flatMap(({ states }) => states);
const LISTS = [{ name: "View", states: [{ id: "all", label: "All states" }] }, ...GROUPS];
const IDS = LISTS.flatMap(({ states }) => states.map(({ id }) => id));

function show(id: string) {
    const url = new URL(location.href);
    url.searchParams.set("__state", id);
    history.replaceState(null, "", url);
}

function step(event: KeyboardEvent, page: HTMLElement | null) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)
        return;
    if (
        event.target instanceof Element &&
        event.target.closest("input, textarea, select, [contenteditable]")
    )
        return;
    if (event.key.toLowerCase() === "h") return page?.toggleAttribute("data-bare");
    const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!by) return;
    event.preventDefault();
    const at = IDS.indexOf(new URL(location.href).searchParams.get("__state") ?? "all");
    show(IDS[(Math.max(at, 0) + by + IDS.length) % IDS.length]);
}

export function RisoStates() {
    const page = useRef<HTMLDivElement>(null);
    const active = useSearchParams().get("__state") ?? "all";
    const state = STATES.find(({ id }) => id === active);
    useEffect(() => {
        const listener = (event: KeyboardEvent) => step(event, page.current);
        window.addEventListener("keydown", listener);
        return () => window.removeEventListener("keydown", listener);
    }, []);
    useEffect(() => {
        page.current
            ?.querySelector('nav [aria-pressed="true"]')
            ?.scrollIntoView({ block: "nearest" });
    }, [active]);
    return (
        <div ref={page} className="state-page">
            <div className="state-layout">
                <nav className="state-switcher" aria-label="States">
                    {LISTS.map(({ name, states }) => (
                        <div
                            key={name}
                            className="state-switcher-group"
                            role="group"
                            aria-label={name}
                        >
                            <span className="state-switcher-heading">
                                <svg
                                    aria-hidden="true"
                                    viewBox="0 0 16 16"
                                    width="12"
                                    height="12"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M3 3v4a3 3 0 0 0 3 3h7" />
                                    <path d="m10 7 3 3-3 3" />
                                </svg>
                                {name}
                            </span>
                            {states.map(({ id, label }) => (
                                <button
                                    key={id}
                                    type="button"
                                    aria-pressed={id === (state?.id ?? "all")}
                                    onClick={() => show(id)}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    ))}
                </nav>
                <div className="state-switcher-select">
                    <select
                        aria-label="State"
                        value={state?.id ?? "all"}
                        onChange={(event) => show(event.target.value)}
                    >
                        {LISTS.map(({ name, states }) => (
                            <optgroup key={name} label={name}>
                                {states.map(({ id, label }) => (
                                    <option key={id} value={id}>
                                        {label}
                                    </option>
                                ))}
                            </optgroup>
                        ))}
                    </select>
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        width="12"
                        height="12"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="m4 6 4 4 4-4" />
                    </svg>
                </div>
                {state ? (
                    <div className="state-stage">
                        <StateCanvas {...state} />
                    </div>
                ) : (
                    <div className="state-sheet">
                        {STATES.map(({ id, label, ...props }) => (
                            <figure key={id}>
                                <div>
                                    <StateCanvas {...props} />
                                </div>
                                <figcaption>{label}</figcaption>
                            </figure>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
