import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "tldraw ink",
    description: "Riso ink on a tldraw canvas.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
