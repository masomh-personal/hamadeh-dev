import { createFileRoute } from "@tanstack/react-router";
import { ProjectCaseStudy } from "@/components/projects/ProjectCaseStudy";
import { ActionChip } from "@/components/ui";
import { STELLAR_DS } from "@/lib/projects";
import { buildPageHead } from "@/lib/site";

const title = "Why I built stellar-ds";
const description =
    "Array, Map and Set cover most of what I need in TypeScript. What do I reach for when they don’t?";

export const Route = createFileRoute("/projects/stellar-ds_/case-study")({
    head: () =>
        buildPageHead({
            title,
            description,
            path: "/projects/stellar-ds/case-study",
        }),
    component: StellarDsCaseStudy,
});

function StellarDsCaseStudy(): React.ReactElement {
    return (
        <ProjectCaseStudy
            title={title}
            description={description}
            logo={STELLAR_DS.logo}
            actions={
                <>
                    <ActionChip href="/projects/stellar-ds" accent="primary">
                        See examples
                    </ActionChip>
                    <ActionChip
                        href="https://stellar-ds.hamadeh.dev"
                        accent="neutral"
                        external
                    >
                        Read the docs
                    </ActionChip>
                </>
            }
        >
            <p>
                Say you’re caching user profiles. A <code>Map</code> works just
                fine. Then you put a limit on the cache. When it’s full and
                another profile comes in, which one do you kick out?
            </p>
            <p>
                You can track that yourself. Now you’re writing and testing an
                eviction policy in the middle of a feature that was supposed to
                be about user profiles.
            </p>
            <p>
                Coming from an object-oriented programming background, I missed
                having something like Java’s Collections Framework in
                TypeScript. I wanted to pick a structure for the job, know what
                its operations cost and get back to building the feature.
            </p>
            <h2>Same API, different answer</h2>
            <p>
                Take a cache with room for three profiles. You’ve looked up Ada
                several times. Now you open three other profiles once each and
                go back to Ada.
            </p>
            <p>
                With a least recently used cache (LRU), you’ll have to load Ada
                again. All three profiles are newer. With a least frequently
                used cache (LFU), Ada’s still there. That’s great for this
                workload. If everyone stopped looking up Ada yesterday, those
                old hits could keep her profile around longer than you’d like.
            </p>
            <p>
                I wanted switching between the two to be easy. Both have the
                same <code>get</code> and <code>set</code> calls. The
                interesting part was keeping eviction constant time for both.
            </p>
            <p>
                LRU keeps entries in recency order in a linked list. For LFU, I
                could’ve stored a counter on each entry and scanned the cache
                for the lowest count. That makes eviction O(n) right when the
                cache is full. Instead, I group entries by frequency and move
                them between buckets on access. I pay for extra bookkeeping on
                reads so eviction stays O(1).
            </p>
            <h2>What belongs in the package?</h2>
            <p>
                My computer science background makes it easy to get excited
                about an interesting data structure. It’s a lot harder to answer
                “When would I actually use this at work?” I left some of the
                more specialized structures out when I couldn’t give a good
                answer.
            </p>
            <p>
                Even when a structure makes the cut, you shouldn’t have to ship
                it. I chose pure ESM, zero runtime dependencies and a separate
                import path for each structure. That means more entry points for
                me to test and document.
            </p>
            <p>
                This site’s command palette is a good example. When you type, it
                looks up prefixes in a radix tree. The search code imports{" "}
                <code>stellar-ds/radix-tree</code>. It doesn’t need either cache
                we just talked about.
            </p>
            <h2>What I look for now</h2>
            <p>
                I still start with a <code>Map</code> for a lookup. What catches
                my attention is the code growing around it. Am I keeping a
                second list in sync? Scanning every entry to decide which one to
                remove? That’s usually where I’ll stop and ask whether I’m
                halfway through writing a data structure I could’ve imported.
            </p>
        </ProjectCaseStudy>
    );
}
