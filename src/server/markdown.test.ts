import { describe, expect, test } from "bun:test";
import { renderMarkdownToHtml, renderMarkdownWithHeadings } from "./markdown";

describe("renderMarkdownToHtml", () => {
    test("returns empty string for empty or whitespace-only markdown", async () => {
        expect(await renderMarkdownToHtml("")).toBe("");
        expect(await renderMarkdownToHtml("   \n\t  ")).toBe("");
    });

    test("adds deduplicated heading anchor links", async () => {
        const html = await renderMarkdownToHtml(
            "## Summary\n\nText\n\n## Summary"
        );

        expect(html).toContain('id="summary"');
        expect(html).toContain('href="#summary"');
        expect(html).toContain('id="summary-1"');
        expect(html).toContain('href="#summary-1"');
    });

    test("extracts deduplicated h2 headings only for TOC sidebars", async () => {
        const { html, headings } = await renderMarkdownWithHeadings(
            "## Overview\n\n### Subdetail\n\n## Overview\n\n#### Deep note\n\n## Tradeoffs"
        );

        expect(html).toContain('id="subdetail"');
        expect(headings).toEqual([
            { id: "overview", text: "Overview" },
            { id: "overview-1", text: "Overview" },
            { id: "tradeoffs", text: "Tradeoffs" },
        ]);
    });

    test("wraps dual-theme Shiki code blocks in a double-bezel frame with accessible contrast and copy button", async () => {
        const html = await renderMarkdownToHtml(
            "```ts\n// note\nconst answer: number = 42;\n```"
        );

        expect(html).toContain("data-code-block");
        expect(html).toContain("data-code-well");
        expect(html).toContain(">typescript<");
        expect(html).toContain("data-copy-code");
        expect(html).toContain('<code tabindex="0"');
        expect(html).toContain("--shiki-dark:");
        expect(html).toContain("--shiki-light:");
        expect(html).not.toMatch(/<pre[^>]*style="/);
        expect(html.toLowerCase()).not.toContain("#758575dd");
        expect(html.toLowerCase()).not.toContain("#666666");
    });

    test("wraps markdown tables in a rounded frame and docks trailing italic legends", async () => {
        const html = await renderMarkdownToHtml(
            "| Symbol | Value |\n| --- | --- |\n| I | 1 |\n\n*Values are additive unless preceded by a smaller symbol.*"
        );

        expect(html).toContain("data-table-frame");
        expect(html).toContain("prose-table-scroll");
        expect(html).toContain("prose-table-legend");
        expect(html).toContain(
            "Values are additive unless preceded by a smaller symbol."
        );
    });

    test("renders GFM alert blockquotes and standard blockquotes as accent-tinted callouts", async () => {
        const alertHtml = await renderMarkdownToHtml(
            "> [!TIP]\n> Prefer bottom-up heapify for O(n) builds."
        );
        const quoteHtml = await renderMarkdownToHtml(
            "> A clean audit only checks known CVEs."
        );

        expect(alertHtml).toContain('data-callout=""');
        expect(alertHtml).toContain('data-accent="secondary"');
        expect(alertHtml).toContain(">Tip<");
        expect(quoteHtml).toContain('data-callout=""');
        expect(quoteHtml).toContain('data-accent="violet"');
    });
});

describe("URL scheme filtering", () => {
    describe("Basics", () => {
        test("keeps web, mail, relative and fragment links", async () => {
            const expected = [
                "https://example.com",
                "http://example.com",
                "mailto:hi@example.com",
                "/blog",
                "../about",
                "#summary",
            ];
            const result = await renderMarkdownToHtml(
                expected.map((url) => `[link](${url})`).join(" ")
            );

            for (const url of expected) {
                expect(result).toContain(`href="${url}"`);
            }
        });

        test("removes script and data URLs but keeps the text", async () => {
            const expected = '<p><a>run</a> <img alt="pixel"></p>';
            const result = await renderMarkdownToHtml(
                "[run](javascript:alert(1)) ![pixel](data:text/html,x)"
            );

            expect(result).toBe(expected);
        });
    });

    describe("Edge Cases", () => {
        test("catches disguised, autolinked and referenced schemes", async () => {
            const expected = /(?:href|src)=/;
            const result = await renderMarkdownToHtml(
                [
                    "[a](JaVaScRiPt:alert(1))",
                    "[b](&#106;avascript:alert(1))",
                    "<javascript:alert(1)>",
                    "[c][ref]",
                    "[d](vbscript:msgbox)",
                    "![e](mailto:hi@example.com)",
                    "",
                    "[ref]: javascript:alert(1)",
                ].join("\n")
            );

            expect(result).not.toMatch(expected);
        });
    });
});
