import { existsSync } from "node:fs";
import { join } from "node:path";
import { allEntries } from "./projects";

/** Runs during the build, so a typo stops the deployment with a clear message instead of a broken page. */
export function checkProjects() {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const { slug, thumbnail, gallery = [] } of allEntries) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) problems.push(`"${slug}": slug may only use a-z, 0-9 and hyphens`);
    if (seen.has(slug)) problems.push(`"${slug}": slug is used twice`);
    seen.add(slug);
    for (const file of [thumbnail, ...gallery.map((g) => (typeof g === "string" ? g : g.file))]) {
      if (file && !existsSync(join(process.cwd(), "public", "projects", slug, file)))
        problems.push(`"${slug}": missing image public/projects/${slug}/${file} (names are case-sensitive)`);
    }
  }
  if (problems.length) throw new Error(`Portfolio data problem:\n${problems.join("\n")}`);
}
