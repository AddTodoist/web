import fs from "fs";
import { join } from "path";
import matter from "gray-matter";
import type Post from "@/types/post";

const postsDirectory = join(process.cwd(), "src", "content");

export type PostField = keyof Post | "slug";

export function getPostSlugs(): string[] {
  return fs
    .readdirSync(postsDirectory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => entry.name);
}

export function getPostBySlug(
  slug: string,
  fields: PostField[] = []
): Partial<Post> {
  const realSlug = slug.replace(/\.md$/, "");
  const fullPath = join(postsDirectory, `${realSlug}.md`);

  if (!fs.existsSync(fullPath)) {
    return {};
  }

  const fileContents = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(fileContents);

  const items: Partial<Post> = {};

  // Ensure only the minimal needed data is exposed
  fields.forEach((field) => {
    if (field === "slug") {
      items.slug = realSlug;
    }
    if (field === "content") {
      Object.assign(items, { [field]: content });
    }

    if (typeof data[field] !== "undefined") {
      Object.assign(items, { [field]: data[field] });
    }
  });

  return items;
}

export function getAllPosts(fields: PostField[] = []): Partial<Post>[] {
  return getPostSlugs()
    .map((slug) => getPostBySlug(slug, fields))
    // sort posts by date in descending order
    .sort((post1, post2) => {
      if (!post1.date || !post2.date) return 0;
      return post1.date > post2.date ? -1 : 1;
    });
}
