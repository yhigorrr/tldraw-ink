import { notFound } from "next/navigation";
import { ThemeTool } from "@/components/dev/theme-tool";

export default function Page() {
    if (process.env.NODE_ENV === "production") notFound();
    return <ThemeTool />;
}
