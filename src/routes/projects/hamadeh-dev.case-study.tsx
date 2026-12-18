import { createFileRoute } from "@tanstack/react-router";
import { ProjectCaseStudy } from "@/components/projects/ProjectCaseStudy";
import { ActionChip } from "@/components/ui";
import { buildPageHead } from "@/lib/site";

const title = "How I built hamadeh.dev";
const description =
    "I love writing code. Deciding what’s worth building is usually the harder part.";

export const Route = createFileRoute("/projects/hamadeh-dev/case-study")({
    head: () =>
        buildPageHead({
            title,
            description,
            path: "/projects/hamadeh-dev/case-study",
        }),
    component: HamadehDevCaseStudy,
});

function HamadehDevCaseStudy(): React.ReactElement {
    return (
        <ProjectCaseStudy
            title={title}
            description={description}
            actions={
                <>
                    <ActionChip href="/components" accent="primary">
                        Explore the components
                    </ActionChip>
                    <ActionChip
                        href="https://github.com/masomh-personal/hamadeh-dev"
                        accent="neutral"
                        external
                    >
                        View source
                    </ActionChip>
                </>
            }
        >
            <p>
                If all I wanted was a place to publish articles, I could’ve
                picked a blogging platform and had my first post up before I
                finished choosing fonts for this site.
            </p>
            <p>
                I wanted somewhere to practice. I wanted to play with the
                design, learn TanStack Start and see how well I could work with
                AI on changes that cut across a real codebase.
            </p>
            <p>
                I also love the business side of engineering. Whether I’m
                leading a team or working on my own site, the question is the
                same. What does this let someone do that they can’t do today?
            </p>
            <h2>Why TanStack Start?</h2>
            <p>
                I use Astro on other projects. It would’ve been a good fit here,
                too. Next.js felt like more than I needed for an engineering
                notebook. I picked TanStack Start because I wanted to learn it,
                and I had a specific constraint to test it against. Could I use
                its routing and still deploy the whole site as static files?
            </p>
            <p>
                Take the code examples in my posts. If a thousand people open
                the same article, they’re all going to see the same syntax
                highlighting. Why ask a thousand browsers to do that work?
            </p>
            <p>
                I write Markdown. During the build, Shiki highlights the code
                and TanStack Start prerenders the pages. Your browser gets HTML
                with the code already highlighted. The tradeoff is that even
                fixing a typo means another build. I can live with that for a
                site where I’m the only author.
            </p>
            <h2>Does search need a backend?</h2>
            <p>
                Say you remember reading something here about Temporal. Was it a
                blog post? A project? You shouldn’t have to remember how I
                organized the site to find it.
            </p>
            <p>
                Open search in the header and type <code>temporal</code>. The
                first time you open it, the command palette fetches a small JSON
                file generated during the build. It uses a radix tree from{" "}
                <code>stellar-ds</code> to look up prefixes in your browser. You
                can keep typing without sending a request for every keystroke.
            </p>
            <p>
                Now press Escape. If you opened search with the button, focus
                should land right back on it. That’s easy to miss when you’re
                testing with a mouse. I have a Playwright test for it because
                losing your place every time you close search gets old fast.
            </p>
            <h2>When I’d change my mind</h2>
            <p>
                Local search works because the index is small enough to
                download. If opening search on a phone starts taking longer than
                finding the article, I’d measure the download and the time it
                takes to build the index before deciding whether to move search
                to a server.
            </p>
            <p>
                That’s what keeping it simple means to me. I’m happy to spend a
                weekend learning a framework for the fun of it. If I’m going to
                spend the next few years maintaining a search service, I’d like
                to know whose problem it solves.
            </p>
        </ProjectCaseStudy>
    );
}
