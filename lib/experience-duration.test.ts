import { describe, expect, test } from "bun:test";
import {
    formatDuration,
    formatMonthYear,
    formatTenureRange,
} from "./experience-duration";

describe("experience-duration", () => {
    test("formats full month names without abbreviations", () => {
        expect(formatMonthYear({ year: 2026, month: 3 })).toBe("March 2026");
        expect(formatMonthYear({ year: 2026, month: 12 })).toBe(
            "December 2026"
        );
    });

    test("formats durations across sub-month, months, exact years, and mixed spans", () => {
        expect(
            formatDuration({ year: 2026, month: 5 }, { year: 2026, month: 5 })
        ).toBe("< 1 month");
        expect(
            formatDuration({ year: 2026, month: 5 }, { year: 2026, month: 6 })
        ).toBe("1 month");
        expect(
            formatDuration({ year: 2026, month: 3 }, { year: 2026, month: 12 })
        ).toBe("9 months");
        expect(
            formatDuration({ year: 2018, month: 10 }, { year: 2020, month: 10 })
        ).toBe("2 years");
        expect(
            formatDuration({ year: 2020, month: 10 }, { year: 2022, month: 2 })
        ).toBe("1 year, 4 months");
        expect(
            formatDuration({ year: 2022, month: 2 }, { year: 2025, month: 5 })
        ).toBe("3 years, 3 months");
    });

    test("formats complete tenure ranges for present and historical roles", () => {
        const now = { year: 2026, month: 12 };

        expect(
            formatTenureRange({ year: 2026, month: 3 }, "present", now)
        ).toBe("March 2026 – Present (9 months)");

        expect(
            formatTenureRange(
                { year: 2025, month: 5 },
                { year: 2026, month: 2 },
                now
            )
        ).toBe("May 2025 – February 2026 (9 months)");
    });
});
