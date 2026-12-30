/**
 * Build/server-side Markdown-to-HTML compiler powered by unified and Shiki.
 *
 * Runs strictly on the server during prerendering so zero Markdown parsing or
 * syntax highlighting JavaScript is ever shipped to the client bundle.
 */

import rehypeShiki from "@shikijs/rehype";
import type { Element, ElementContent, Root, Text } from "hast";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { visit } from "unist-util-visit";
import { createHeadingIdAllocator } from "@/lib/heading-id";

export const SUPPORTED_CODE_LANGUAGES = [
    "bash",
    "http",
    "javascript",
    "json",
    "typescript",
] as const;

const LANGUAGE_LABELS: Record<string, string> = {
    ts: "typescript",
    js: "javascript",
    sh: "shell",
    bash: "bash",
    http: "http",
    json: "json",
    javascript: "javascript",
    typescript: "typescript",
};

export const SUPPORTED_FENCE_LANGUAGES = new Set<string>([
    ...SUPPORTED_CODE_LANGUAGES,
    ...Object.keys(LANGUAGE_LABELS),
    "text",
    "",
]);

/**
 * Ensures every token in Shiki's `vitesse-dark` and `vitesse-light` themes
 * meets >= 4.5:1 WCAG AA contrast against our dark (`#15161a`) and light
 * (`#f4f6fa`) code surfaces.
 */
const SHIKI_CONTRAST_OVERRIDES: Record<string, string> = {
    // vitesse-dark overrides
    "#666666": "#9094a0",
    "#758575dd": "#8ca38c",
    "#b8a96577": "#b8a965",
    "#c98a7d77": "#c98a7d",
    // vitesse-light overrides
    "#a0ada0": "#556455",
    "#999999": "#5b6170",
    "#b5695977": "#9c4a3a",
    "#a65e2b77": "#85481a",
    "#2e8f82": "#1d6f64",
    "#59873a": "#426d27",
    "#998418": "#78650a",
    "#b07d48": "#875923",
    "#b56959": "#964637",
};

const HEADING_TAGS = new Set(["h2", "h3", "h4"]);

const SAFE_URL_PROTOCOLS = [
    ["href", new Set(["http:", "https:", "mailto:"])],
    ["src", new Set(["http:", "https:"])],
] as const;

// Lets relative URLs be checked; it never appears in the output.
const URL_CHECK_BASE = "https://relative.invalid";

const CALLOUT_ALERTS = {
    NOTE: { label: "Note", accent: "primary" },
    TIP: { label: "Tip", accent: "secondary" },
    IMPORTANT: { label: "Important", accent: "violet" },
    WARNING: { label: "Warning", accent: "tertiary" },
    CAUTION: { label: "Caution", accent: "danger" },
} as const;

type CalloutAlertKey = keyof typeof CALLOUT_ALERTS;

export interface TocHeading {
    id: string;
    text: string;
}

function extractHastText(children: ElementContent[]): string {
    let result = "";
    for (const child of children) {
        if (child.type === "text") {
            result += (child as Text).value;
        } else if (child.type === "element") {
            result += extractHastText(child.children);
        }
    }
    return result;
}

function getLanguageLabel(language: string): string {
    return Object.hasOwn(LANGUAGE_LABELS, language)
        ? (LANGUAGE_LABELS[language] ?? language)
        : language;
}

function joinClassNames(className: unknown): string {
    if (Array.isArray(className)) {
        return className.join(" ");
    }
    return typeof className === "string" ? className : "";
}

function extractCodeLanguage(preNode: Element): string | undefined {
    const dataLang =
        preNode.properties?.["data-language"] ??
        preNode.properties?.dataLanguage;
    if (typeof dataLang === "string" && dataLang && dataLang !== "text") {
        return dataLang;
    }

    const codeChild = preNode.children.find(
        (child): child is Element =>
            child.type === "element" && child.tagName === "code"
    );
    const classes = joinClassNames(codeChild?.properties?.className);
    const match = /\blanguage-(\w+)\b/.exec(classes);
    return match?.[1] && match[1] !== "text" ? match[1] : undefined;
}

function isSafeUrl(url: string, protocols: ReadonlySet<string>): boolean {
    try {
        return protocols.has(new URL(url, URL_CHECK_BASE).protocol);
    } catch {
        return false;
    }
}

function rehypeSafeUrls() {
    return (tree: Root): void => {
        visit(tree, "element", (node: Element) => {
            for (const [property, protocols] of SAFE_URL_PROTOCOLS) {
                const url = node.properties[property];
                if (typeof url === "string" && !isSafeUrl(url, protocols)) {
                    delete node.properties[property];
                }
            }
        });
    };
}

