import type { NextConfig } from "next";

const config: NextConfig = {
    devIndicators: false,
    transpilePackages: ["riso-ink"],
    allowedDevOrigins: ["100.81.241.73"],
    turbopack: {
        rules: {
            "*.css": { loaders: ["@tailwindcss/turbopack"] },
        },
    },
};
export default config;
