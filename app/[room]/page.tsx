import { Room } from "@/components/riso/room";

export default async function Page({ params }: { params: Promise<{ room: string }> }) {
    const { room } = await params;
    return <Room room={`tldraw-ink-${room}`} />;
}
