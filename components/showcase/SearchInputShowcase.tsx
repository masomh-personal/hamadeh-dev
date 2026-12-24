import { useState } from "react";
import { SearchInput } from "@/components/ui";
import {
    buildSuggestionIndex,
    getPrefixSuggestions,
} from "@/lib/search-suggestions";
import { ShowcaseHeader, ShowcaseStage } from "./ShowcaseStage";

const DEMO_INDEX = buildSuggestionIndex(
    [
        {
            slug: "parse-dont-validate-illegal-states",
            title: "Parse, Don't Validate: Make Illegal States Unrepresentable",
            readingTimeMinutes: 6,
            tags: ["typescript"],
        },
    ],
    {
        itemHref: (slug) => `/blog/${slug}`,
        tagHref: (tag) => `/blog?tag=${tag}`,
        tagLabel: () => "TypeScript",
    }
);

export function SearchInputShowcase(): React.ReactElement {
    const [suggestQuery, setSuggestQuery] = useState("");
    const [chosen, setChosen] = useState<string | null>(null);
    const [query, setQuery] = useState("");
    const [lastSubmitted, setLastSubmitted] = useState<string | null>(null);

    return (
        <section>
            <ShowcaseHeader
                title="Search Input"
                badge="Keyboard Shortcuts"
                description="Search field with keyboard shortcuts (Enter to submit, Escape to close then clear), an optional suggestion combobox and inline searching indicators."
            />

            <div className="space-y-6">
                <ShowcaseStage title="Interactive & States">
                    <div className="grid max-w-md gap-6">
                        <div className="space-y-2">
                            <p className="text-content-muted font-mono text-xs uppercase tracking-widest">
                                Interactive
                            </p>
                            <SearchInput
                                label="Interactive search demo"
                                placeholder="Search all posts..."
                                value={query}
                                onValueChange={setQuery}
                                onSubmitImmediate={(val) =>
                                    setLastSubmitted(val)
                                }
                                onClear={() => {
                                    setQuery("");
                                    setLastSubmitted(null);
                                }}
                            />
                            {lastSubmitted ? (
                                <p className="text-content-muted text-xs">
                                    Submitted:{" "}
                                    <span className="font-mono text-heading">
                                        {lastSubmitted}
                                    </span>
                                </p>
                            ) : null}
                        </div>

                        <div className="space-y-2">
                            <p className="text-content-muted font-mono text-xs uppercase tracking-widest">
                                Suggestions
                            </p>
                            <SearchInput
                                label="Suggestions search demo"
                                placeholder="Try typescript..."
                                searchScope="posts"
                                value={suggestQuery}
                                onValueChange={setSuggestQuery}
                                onSubmitImmediate={setChosen}
                                onClear={() => {
                                    setSuggestQuery("");
                                    setChosen(null);
                                }}
                                suggestions={getPrefixSuggestions(
                                    DEMO_INDEX,
                                    suggestQuery
                                )}
                                onSelectSuggestion={({ label }) =>
                                    setChosen(label)
                                }
                            />
                            {chosen ? (
                                <p className="text-content-muted text-xs">
                                    Chosen:{" "}
                                    <span className="font-mono text-heading">
                                        {chosen}
                                    </span>
                                </p>
                            ) : null}
                        </div>

                        <div className="hairline-divider" />

                        <div className="space-y-2">
                            <p className="text-content-muted font-mono text-xs uppercase tracking-widest">
                                Searching · Equalizer (Default)
                            </p>
                            <SearchInput
                                label="Searching equalizer demo"
                                placeholder="Search all posts..."
                                value="circuit breaker"
                                isSearching
                                loadingIndicator="equalizer"
                            />
                        </div>

                        <div className="space-y-2">
                            <p className="text-content-muted font-mono text-xs uppercase tracking-widest">
                                Searching · Terminal
                            </p>
                            <SearchInput
                                label="Searching terminal demo"
                                placeholder="Search all posts..."
                                value="circuit breaker"
                                isSearching
                                loadingIndicator="terminal"
                            />
                        </div>

                        <div className="space-y-2">
                            <p className="text-content-muted font-mono text-xs uppercase tracking-widest">
                                Disabled
                            </p>
                            <SearchInput
                                label="Disabled search demo"
                                placeholder="Search all posts..."
                                value=""
                                disabled
                            />
                        </div>
                    </div>
                </ShowcaseStage>
            </div>
        </section>
    );
}
