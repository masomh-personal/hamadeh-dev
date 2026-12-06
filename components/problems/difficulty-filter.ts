import type { Difficulty } from "@/lib/problem-listing";

interface DifficultyPresentation {
    label: string;
    color: string;
    bgColor: string;
    lightColor: string;
    lightBgColor: string;
}

const DIFFICULTY_BACKGROUND_ALPHA = "24";
const DIFFICULTY_LIGHT_BACKGROUND_ALPHA = "18";

// Foreground colors match the `leetcode-*` Badge variants so a card's badge
// and the filter pill that selects it read as the same thing.
const DIFFICULTY_COLORS: Record<
    Difficulty,
    { color: string; lightColor: string }
> = {
    easy: { color: "#95D5B2", lightColor: "#286E52" },
    medium: { color: "#ECC98E", lightColor: "#824C0F" },
    hard: { color: "#F29CA3", lightColor: "#9E3540" },
};

export function getDifficultyPresentation(
    difficulty: Difficulty
): DifficultyPresentation {
    const { color, lightColor } = DIFFICULTY_COLORS[difficulty];

    return {
        label: difficulty.charAt(0).toUpperCase() + difficulty.slice(1),
        color,
        bgColor: `${color}${DIFFICULTY_BACKGROUND_ALPHA}`,
        lightColor,
        lightBgColor: `${lightColor}${DIFFICULTY_LIGHT_BACKGROUND_ALPHA}`,
    };
}
