"use client";

import clsx from "clsx";
import type { Ref } from "react";
import { DefaultShapeWrapper, useEditor, useValue, type TLShapeWrapperProps } from "tldraw";
import { isPrintable, printsWhileEditing } from "@/lib/riso/masks";
import { isInked, makerOf, pagePeople } from "@/lib/riso/people";

const LOOKS = {
    plain: "transition-opacity duration-100",
    printed: "opacity-0! transition-opacity delay-50 duration-100",
    typing: "[-webkit-text-fill-color:transparent] **:[svg]:opacity-0",
};

export function ShapeWrapper({
    shape,
    className,
    ref,
    ...rest
}: TLShapeWrapperProps & { ref?: Ref<HTMLDivElement> }) {
    const editor = useEditor();
    const look = useValue(
        "shape look",
        (): keyof typeof LOOKS => {
            const maker = makerOf(shape);
            const inked = maker !== null && pagePeople(editor).includes(maker);
            if (!isInked(editor) || !isPrintable(shape) || !inked) return "plain";
            if (editor.getEditingShapeId() !== shape.id) return "printed";
            return printsWhileEditing(shape) ? "typing" : "plain";
        },
        [editor, shape],
    );
    return (
        <DefaultShapeWrapper
            ref={ref}
            shape={shape}
            className={clsx(className, LOOKS[look])}
            {...rest}
        />
    );
}