function toClassList(className: unknown): string[] {
    if (Array.isArray(className)) {
        return className.map(String);
    }
    return typeof className === "string" ? className.split(/\s+/) : [];
}

function rehypeHeadingAnchors() {
    return (tree: Root, file: { data: Record<string, unknown> }): void => {
        const allocateId = createHeadingIdAllocator();
        const headings: TocHeading[] = [];

        visit(tree, "element", (node: Element) => {
            if (!HEADING_TAGS.has(node.tagName)) {
                return;
            }

            const headingText = extractHastText(node.children).trim();
            const id = allocateId(headingText);
            if (!id) {
                return;
            }

            if (node.tagName === "h2") {
                headings.push({ id, text: headingText });
            }

            const classes = toClassList(node.properties?.className);

            node.properties = {
                ...node.properties,
                id,
                className: ["group", "scroll-mt-24", ...classes],
            };

            node.children.push({
                type: "element",
                tagName: "a",
                properties: {
                    href: `#${id}`,
                    ariaLabel: `Link to section ${headingText}`,
                    className: [
                        "ml-2",
                        "rounded-sm",
                        "text-primary/0",
                        "no-underline",
                        "transition-colors",
                        "group-hover:text-primary/80",
                        "hover:text-primary",
                        "focus-visible:text-primary",
                        "focus-visible:outline-hidden",
                        "focus-visible:ring-2",
                        "focus-visible:ring-primary/60",
                        "focus-visible:ring-offset-2",
                        "focus-visible:ring-offset-surface",
                    ],
                },
                children: [{ type: "text", value: "#" }],
            });
        });

        file.data.headings = headings;
    };
}

function createClipboardSvg(): Element {
    return {
        type: "element",
        tagName: "svg",
        properties: {
            "data-copy-icon": "",
            viewBox: "0 0 20 20",
            fill: "currentColor",
            ariaHidden: "true",
            className: ["h-3.5", "w-3.5"],
        },
        children: [
            {
                type: "element",
                tagName: "path",
                properties: {
                    d: "M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z",
                },
                children: [],
            },
            {
                type: "element",
                tagName: "path",
                properties: {
                    d: "M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z",
                },
                children: [],
            },
        ],
    };
}

function createCheckSvg(): Element {
    return {
        type: "element",
        tagName: "svg",
        properties: {
            "data-copied-icon": "",
            viewBox: "0 0 20 20",
            fill: "currentColor",
            ariaHidden: "true",
            className: ["hidden", "h-3.5", "w-3.5", "text-secondary"],
        },
        children: [
            {
                type: "element",
                tagName: "path",
                properties: {
                    fillRule: "evenodd",
                    clipRule: "evenodd",
                    d: "M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z",
                },
                children: [],
            },
        ],
    };
}

