import { cp, mkdir, access } from "node:fs/promises";

await mkdir(".next/standalone/.next", { recursive: true });
await cp(".next/static", ".next/standalone/.next/static", { recursive: true, force: true });
try {
  await access("public");
  await cp("public", ".next/standalone/public", { recursive: true, force: true });
} catch {
  // The public directory is optional in Next.js projects.
}
