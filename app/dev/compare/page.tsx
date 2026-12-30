import { notFound } from "next/navigation";
import { CompareTool } from "@/components/dev/compare-tool";

export default async function Page({ searchParams }: { searchParams: Promise<{ room?: string }> }) {
    if (process.env.NODE_ENV === "production") notFound();
    const { room } = await searchParams;
    return <CompareTool room={room ?? "riso-261225-compare"} />;
}
