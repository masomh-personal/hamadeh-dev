import { SiGithub } from "react-icons/si";
import packageJson from "@/package.json";

const GITHUB_REPO = "masomh-personal/hamadeh-io";

export function Footer() {
    const version = packageJson.version ?? "?.?.?";
    const gitBranch = import.meta.env.VITE_GIT_BRANCH;
    const gitSha = import.meta.env.VITE_GIT_SHA;
    const shaShort = gitSha ? gitSha.slice(0, 7) : null;
    const repoUrl = `https://github.com/${GITHUB_REPO}`;
    const encodedBranch = gitBranch
        ? gitBranch.split("/").map(encodeURIComponent).join("/")
        : null;
    const branchUrl = encodedBranch
        ? `${repoUrl}/tree/${encodedBranch}`
        : repoUrl;
    const title = [
        gitBranch && `Branch: ${gitBranch}`,
        gitSha && `SHA: ${gitSha}`,
    ]
        .filter(Boolean)
        .join("\n");

    return (
        <footer className="w-full border-t border-(--border) bg-white">
            <div className="mx-auto max-w-6xl px-6 py-4">
                <div className="flex flex-col items-center gap-1.5">
                    {/* Split GitHub repository & build badge */}
                    <a
                        href={branchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={title || "View GitHub repository"}
                        className="group inline-flex max-w-full items-stretch overflow-hidden rounded-lg border border-zinc-300 bg-white text-[0.75rem] shadow-[0_1px_2px_rgba(15,23,42,0.06)] transition-[border-color,box-shadow,transform] duration-200 ease-out hover:-translate-y-px hover:border-zinc-400 hover:shadow-[0_4px_12px_rgba(15,23,42,0.1)] active:translate-y-0 motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
                    >
                        <span className="sr-only">
                            View GitHub repository —{" "}
                        </span>
                        <span className="inline-flex items-center gap-1.5 bg-[#24292f] px-2.5 py-1.5 font-heading font-bold tracking-tight text-white transition-colors group-hover:bg-[#1b1f23]">
                            <SiGithub
                                className="size-3.5 shrink-0 text-white"
                                aria-hidden
                            />
                            <span>GitHub</span>
                        </span>
                        <span className="inline-flex flex-wrap items-center gap-1.5 bg-zinc-50 px-3 py-1.5 font-mono text-[0.7rem] font-medium text-zinc-700">
                            <span className="font-semibold text-secondary">
                                v{version}
                            </span>
                            <span className="text-zinc-400" aria-hidden>
                                /
                            </span>
                            <span className="text-zinc-800">
                                {gitBranch ?? "---"}
                            </span>
                            <span className="text-zinc-400" aria-hidden>
                                @
                            </span>
                            <span className="text-zinc-600">
                                {shaShort ?? "-------"}
                            </span>
                        </span>
                    </a>

                    {/* Line 2: Copyright and tagline */}
                    <p className="text-content-subtle flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-xs leading-tight">
                        {/* No year: a static build would freeze it until the next deploy. */}
                        <span>
                            © <strong>hamadeh.io</strong>. All rights reserved.
                        </span>
                        <span aria-hidden>·</span>
                        <span className="font-baloo font-bold">
                            Made with
                            <span className="mx-0.5" aria-hidden>
                                ❤️
                            </span>
                            in ATL
                        </span>
                    </p>
                </div>
            </div>
        </footer>
    );
}
