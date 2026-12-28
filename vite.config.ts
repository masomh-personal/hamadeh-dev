import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { getProjectRoutes } from "./lib/projects";

function listContentSlugs(subdir: "blog" | "problems"): string[] {
    const dir = join(process.cwd(), "content", subdir);
    try {
        return readdirSync(dir)
            .filter((file) => file.endsWith(".md"))
            .map((file) => file.slice(0, -3));
    } catch {
        return [];
    }
}

function runGitCommand(args: string[]): string {
    try {
        return execFileSync("git", args).toString().trim();
    } catch {
        return "";
    }
}

function getGitInfo(): { branch: string; sha: string } {
    const branchFromEnv =
        process.env.VITE_GIT_BRANCH ??
        process.env.VERCEL_GIT_COMMIT_REF ??
        process.env.GITHUB_REF_NAME;
    const shaFromEnv =
        process.env.VITE_GIT_SHA ??
        process.env.VERCEL_GIT_COMMIT_SHA ??
        process.env.GITHUB_SHA;

    const branch =
        branchFromEnv || runGitCommand(["rev-parse", "--abbrev-ref", "HEAD"]);
    const sha = shaFromEnv || runGitCommand(["rev-parse", "HEAD"]);

    return { branch, sha };
}

function getAppVersion(): string {
    try {
        const pkg = JSON.parse(
            readFileSync(join(process.cwd(), "package.json"), "utf-8")
        ) as { version?: string };
        return pkg.version ?? "?.?.?";
    } catch {
        return "?.?.?";
    }
}

const { branch, sha } = getGitInfo();
const appVersion = getAppVersion();
const buildDate = new Date();

export default defineConfig({
    server: {
        port: 3000,
    },
    resolve: {
        tsconfigPaths: true,
    },
    define: {
        // Only Vercel production serves the analytics script; elsewhere it 404s.
        "import.meta.env.VITE_TRACKS_VISITS": JSON.stringify(
            process.env.VERCEL_ENV === "production"
        ),
        "import.meta.env.VITE_APP_VERSION": JSON.stringify(appVersion),
        "import.meta.env.VITE_GIT_BRANCH": JSON.stringify(branch),
        "import.meta.env.VITE_GIT_SHA": JSON.stringify(sha),
        "import.meta.env.VITE_BUILD_YEAR": JSON.stringify(
            String(buildDate.getFullYear())
        ),
        "import.meta.env.VITE_BUILD_MONTH": JSON.stringify(
            String(buildDate.getMonth() + 1)
        ),
    },
    plugins: [
        tailwindcss(),
        tanstackStart({
            prerender: {
                enabled: true,
                autoStaticPathsDiscovery: true,
                autoSubfolderIndex: false,
                crawlLinks: false,
                failOnError: true,
            },
            pages: [
                { path: "/" },
                ...getProjectRoutes().map((path) => ({ path })),
                { path: "/about" },
                { path: "/blog" },
                { path: "/practice" },
                { path: "/components" },
                { path: "/404" },
                ...listContentSlugs("blog").map((slug) => ({
                    path: `/blog/${slug}`,
                })),
                ...listContentSlugs("problems").map((slug) => ({
                    path: `/practice/${slug}`,
                })),
            ],
        }),
        // React's Vite plugin must come after TanStack Start's plugin.
        viteReact(),
    ],
});
