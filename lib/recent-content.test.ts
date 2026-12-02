import { describe, expect, test } from "bun:test";
import { selectMostRecent } from "./recent-content";

interface StubItem {
    title: string;
    publishedAt?: string;
}

describe("selectMostRecent", () => {
    test("returns the N newest items ordered by publishedAt descending", () => {
        const items: StubItem[] = [
            { title: "Oldest", publishedAt: "2026-01-10" },
            { title: "Newest", publishedAt: "2026-12-02" },
            { title: "Middle", publishedAt: "2026-08-15" },
            { title: "Second Newest", publishedAt: "2026-11-27" },
        ];

        const expected = ["Newest", "Second Newest", "Middle"];
        const result = selectMostRecent(items, 3).map((item) => item.title);
        expect(result).toEqual(expected);
    });

    test("breaks same-day ties alphabetically by title", () => {
        const items: StubItem[] = [
            { title: "Zebra Post", publishedAt: "2026-12-02" },
            { title: "Alpha Post", publishedAt: "2026-12-02" },
            { title: "Middle Post", publishedAt: "2026-12-02" },
        ];

        const expected = ["Alpha Post", "Middle Post", "Zebra Post"];
        const result = selectMostRecent(items, 3).map((item) => item.title);
        expect(result).toEqual(expected);
    });

    test("sorts undated items after dated items without mutating input", () => {
        const items: StubItem[] = [
            { title: "Undated A" },
            { title: "Dated", publishedAt: "2026-05-01" },
            { title: "Undated B" },
        ];
        const snapshot = [...items];

        const expected = ["Dated", "Undated A"];
        const result = selectMostRecent(items, 2).map((item) => item.title);
        expect(result).toEqual(expected);
        expect(items).toEqual(snapshot);
    });

    test("returns empty array when count is 0 or negative", () => {
        const items: StubItem[] = [
            { title: "Post", publishedAt: "2026-12-02" },
        ];

        const expected: StubItem[] = [];
        const result = selectMostRecent(items, 0);
        expect(result).toEqual(expected);
    });
});
