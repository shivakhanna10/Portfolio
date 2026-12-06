// Turns "Portugal" into "PT" using the runtime's own region names, so
// site.location.country stays human-readable and no lookup table is typed by hand.
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function regionCode(country: string): string | null {
  if (/^[A-Z]{2}$/.test(country)) return country;
  const names = new Intl.DisplayNames(["en"], { type: "region" });
  const target = country.trim().toLowerCase();
  for (const a of LETTERS) {
    for (const b of LETTERS) {
      try {
        if (names.of(a + b)?.toLowerCase() === target) return a + b;
      } catch {
        // Not a valid region code.
      }
    }
  }
  return null;
}
