import matter from "gray-matter";
import { getStorage } from "./storage";

export type PostMeta = {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  cover?: string;
  tags?: string[];
};

export type Post = PostMeta & { content: string };

const POSTS_DIR = "content/posts";

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function getAllPosts(): Promise<PostMeta[]> {
  const storage = getStorage();
  const files = (await storage.list(POSTS_DIR)).filter((f) =>
    f.name.endsWith(".md")
  );
  const posts: PostMeta[] = [];
  for (const f of files) {
    const raw = await storage.read(f.path);
    if (!raw) continue;
    try {
      const { data } = matter(raw.toString("utf-8"));
      posts.push({
        slug: f.name.replace(/\.md$/, ""),
        title: String(data.title ?? f.name),
        date: String(data.date ?? "1970-01-01"),
        excerpt: String(data.excerpt ?? ""),
        cover: data.cover ? String(data.cover) : undefined,
        tags: Array.isArray(data.tags) ? data.tags.map(String) : undefined,
      });
    } catch {
      // skip malformed frontmatter
    }
  }
  posts.sort((a, b) => (a.date < b.date ? 1 : -1));
  return posts;
}

export async function getPost(slug: string): Promise<Post | null> {
  if (!SLUG_RE.test(slug)) return null;
  const storage = getStorage();
  const raw = await storage.read(`${POSTS_DIR}/${slug}.md`);
  if (!raw) return null;
  const { data, content } = matter(raw.toString("utf-8"));
  return {
    slug,
    title: String(data.title ?? slug),
    date: String(data.date ?? "1970-01-01"),
    excerpt: String(data.excerpt ?? ""),
    cover: data.cover ? String(data.cover) : undefined,
    tags: Array.isArray(data.tags) ? data.tags.map(String) : undefined,
    content,
  };
}

export async function savePost(post: Post): Promise<void> {
  if (!SLUG_RE.test(post.slug)) throw new Error("Invalid slug");
  const storage = getStorage();
  const fm = matter.stringify(post.content, {
    title: post.title,
    date: post.date,
    excerpt: post.excerpt,
    ...(post.cover ? { cover: post.cover } : {}),
    ...(post.tags?.length ? { tags: post.tags } : {}),
  });
  await storage.write(
    `${POSTS_DIR}/${post.slug}.md`,
    Buffer.from(fm, "utf-8"),
    `blog: save post "${post.title}"`
  );
}

export async function deletePost(slug: string): Promise<void> {
  if (!SLUG_RE.test(slug)) throw new Error("Invalid slug");
  const storage = getStorage();
  await storage.remove(`${POSTS_DIR}/${slug}.md`, `blog: delete post ${slug}`);
}
