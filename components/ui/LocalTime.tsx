"use client";

import { useId, useSyncExternalStore } from "react";

/**
 * Live clock for a fixed IANA timezone, e.g. "14:32:07 WEST".
 *
 * Every route is statically prerendered, so a time rendered on the server
 * would be the build time. Instead the server emits a fixed-width placeholder,
 * an inline script writes the real time before first paint (no flash, no
 * layout shift, no hydration error), and a 1s subscription keeps it ticking.
 * The visible clock is aria-hidden; screen readers get a static description.
 */

const PLACEHOLDER = "--:--:--";

// Shared 1s ticker so multiple clocks (hero + footer) use one interval.
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;
function subscribe(cb: () => void) {
  listeners.add(cb);
  if (!timer) {
    timer = setInterval(() => listeners.forEach((l) => l()), 1000);
  }
  return () => {
    listeners.delete(cb);
    if (!listeners.size && timer) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

/** Self-contained so it can be stringified into the inline script. */
function formatTime(timeZone: string, withSeconds: boolean): string {
  const now = new Date();
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: withSeconds ? "2-digit" : undefined,
    hourCycle: "h23",
  }).format(now);
  let zone = "";
  // en-GB names most European zones (WEST), en-US the Americas (EDT), en-IN
  // India (IST); anything else falls back to a GMT offset.
  for (const locale of ["en-GB", "en-US", "en-IN"]) {
    const part = new Intl.DateTimeFormat(locale, { timeZone, timeZoneName: "short" })
      .formatToParts(now)
      .find((p) => p.type === "timeZoneName");
    if (part) {
      zone = part.value;
      if (!/^(GMT|UTC)/.test(zone)) break;
    }
  }
  return zone ? `${time} ${zone}` : time;
}

let cacheKey = "";
let cacheValue = "";
function snapshot(timeZone: string, withSeconds: boolean) {
  // Memoize per second so useSyncExternalStore sees a stable value.
  const key = `${timeZone}|${withSeconds}|${Math.floor(Date.now() / 1000)}`;
  if (key !== cacheKey) {
    cacheKey = key;
    cacheValue = formatTime(timeZone, withSeconds);
  }
  return cacheValue;
}

export function LocalTime({
  timeZone,
  seconds = true,
  className,
}: {
  timeZone: string;
  seconds?: boolean;
  className?: string;
}) {
  const id = useId();
  const value = useSyncExternalStore(
    subscribe,
    () => snapshot(timeZone, seconds),
    () => PLACEHOLDER,
  );

  const script = `(function(){try{var f=${formatTime.toString()};var n=document.getElementById(${JSON.stringify(
    id,
  )});if(n)n.textContent=f(${JSON.stringify(timeZone)},${seconds})}catch(e){}})()`;

  return (
    <>
      <span
        id={id}
        aria-hidden="true"
        suppressHydrationWarning
        className={className}
        style={{ fontVariantNumeric: "tabular-nums", display: "inline-block", minWidth: seconds ? "13ch" : "10ch" }}
      >
        {value}
      </span>
      <script
        // Runs during HTML parsing on hard loads; inert after hydration.
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: script }}
      />
    </>
  );
}
