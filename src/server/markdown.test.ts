import { describe, expect, test } from "bun:test";
import { renderMarkdownToHtml } from "./markdown";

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

    test("wraps Shiki fenced code blocks with language header, focusable code region, accessible contrast, and copy button", async () => {
        const html = await renderMarkdownToHtml(
            "```ts\n// note\nconst answer: number = 42;\n```"
        );

        expect(html).toContain("data-code-block");
        expect(html).toContain(">typescript<");
        expect(html).toContain("data-copy-code");
        expect(html).toContain('<code tabindex="0"');
        expect(html).not.toMatch(/<pre[^>]*style="/);
        expect(html.toLowerCase()).not.toContain("#758575dd");
        expect(html.toLowerCase()).not.toContain("#666666");
    });
});
