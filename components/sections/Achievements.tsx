import { site } from "@/content/site";

export function Achievements({ index }: { index: string }) {
  const items = site.achievements;

  return (
    <section id="achievements" aria-labelledby="achievements-title" className="section-pad">
      <div className="container-site">
        <p className="reveal eyebrow mb-6">{index} / Beyond the job</p>
        <h2 id="achievements-title" className="reveal text-display-lg max-w-[16ch]">
          Hackathons, teams and <em className="display-italic text-accent-text">firsts</em>
        </h2>

        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:mt-20 lg:grid-cols-6">
          {items.map((a, i) => (
            <li
              key={a.title}
              className={`reveal ${i === 0 ? "lg:col-span-4 lg:row-span-2" : i === 1 ? "lg:col-span-2" : i === 2 ? "lg:col-span-2" : "lg:col-span-6"}`}
              style={{ "--i": i } as React.CSSProperties}
            >
              <article
                className={`spotlight lift card flex h-full flex-col justify-between gap-10 p-7 sm:p-8 ${
                  i === 3 ? "lg:flex-row lg:items-end" : ""
                }`}
              >
                <p
                  className={`font-sans font-semibold leading-[0.85] tracking-[-0.06em] ${
                    i === 0 ? "text-gradient text-[clamp(96px,16vw,240px)]" : "text-[clamp(56px,6vw,88px)] text-text"
                  }`}
                >
                  {a.metric}
                </p>
                <div className={i === 3 ? "lg:max-w-[56ch] lg:text-right" : ""}>
                  <h3 className="text-[20px] font-semibold tracking-[-0.02em]">{a.title}</h3>
                  <p className="mt-2 text-[15px] text-muted">{a.detail}</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
