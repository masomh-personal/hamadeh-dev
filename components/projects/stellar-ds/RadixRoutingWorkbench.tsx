import { useMemo, useState } from "react";
import { RadixTree } from "stellar-ds/radix-tree";
import { getStellarDsDemoById } from "@/lib/stellar-ds-catalog";
import {
    controlButtonClasses,
    primaryControlButtonClasses,
    WorkbenchFrame,
} from "./WorkbenchFrame";

const INITIAL_ROUTES: readonly [string, string][] = [
    ["/", "home-handler"],
    ["/api/v1/users", "users-v1"],
    ["/api/v2/users", "users-v2"],
    ["/api/v2/users/me", "current-user"],
    ["/blog", "blog-index"],
    ["/projects/stellar-ds", "stellar-ds-showcase"],
];

const SAMPLE_PATHS = [
    "/api/v2/users/42",
    "/api/v2/users/me/settings",
    "/api/v1/users/99",
    "/projects/stellar-ds/graph",
] as const;

export function RadixRoutingWorkbench(): React.ReactElement {
    const [routes, setRoutes] = useState<[string, string][]>(() => [
        ...INITIAL_ROUTES,
    ]);
    const [requestPath, setRequestPath] = useState("/api/v2/users/42");
    const [prefixFilter, setPrefixFilter] = useState("/api/");

    const meta = getStellarDsDemoById("prefix");

    const { match, prefixMatches } = useMemo(() => {
        const tree = RadixTree.from(routes);
        return {
            match: tree.longestPrefixOf(requestPath),
            prefixMatches: [...tree.prefixEntries(prefixFilter)],
        };
    }, [routes, requestPath, prefixFilter]);

    const addCustomRoute = (): void => {
        if (routes.some(([path]) => path === "/api/v2/billing")) {
            return;
        }
        setRoutes((prev) => [...prev, ["/api/v2/billing", "billing-v2"]]);
        setRequestPath("/api/v2/billing/invoices/7");
    };

    const handleReset = (): void => {
        setRoutes([...INITIAL_ROUTES]);
        setRequestPath("/api/v2/users/42");
        setPrefixFilter("/api/");
    };

    return (
        <WorkbenchFrame
            meta={meta}
            metrics={[
                { label: "Routes", value: routes.length },
                { label: "Prefix Hits", value: prefixMatches.length },
            ]}
        >
            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
                    {SAMPLE_PATHS.map((path) => (
                        <button
                            key={path}
                            type="button"
                            onClick={() => setRequestPath(path)}
                            className={
                                requestPath === path
                                    ? primaryControlButtonClasses
                                    : controlButtonClasses
                            }
                        >
                            {path}
                        </button>
                    ))}
                    <button
                        type="button"
                        onClick={addCustomRoute}
                        className={controlButtonClasses}
                    >
                        + Add /api/v2/billing
                    </button>
                    <button
                        type="button"
                        onClick={handleReset}
                        className={controlButtonClasses}
                    >
                        Reset
                    </button>
                </div>

                <p className="rounded-md border border-(--border) bg-surface-bar/70 px-3.5 py-2.5 text-xs leading-relaxed text-content">
                    {match
                        ? `Request "${requestPath}" matched the most specific route "${match[0]}" (${match[1]}) in O(m) time. Try adding /api/v2/billing or editing either input.`
                        : `No registered prefix matched "${requestPath}". Pick a sample path or type a URL starting with /api/ or /blog.`}
                </p>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-2 rounded-lg border border-(--border) bg-surface-bar p-4">
                        <label
                            htmlFor="radix-request-path"
                            className="block font-mono text-xs font-semibold text-content-muted"
                        >
                            longestPrefixOf(path)
                        </label>
                        <input
                            id="radix-request-path"
                            type="text"
                            value={requestPath}
                            onChange={(e) => setRequestPath(e.target.value)}
                            className="w-full rounded-md border border-(--border) bg-surface px-3 py-1.5 font-mono text-xs text-heading focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60"
                        />
                        <div className="rounded-md border border-primary/40 bg-primary/10 px-3 py-2 font-mono text-xs text-primary">
                            {match
                                ? `${match[0]} -> ${match[1]}`
                                : "No matching route"}
                        </div>
                    </div>

                    <div className="space-y-2 rounded-lg border border-(--border) bg-surface-bar p-4">
                        <label
                            htmlFor="radix-prefix-filter"
                            className="block font-mono text-xs font-semibold text-content-muted"
                        >
                            prefixEntries(prefix)
                        </label>
                        <input
                            id="radix-prefix-filter"
                            type="text"
                            value={prefixFilter}
                            onChange={(e) => setPrefixFilter(e.target.value)}
                            className="w-full rounded-md border border-(--border) bg-surface px-3 py-1.5 font-mono text-xs text-heading focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60"
                        />
                        <ul className="space-y-1">
                            {prefixMatches.map(([path, handler]) => (
                                <li
                                    key={path}
                                    className="flex items-center justify-between rounded border border-(--border) bg-surface px-2.5 py-1 font-mono text-xs"
                                >
                                    <span className="text-heading">{path}</span>
                                    <span className="text-content-muted">
                                        {handler}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </WorkbenchFrame>
    );
}