function rehypeCodeBlocks() {
    return (tree: Root): void => {
        visit(tree, "element", (node: Element, index, parent) => {
            if (
                node.tagName !== "pre" ||
                index === undefined ||
                !parent ||
                ("properties" in parent &&
                    parent.properties &&
                    "dataCodeWell" in parent.properties)
            ) {
                return;
            }

            const language = extractCodeLanguage(node);
            const label = language ? getLanguageLabel(language) : "code";

            const codeChild = node.children.find(
                (child): child is Element =>
                    child.type === "element" && child.tagName === "code"
            );
            if (codeChild) {
                codeChild.properties = {
                    ...codeChild.properties,
                    tabIndex: 0,
                };
            }

            const buttonChildren: ElementContent[] = [
                createClipboardSvg(),
                createCheckSvg(),
                {
                    type: "element",
                    tagName: "span",
                    properties: {
                        "data-copy-label": "",
                        className: [
                            "font-mono",
                            "text-[0.7rem]",
                            "font-semibold",
                            "tracking-wide",
                            "select-none",
                        ],
                    },
                    children: [{ type: "text", value: "Copy" }],
                },
            ];

            // Double-bezel frame: outer surface bezel + left-aligned header + inner recessed code well
            const wrapper: Element = {
                type: "element",
                tagName: "div",
                properties: {
                    className: [
                        "my-6",
                        "rounded-xl",
                        "border",
                        "border-(--border)",
                        "bg-surface",
                        "p-1.5",
                        "shadow-(--shadow-card)",
                    ],
                    "data-code-block": "",
                },
                children: [
                    {
                        type: "element",
                        tagName: "div",
                        properties: {
                            className: [
                                "flex",
                                "items-center",
                                "justify-between",
                                "gap-3",
                                "px-3",
                                "pb-1.5",
                                "pt-0.5",
                            ],
                        },
                        children: [
                            {
                                type: "element",
                                tagName: "span",
                                properties: {
                                    className: [
                                        "font-mono",
                                        "text-[0.72rem]",
                                        "font-bold",
                                        "uppercase",
                                        "tracking-[0.09em]",
                                        "text-content-muted",
                                        "select-none",
                                    ],
                                },
                                children: [{ type: "text", value: label }],
                            },
                            {
                                type: "element",
                                tagName: "div",
                                properties: {
                                    className: ["flex", "items-center"],
                                },
                                children: [
                                    {
                                        type: "element",
                                        tagName: "button",
                                        properties: {
                                            type: "button",
                                            "data-copy-code": "",
                                            ariaLabel: "Copy code",
                                            className: [
                                                "inline-flex",
                                                "min-h-7",
                                                "cursor-pointer",
                                                "items-center",
                                                "gap-1.5",
                                                "rounded-md",
                                                "border",
                                                "border-(--border)",
                                                "bg-surface-bar",
                                                "px-2.5",
                                                "py-1",
                                                "text-content-muted",
                                                "transition-[transform,color,background-color,border-color]",
                                                "duration-150",
                                                "ease-out",
                                                "hover:border-primary/50",
                                                "hover:bg-primary/10",
                                                "hover:text-primary",
                                                "active:scale-95",
                                                "motion-reduce:transform-none",
                                                "focus-visible:outline-hidden",
                                                "focus-visible:ring-2",
                                                "focus-visible:ring-primary/60",
                                                "focus-visible:ring-offset-2",
                                                "focus-visible:ring-offset-surface",
                                            ],
                                        },
                                        children: buttonChildren,
                                    },
                                    {
                                        type: "element",
                                        tagName: "output",
                                        properties: {
                                            ariaLive: "polite",
                                            "data-copy-status": "",
                                            className: ["sr-only"],
                                        },
                                        children: [],
                                    },
                                ],
                            },
                        ],
                    },
                    {
                        type: "element",
                        tagName: "div",
                        properties: {
                            "data-code-well": "",
                            className: [
                                "overflow-hidden",
                                "rounded-lg",
                                "border",
                                "border-(--border-subtle)",
                                "bg-code-bg",
                            ],
                        },
                        children: [node],
                    },
                ],
            };

            parent.children[index] = wrapper;
        });
    };
}

function isWhitespaceText(node: ElementContent): boolean {
    return node.type === "text" && node.value.trim().length === 0;
}

function isStandaloneEmphasisParagraph(node: ElementContent): node is Element {
    if (node.type !== "element" || node.tagName !== "p") {
        return false;
    }
    const meaningful = node.children.filter((c) => !isWhitespaceText(c));
    return (
        meaningful.length === 1 &&
        meaningful[0]?.type === "element" &&
        meaningful[0].tagName === "em"
    );
}

function rehypeTableFrames() {
    return (tree: Root): void => {
        visit(tree, "element", (node: Element, index, parent) => {
            if (
                node.tagName !== "table" ||
                index === undefined ||
                !parent ||
                ("properties" in parent &&
                    parent.properties &&
                    "dataTableScroll" in parent.properties)
            ) {
                return;
            }

            const frameChildren: ElementContent[] = [
                {
                    type: "element",
                    tagName: "div",
                    properties: {
                        "data-table-scroll": "",
                        className: ["prose-table-scroll"],
                    },
                    children: [node],
                },
            ];

            // Dock an immediately following standalone italic footnote inside the same rounded frame
            let nextIndex = index + 1;
            while (
                nextIndex < parent.children.length &&
                isWhitespaceText(parent.children[nextIndex] as ElementContent)
            ) {
                nextIndex++;
            }
            const nextSibling = parent.children[nextIndex] as
                | ElementContent
                | undefined;
            if (nextSibling && isStandaloneEmphasisParagraph(nextSibling)) {
                const emNode = nextSibling.children.find(
                    (c): c is Element =>
                        c.type === "element" && c.tagName === "em"
                );
                frameChildren.push({
                    type: "element",
                    tagName: "div",
                    properties: {
                        className: ["prose-table-legend"],
                    },
                    children: emNode ? emNode.children : nextSibling.children,
                });
                parent.children.splice(index + 1, nextIndex - index);
            }

            const frame: Element = {
                type: "element",
                tagName: "div",
                properties: {
                    "data-table-frame": "",
                    className: ["prose-table-frame", "not-prose"],
                },
                children: frameChildren,
            };

            parent.children[index] = frame;
        });
    };
}

