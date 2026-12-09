/**
 * Markdown content processing utilities.
 * Reads, parses, and validates content files with frontmatter.
 */

import { readdir, readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import matter from "@11ty/gray-matter";
import { getReadingTimeMinutes } from "./reading-time";
import { compareByRecency } from "./recent-content";
import {
    type BlogFrontmatter,
    type ProblemFrontmatter,
    validateBlogFrontmatter,
    validateProblemFrontmatter,
} from "./schemas";

export interface ProblemPost extends ProblemFrontmatter {
    content: string;
    readingTimeMinutes: number;
    filePath: string;
}

export interface BlogPost extends BlogFrontmatter {
    content: string;
    readingTimeMinutes: number;
    filePath: string;
}

async function readContentCollection<
    TFrontmatter extends { title: string; slug: string },
>(
    subdir: "blog" | "problems",
    validate: (data: unknown) => TFrontmatter,
    contentType: "blog" | "problem"
): Promise<
    Array<
        TFrontmatter & {
            content: string;
            readingTimeMinutes: number;
            filePath: string;
        }
    >
> {
    const contentDir = join(process.cwd(), "content", subdir);

    try {
        const files = await findContentFiles(contentDir, [".md"]);
        const posts = await Promise.all(
            files.map(async (filePath) => {
                const fileContents = await readFile(filePath, "utf-8");
                const { data, content } = matter(fileContents);
                const frontmatter = validate(data);

                return {
                    ...frontmatter,
                    content,
                    readingTimeMinutes: getReadingTimeMinutes(content),
                    filePath,
                };
            })
        );

        assertUniqueSlugs(posts, contentType);
        return posts.sort((a, b) => a.title.localeCompare(b.title));
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") {
            return [];
        }
        throw error;
    }
}

/**
 * Returns all parsed problem posts, sorted alphabetically by title.
 */
export async function getAllProblems(): Promise<ProblemPost[]> {
    return readContentCollection(
        "problems",
        validateProblemFrontmatter,
        "problem"
    );
}

export async function getProblemBySlug(slug: string): Promise<ProblemPost> {
    const posts = await getAllProblems();
    const post = posts.find((entry) => entry.slug === slug);

    if (!post) {
        throw new Error(`Problem post with slug "${slug}" not found`);
    }

    return post;
}

/**
 * Returns all parsed blog posts, sorted newest-first by `publishedAt`
 * (with alphabetical tie-breaking on same-day or undated posts).
 */
export async function getAllBlogPosts(): Promise<BlogPost[]> {
    const posts = await readContentCollection(
        "blog",
        validateBlogFrontmatter,
        "blog"
    );
    return posts.sort(compareByRecency);
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost> {
    const posts = await getAllBlogPosts();
    const post = posts.find((entry) => entry.slug === slug);

    if (!post) {
        throw new Error(`Blog post with slug "${slug}" not found`);
    }

    return post;
}

async function findContentFiles(
    dir: string,
    extensions: string[]
): Promise<string[]> {
    const files: string[] = [];
    const entries = await readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
        const fullPath = join(dir, entry.name);

        if (entry.isDirectory()) {
            const subFiles = await findContentFiles(fullPath, extensions);
            files.push(...subFiles);
        } else if (entry.isFile() && extensions.includes(extname(entry.name))) {
            files.push(fullPath);
        }
    }

    return files;
}

function assertUniqueSlugs(
    posts: Array<{ slug: string; filePath: string }>,
    contentType: "blog" | "problem"
): void {
    const fileBySlug = new Map<string, string>();

    for (const post of posts) {
        const existingFile = fileBySlug.get(post.slug);

        if (existingFile) {
            throw new Error(
                `Duplicate ${contentType} slug "${post.slug}" in ${existingFile} and ${post.filePath}`
            );
        }

        fileBySlug.set(post.slug, post.filePath);
    }
}
