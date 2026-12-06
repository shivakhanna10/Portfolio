import { cacheLife } from "next/cache";

/**
 * The build's notion of "now", as an ISO string.
 *
 * With Cache Components, reading the clock during a prerender is a build error
 * unless it happens inside a cache scope. `cacheLife("max")` captures it in the
 * static shell so every route stays fully static; computed values (years of
 * experience, current-role duration, copyright year) refresh on each deploy.
 * Client components that show the year re-derive it in the browser.
 */
export async function getNow(): Promise<string> {
  "use cache";
  cacheLife("max");
  return new Date().toISOString();
}
