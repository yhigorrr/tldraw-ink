import type { Editor, JsonValue, TLPage, TLShape } from "tldraw";
import { INK_COUNT } from "./inks";

function names(value: JsonValue | undefined) {
    return Array.isArray(value)
        ? value.filter((name): name is string => typeof name === "string")
        : [];
}

export function peopleOn(page: TLPage) {
    return names(page.meta.people).slice(0, INK_COUNT);
}

export function pagePeople(editor: Editor) {
    return peopleOn(editor.getCurrentPage());
}

export function hiddenPeople(editor: Editor) {
    return names(editor.getInstanceState().meta.hidden);
}

export function toggleHidden(editor: Editor, person: string) {
    const hidden = hiddenPeople(editor);
    editor.updateInstanceState({
        meta: {
            ...editor.getInstanceState().meta,
            hidden: hidden.includes(person)
                ? hidden.filter((name) => name !== person)
                : [...hidden, person],
        },
    });
}

export function isPrinting(editor: Editor) {
    return editor.getInstanceState().meta.plain !== true;
}

export function isInked(editor: Editor) {
    return isPrinting(editor) && editor.getInstanceState().meta.inkReady === true;
}

export function markInkReady(editor: Editor) {
    const { meta } = editor.getInstanceState();
    if (!meta.inkReady) editor.updateInstanceState({ meta: { ...meta, inkReady: true } });
}

export function togglePrinting(editor: Editor) {
    editor.updateInstanceState({
        meta: { ...editor.getInstanceState().meta, plain: isPrinting(editor) },
    });
}

export function makerOf(shape: TLShape) {
    return typeof shape.meta.maker === "string" ? shape.meta.maker : null;
}

export function shapeVisibility(shape: TLShape, editor: Editor) {
    const maker = isPrinting(editor) && makerOf(shape);
    return maker && hiddenPeople(editor).includes(maker) ? "hidden" : "inherit";
}

export function joinPage(editor: Editor) {
    const me = editor.getAttributionUserId();
    const page = editor.getCurrentPage();
    const people = pagePeople(editor);
    if (!me || people.includes(me) || people.length >= INK_COUNT) return;
    editor.run(
        () => editor.updatePage({ id: page.id, meta: { ...page.meta, people: [...people, me] } }),
        { history: "ignore" },
    );
}
