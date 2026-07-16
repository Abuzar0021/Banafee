import fs from "fs/promises";
import path from "path";

/**
 * Content storage abstraction.
 *
 * - "fs" mode (default): reads/writes ./content on local disk. Right for
 *   local dev and self-hosted Node servers.
 * - "github" mode: reads/writes the repository through the GitHub Contents
 *   API. Right for serverless hosts (Vercel/Netlify) where the filesystem
 *   is read-only — every save becomes a commit, and content survives deploys.
 *
 * Enabled automatically when GITHUB_TOKEN + GITHUB_REPO are set
 * (override with CONTENT_STORAGE=fs|github).
 */

export type DirEntry = { name: string; path: string };

export interface Storage {
  list(dir: string): Promise<DirEntry[]>;
  read(filePath: string): Promise<Buffer | null>;
  write(filePath: string, content: Buffer, message: string): Promise<void>;
  remove(filePath: string, message: string): Promise<void>;
}

const ROOT = process.cwd();

class FsStorage implements Storage {
  private abs(p: string) {
    const full = path.resolve(ROOT, p);
    if (!full.startsWith(path.resolve(ROOT, "content"))) {
      throw new Error("Path outside content directory");
    }
    return full;
  }
  async list(dir: string): Promise<DirEntry[]> {
    try {
      const entries = await fs.readdir(this.abs(dir), { withFileTypes: true });
      return entries
        .filter((e) => e.isFile() && !e.name.startsWith("."))
        .map((e) => ({ name: e.name, path: `${dir}/${e.name}` }));
    } catch {
      return [];
    }
  }
  async read(filePath: string): Promise<Buffer | null> {
    try {
      return await fs.readFile(this.abs(filePath));
    } catch {
      return null;
    }
  }
  async write(filePath: string, content: Buffer): Promise<void> {
    const full = this.abs(filePath);
    await fs.mkdir(path.dirname(full), { recursive: true });
    await fs.writeFile(full, content);
  }
  async remove(filePath: string): Promise<void> {
    await fs.unlink(this.abs(filePath));
  }
}

type GhFile = { name: string; path: string; sha: string; type: string; content?: string; encoding?: string };

class GitHubStorage implements Storage {
  private repo = process.env.GITHUB_REPO!;
  private branch = process.env.GITHUB_BRANCH || "main";
  private token = process.env.GITHUB_TOKEN!;

  private async api(pathname: string, init?: RequestInit): Promise<Response> {
    return fetch(`https://api.github.com/repos/${this.repo}/contents/${pathname}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${this.token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        ...(init?.headers || {}),
      },
      cache: "no-store",
    });
  }

  private guard(p: string) {
    if (!p.startsWith("content/") || p.includes("..")) {
      throw new Error("Path outside content directory");
    }
  }

  async list(dir: string): Promise<DirEntry[]> {
    this.guard(dir + "/");
    const res = await this.api(`${dir}?ref=${this.branch}`);
    if (!res.ok) return [];
    const data = (await res.json()) as GhFile[];
    if (!Array.isArray(data)) return [];
    return data
      .filter((f) => f.type === "file" && !f.name.startsWith("."))
      .map((f) => ({ name: f.name, path: f.path }));
  }

  private async getSha(filePath: string): Promise<string | null> {
    const res = await this.api(`${filePath}?ref=${this.branch}`);
    if (!res.ok) return null;
    const data = (await res.json()) as GhFile;
    return data.sha ?? null;
  }

  async read(filePath: string): Promise<Buffer | null> {
    this.guard(filePath);
    const res = await this.api(`${filePath}?ref=${this.branch}`);
    if (!res.ok) return null;
    const data = (await res.json()) as GhFile;
    if (data.content && data.encoding === "base64") {
      return Buffer.from(data.content, "base64");
    }
    return null;
  }

  async write(filePath: string, content: Buffer, message: string): Promise<void> {
    this.guard(filePath);
    const sha = await this.getSha(filePath);
    const res = await this.api(filePath, {
      method: "PUT",
      body: JSON.stringify({
        message,
        content: content.toString("base64"),
        branch: this.branch,
        ...(sha ? { sha } : {}),
      }),
    });
    if (!res.ok) {
      throw new Error(`GitHub write failed (${res.status}): ${await res.text()}`);
    }
  }

  async remove(filePath: string, message: string): Promise<void> {
    this.guard(filePath);
    const sha = await this.getSha(filePath);
    if (!sha) return;
    const res = await this.api(filePath, {
      method: "DELETE",
      body: JSON.stringify({ message, sha, branch: this.branch }),
    });
    if (!res.ok) {
      throw new Error(`GitHub delete failed (${res.status}): ${await res.text()}`);
    }
  }
}

export function getStorage(): Storage {
  const mode =
    process.env.CONTENT_STORAGE ||
    (process.env.GITHUB_TOKEN && process.env.GITHUB_REPO ? "github" : "fs");
  return mode === "github" ? new GitHubStorage() : new FsStorage();
}
