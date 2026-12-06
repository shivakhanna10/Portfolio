import { existsSync } from "node:fs";
import { join } from "node:path";

/**
 * True when a site-relative asset ("/work/x/cover.jpg") exists in public/, or
 * when the value is an absolute URL. Synchronous fs is deliberate: it counts as
 * a predictable value during prerendering, so routes stay static, and adding
 * the file later is the only change needed to replace a <Placeholder>.
 */
export function assetExists(path: string | undefined | null): path is string {
  if (!path) return false;
  if (/^https?:\/\//.test(path)) return true;
  return existsSync(join(process.cwd(), "public", path.replace(/^\//, "")));
}
