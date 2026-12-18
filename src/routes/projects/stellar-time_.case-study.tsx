import { createFileRoute } from "@tanstack/react-router";
import { ProjectCaseStudy } from "@/components/projects/ProjectCaseStudy";
import { ActionChip } from "@/components/ui";
import { buildPageHead } from "@/lib/site";

const title = "Why I built stellar-time";
const description =
    "You scheduled a pickup for 1:30 a.m. in New York. Which 1:30 did you mean?";

export const Route = createFileRoute("/projects/stellar-time_/case-study")({
    head: () =>
        buildPageHead({
            title,
            description,
            path: "/projects/stellar-time/case-study",
        }),
    component: StellarTimeCaseStudy,
});

function StellarTimeCaseStudy(): React.ReactElement {
    return (
        <ProjectCaseStudy
            title={title}
            description={description}
            actions={
                <>
                    <ActionChip href="/projects/stellar-time" accent="primary">
                        Try the DST demo
                    </ActionChip>
                    <ActionChip
                        href="https://stellar-time.hamadeh.dev"
                        accent="neutral"
                        external
                    >
                        Read the docs
                    </ActionChip>
                </>
            }
        >
            <p>
                On November 1, 2026, the clock in New York hits 1:59 a.m. and
                rolls back to 1:00. If your driver shows up at the first 1:30
                and you show up at the second, you’re both on time. You’re also
                an hour apart.
            </p>
            <p>
                “Just store everything in UTC” is good advice once you know when
                the pickup is. We haven’t figured that part out yet.
            </p>
            <h2>What’s left for a date library to do?</h2>
            <p>
                One thing I like about <code>Temporal</code> is that I can
                describe exactly what I know. I have a date and time from the
                booking form, so I have a <code>PlainDateTime</code>. I also
                know the pickup is in New York. I don’t have an exact instant
                yet.
            </p>
            <p>
                Temporal already knows how to resolve that combination. I can
                ask for the earlier time, the later one or an error. What I
                wanted to ask first was, “Do I even need to bother the person
                booking this ride?”
            </p>
            <p>
                That’s why I wrote <code>classifyWallTime</code>. Most days it
                returns <code>unique</code> and the booking can go through. For
                our pickup it returns <code>ambiguous</code> with both options.
                Now the form can ask whether you mean before or after the clocks
                change.
            </p>
            <h2>What if neither option works?</h2>
            <p>
                Try booking 2:30 a.m. on March 8, 2026, in the same city. The
                clock jumps from 1:59 to 3:00. This time the result is{" "}
                <code>skipped</code>. Moving the pickup to 3:30 might sound
                reasonable until you find out what time the flight leaves.
            </p>
            <p>
                I’d ask the rider to pick another time. For a nightly report,
                I’d probably let it run an hour late. I can’t make that call for
                both of those applications from inside a date library.
            </p>
            <h2>Why I stopped short of a wrapper</h2>
            <p>
                I could’ve wrapped all of this in a date class with a handy set
                of methods. Then you’d have to convert your dates to my type to
                use one function and convert them back when you’re done. I’ve
                never liked that part.
            </p>
            <p>
                The two choices you get back for that November pickup are
                ordinary <code>Temporal.ZonedDateTime</code> values. Once the
                rider picks one, you can call <code>toInstant()</code> on it.
                There’s your UTC timestamp.
            </p>
            <p>
                The catch is that your runtime needs Temporal. I left the
                polyfill out of stellar-time so apps that already have native
                support don’t have to ship it. That puts the compatibility check
                on the app. The playground on this site does exactly that and
                loads the polyfill only if your browser needs it.
            </p>
        </ProjectCaseStudy>
    );
}
