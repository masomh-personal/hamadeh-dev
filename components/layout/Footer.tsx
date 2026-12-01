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
        <footer className="w-full border-t border-(--border) bg-[#24252a]">
            <div className="mx-auto max-w-6xl px-6 py-4">
                <div className="flex flex-col items-center gap-1.5">
                    {/* Split GitHub repository & build badge */}
                    <a
                        href={branchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={title || "View GitHub repository"}
                        className="group inline-flex max-w-full items-stretch overflow-hidden rounded-lg border border-primary/40 bg-[#26282e] text-[0.75rem] shadow-[0_0_0_1px_rgba(142,202,230,0.12),0_0_18px_-4px_rgba(142,202,230,0.28),0_2px_6px_rgba(0,0,0,0.35)] transition-[border-color,box-shadow,transform] duration-200 ease-out hover:-translate-y-px hover:border-primary/75 hover:shadow-[0_0_0_1px_rgba(142,202,230,0.24),0_0_24px_-2px_rgba(142,202,230,0.44),0_6px_16px_rgba(0,0,0,0.45)] active:translate-y-0 motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:ring-offset-2 focus-visible:ring-offset-(--background)"
                    >
                        <span className="sr-only">
                            View GitHub repository —{" "}
                        </span>
                        <span className="inline-flex items-center gap-1.5 border-r border-white/12 bg-[#16171c] px-2.5 py-1.5 font-heading font-bold tracking-tight text-white transition-colors group-hover:bg-[#1c1e24]">
                            <SiGithub
                                className="size-3.5 shrink-0 text-white"
                                aria-hidden
                            />
                            <span>GitHub</span>
                        </span>
                        <span className="inline-flex flex-wrap items-center gap-1.5 bg-[#26282e] px-3 py-1.5 font-mono text-[0.7rem] font-medium text-[#e4e4e7]">
                            <span className="font-semibold text-secondary">
                                v{version}
                            </span>
                            <span className="text-[#8a8d98]" aria-hidden>
                                /
                            </span>
                            <span className="font-medium text-[#f4f4f5]">
                                {gitBranch ?? "---"}
                            </span>
                            <span className="text-[#8a8d98]" aria-hidden>
                                @
                            </span>
                            <span className="font-semibold text-tertiary">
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
