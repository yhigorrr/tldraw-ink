import { randomInt } from "node:crypto";
import { redirect } from "next/navigation";

export default async function Page({
    searchParams,
}: {
    searchParams: Promise<Record<string, string>>;
}) {
    const {
        room = randomInt(36 ** 6)
            .toString(36)
            .padStart(6, "0"),
        ...rest
    } = await searchParams;
    const query = new URLSearchParams(rest).toString();
    redirect(`/${encodeURIComponent(room)}${query && `?${query}`}`);
}
