import { describe, expect, test } from "bun:test";
import {
    mergeRel,
    parseInternalHref,
    shouldOpenInNewTab,
    shouldUseNativeAnchor,
} from "./component-utils";

describe("component-utils", () => {
    test("shouldUseNativeAnchor detects hashes, protocol-relative, and scheme URLs", () => {
        expect(shouldUseNativeAnchor(undefined)).toBe(false);
        expect(shouldUseNativeAnchor("/blog")).toBe(false);
        expect(shouldUseNativeAnchor("#section")).toBe(true);
        expect(shouldUseNativeAnchor("//cdn.example.com")).toBe(true);
        expect(shouldUseNativeAnchor("https://hamadeh.dev")).toBe(true);
        expect(shouldUseNativeAnchor("mailto:test@example.com")).toBe(true);
    });

    test("shouldOpenInNewTab detects http(s) and protocol-relative URLs", () => {
        expect(shouldOpenInNewTab(undefined)).toBe(false);
        expect(shouldOpenInNewTab("/about")).toBe(false);
        expect(shouldOpenInNewTab("mailto:test@example.com")).toBe(false);
        expect(shouldOpenInNewTab("https://github.com")).toBe(true);
        expect(shouldOpenInNewTab("//example.com")).toBe(true);
    });

    test("mergeRel deduplicates tokens and enforces noopener noreferrer", () => {
        expect(mergeRel(undefined)).toBe("noopener noreferrer");
        expect(mergeRel("nofollow noopener")).toBe(
            "nofollow noopener noreferrer"
        );
    });

    test("parseInternalHref extracts pathname, numeric/string search params, and hash", () => {
        expect(parseInternalHref("/blog")).toEqual({
            to: "/blog",
            search: undefined,
            hash: undefined,
        });

        expect(parseInternalHref("/blog?tag=solid&page=2#top")).toEqual({
            to: "/blog",
            search: { tag: "solid", page: 2 },
            hash: "top",
        });
    });
});
