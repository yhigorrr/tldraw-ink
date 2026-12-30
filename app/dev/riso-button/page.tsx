import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RisoStates } from "@/components/dev/riso-states";
import "./switcher.css";

export default function Page() {
    if (process.env.NODE_ENV === "production") notFound();
    return (
        <Suspense>
            <RisoStates />
        </Suspense>
    );
}