function parseCalloutMarker(
    blockquote: Element
): { label: string; accent: string } | null {
    const firstParagraph = blockquote.children.find(
        (c): c is Element => c.type === "element" && c.tagName === "p"
    );
    if (!firstParagraph || firstParagraph.children.length === 0) {
        return null;
    }

    const firstChild = firstParagraph.children[0];
    if (!firstChild || firstChild.type !== "text") {
        return null;
    }

    const match = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i.exec(
        firstChild.value
    );
    if (!match?.[1]) {
        return null;
    }

    const key = match[1].toUpperCase() as CalloutAlertKey;
    const remainder = firstChild.value.slice(match[0].length);
    if (remainder.length > 0) {
        firstChild.value = remainder;
    } else {
        firstParagraph.children.shift();
        const maybeBreak = firstParagraph.children[0];
        if (maybeBreak?.type === "element" && maybeBreak.tagName === "br") {
            firstParagraph.children.shift();
        }
    }

    return CALLOUT_ALERTS[key];
}

function rehypeCallouts() {
    return (tree: Root): void => {
        visit(tree, "element", (node: Element, index, parent) => {
            if (
                node.tagName !== "blockquote" ||
                index === undefined ||
                !parent
            ) {
                return;
            }

            const alertMeta = parseCalloutMarker(node);
            const accent = alertMeta?.accent ?? "violet";
            const children: ElementContent[] = [];

            if (alertMeta) {
                children.push({
                    type: "element",
                    tagName: "p",
                    properties: {
                        className: ["prose-callout-title"],
                    },
                    children: [{ type: "text", value: alertMeta.label }],
                });
            }

            children.push({
                type: "element",
                tagName: "div",
                properties: {
                    className: ["prose-callout-body"],
                },
                children: node.children,
            });

            const aside: Element = {
                type: "element",
                tagName: "aside",
                properties: {
                    "data-callout": "",
                    "data-accent": accent,
                    className: [
                        "callout-surface",
                        "prose-callout",
                        "my-6",
                        "px-4",
                        "py-3.5",
                        "sm:px-5",
                    ],
                },
                children,
            };

            parent.children[index] = aside;
        });
    };
}

let cachedProcessor: ReturnType<typeof createProcessor> | undefined;

function createProcessor() {
    return unified()
        .use(remarkParse)
        .use(remarkGfm)
        .use(remarkRehype)
        .use(rehypeSafeUrls)
        .use(rehypeHeadingAnchors)
        .use(rehypeShiki, {
            themes: {
                dark: "vitesse-dark",
                light: "vitesse-light",
            },
            defaultColor: false,
            langs: [...SUPPORTED_CODE_LANGUAGES],
            fallbackLanguage: "text",
            transformers: [
                {
                    pre(node) {
                        if (this.options.lang) {
                            node.properties["data-language"] =
                                this.options.lang;
                        }
                        delete node.properties.style;
                    },
                    span(node) {
                        const style = node.properties?.style;
                        if (typeof style === "string") {
                            node.properties.style = style.replace(
                                /#[0-9a-fA-F]{6,8}/g,
                                (hex) =>
                                    SHIKI_CONTRAST_OVERRIDES[
                                        hex.toLowerCase()
                                    ] ?? hex
                            );
                        }
                    },
                },
            ],
        })
        .use(rehypeCodeBlocks)
        .use(rehypeTableFrames)
        .use(rehypeCallouts)
        .use(rehypeStringify);
}

function getProcessor() {
    if (!cachedProcessor) {
        cachedProcessor = createProcessor();
    }
    return cachedProcessor;
}

/**
 * Compiles Markdown into sanitized (no raw HTML or unsafe URL schemes),
 * dual-theme Shiki-highlighted HTML with heading anchors, double-bezel code frames, rounded table frames, and
 * accent-tinted callouts, and extracts top-level `h2` headings for TOC rails.
 */
export async function renderMarkdownWithHeadings(
    markdown: string
): Promise<{ html: string; headings: TocHeading[] }> {
    if (!markdown.trim()) {
        return { html: "", headings: [] };
    }

    const processor = getProcessor();
    const file = await processor.process(markdown);
    const headings = Array.isArray(file.data.headings)
        ? (file.data.headings as TocHeading[])
        : [];
    return {
        html: String(file),
        headings,
    };
}

/**
 * Compiles Markdown into sanitized, dual-theme Shiki-highlighted HTML.
 */
export async function renderMarkdownToHtml(markdown: string): Promise<string> {
    const { html } = await renderMarkdownWithHeadings(markdown);
    return html;
}
