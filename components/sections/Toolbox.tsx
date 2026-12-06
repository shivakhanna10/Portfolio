import { site } from "@/content/site";
import { TechSphere } from "./TechSphere";

// Deliberately no proficiency bars or ratings: a list of tools reads as senior.
export function Toolbox({ index }: { index: string }) {
  const groups = Object.entries(site.toolbox).filter(([, tools]) => tools.length);
  const all = Array.from(new Set(groups.flatMap(([, tools]) => tools)));
  // Stretch the last cell over any empty slots so the grid never shows a gap.
  const lastSpan = [
    groups.length % 2 === 1 ? "sm:col-span-2" : "",
    groups.length % 3 === 1 ? "lg:col-span-3" : groups.length % 3 === 2 ? "lg:col-span-2" : "lg:col-span-1",
  ].join(" ");

  return (
    <section id="toolbox" aria-labelledby="toolbox-title" className="section-pad overflow-hidden">
      <div className="container-site">
        <div className="grid-site items-center gap-y-12">
          <div className="col-span-full lg:col-span-6">
            <p className="reveal eyebrow mb-6">{index} / Toolbox</p>
            <h2 id="toolbox-title" className="reveal text-display-lg">
              Tools I <em className="display-italic text-accent-text">reach</em> for
            </h2>
            <p className="reveal mt-6 max-w-[40ch] text-muted" style={{ "--i": 1 } as React.CSSProperties}>
              {all.length}+ technologies across the stack. Drag the sphere to spin it.
            </p>
          </div>
          <div className="reveal col-span-full lg:col-span-6" style={{ "--i": 2 } as React.CSSProperties}>
            <TechSphere items={all} />
          </div>
        </div>

        <dl className="mt-16 grid gap-px overflow-hidden rounded-[18px] border border-border bg-border sm:grid-cols-2 lg:mt-20 lg:grid-cols-3">
          {groups.map(([category, tools], i) => (
            <div
              key={category}
              className={`reveal spotlight bg-bg p-6 sm:p-7 ${i === groups.length - 1 ? lastSpan : ""}`}
              style={{ "--i": i } as React.CSSProperties}
            >
              <dt className="text-mono-sm text-muted">{category}</dt>
              <dd className="mt-4">
                <ul className="flex flex-wrap gap-2">
                  {tools.map((tool) => (
                    <li key={tool} className="tag tag-lift">
                      {tool}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
