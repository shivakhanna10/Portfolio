"use client";

/**
 * The editorial hero (adapted from the "Elias" author hero): a giant name, the figurine cut-out standing
 * between its two lines, a hardcover book per project, a note to the next team that types itself, and an
 * ink spotlight that turns the name into outlines and the portrait into a duotone under the cursor.
 *
 * Site integration: the site header, cursor and splash (components/motion/Preloader) stand in for the
 * original's own navbar, cursor and splash; the entrance starts when the splash opens.
 */

import { Fragment, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { PointerEvent as ReactPointerEvent, SVGProps } from "react";
import {
  animate,
  AnimatePresence,
  domAnimation,
  LazyMotion,
  m,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import type { MotionStyle, Transition } from "motion/react";
import { ArrowUpRightIcon } from "lucide-react";
import { onHeroStart } from "@/lib/intro";
import "./editorial-hero.css";

const cn = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(" ");

/* ------------------------------ Props ------------------------------ */

export interface HeroBook {
  /** Project slug: the arrow links to its case study. */
  slug: string;
  title: string;
  /** Small label under the book, e.g. "Client work". */
  label: string;
  /** The cover title, broken by hand into lines. */
  coverLines: string[];
  topics: string[];
  /** Screenshot set into the cover, or null for a plain cover. */
  shot: string | null;
  colors: { cover: string; type: string; spine: string };
  chapter: string;
  chapterTitle: string;
  text: string;
}

export interface HeroLetter {
  eyebrow: string;
  greeting: string;
  stamp: string;
  postmark: string;
  seal: string;
  sealing: string;
  messages: string[];
  counter: string;
}

export interface EditorialHeroProps {
  name: { first: string; last: string };
  intro: { roles: string[]; headline: string[]; description: string };
  portrait: { src: string; alt: string; width: number; height: number };
  books: HeroBook[];
  letter: HeroLetter;
  socialLinks: { label: string; href: string; external?: boolean }[];
}

/* ----------------------------- Motion dials ----------------------------- */

const EASE = [0.16, 1, 0.3, 1] as const;

const MOTION = {
  delays: { first: 0.1, last: 0.25, portrait: 0.4, book: 0.6, pad: 0.7, intro: 0.8, socials: 1.15 },
  letterStagger: 0.055,
  depth: { portrait: 14, first: 6, last: 9 },
  letter: { perCharacter: 0.055, pauseAfterPunctuation: 0.3, beforeSeal: 1.4, press: 0.8, sealHold: 4.2 },
  bookTilt: 14,
  bookOpen: 34,
  bookCycle: 4,
  spotlight: { radius: 145, readyAfter: 2.1 },
};

const MEDIA = {
  finePointer: "(hover: hover) and (pointer: fine)",
  composition: "(min-width: 1024px) and (min-aspect-ratio: 5/4)",
};

const useMediaQuery = (query: string) => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
};

const reveal = (reduceMotion: boolean | null, delay: number, duration = 1): Transition =>
  reduceMotion ? { duration: 0 } : { delay, duration, ease: EASE };

/* ------------------------------ Filters ------------------------------ */

/**
 * ea-ink-duotone maps the portrait's brightness from ink through a warm grey and the accent to the page
 * colour (one table per theme, so the proof always reads against the page). ea-ink-outline keeps only a
 * 2px band inside each letter's silhouette.
 */
const InkFilters = (props: SVGProps<SVGSVGElement>) => (
  <svg width="0" height="0" aria-hidden focusable="false" className="absolute" {...props}>
    <filter id="ea-ink-duotone" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0" />
      <feComponentTransfer>
        <feFuncR type="table" tableValues="0.067 0.25 1 0.969" />
        <feFuncG type="table" tableValues="0.067 0.215 0.42 0.965" />
        <feFuncB type="table" tableValues="0.075 0.195 0.24 0.953" />
      </feComponentTransfer>
    </filter>
    <filter id="ea-ink-duotone-dark" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0" />
      <feComponentTransfer>
        <feFuncR type="table" tableValues="0.929 0.62 1 0.031" />
        <feFuncG type="table" tableValues="0.929 0.6 0.42 0.031" />
        <feFuncB type="table" tableValues="0.937 0.58 0.24 0.039" />
      </feComponentTransfer>
    </filter>
    <filter id="ea-ink-outline">
      <feMorphology in="SourceAlpha" operator="erode" radius="2" result="inside" />
      <feComposite in="SourceGraphic" in2="inside" operator="out" />
    </filter>
  </svg>
);

/* ------------------------------ Entrance ------------------------------ */

/** Splitting a word into letters drops its kerning, so each pair is measured and given back as a margin. */
const measureKerning = (element: HTMLElement, text: string) => {
  const context = document.createElement("canvas").getContext("2d");
  if (!context) return [];
  const style = getComputedStyle(element);
  const shown = style.textTransform === "uppercase" ? text.toUpperCase() : text;
  context.font = `${style.fontWeight} 100px ${style.fontFamily}`;
  const width = (value: string) => context.measureText(value).width;
  return [...shown].map((letter, index) => {
    const next = shown[index + 1];
    return next ? (width(letter + next) - width(letter) - width(next)) / 100 : 0;
  });
};

const MaskedWord = ({
  text,
  delay,
  from,
  reverse = false,
  started,
  reduceMotion,
}: {
  text: string;
  delay: number;
  from: "below" | "above";
  reverse?: boolean;
  started: boolean;
  reduceMotion: boolean | null;
}) => {
  const [kerning, setKerning] = useState<number[]>([]);
  const wordRef = useRef<HTMLSpanElement>(null);
  const letters = [...text];
  const offset = from === "below" ? "105%" : "-105%";

  useEffect(() => {
    let active = true;
    document.fonts.ready.then(() => {
      if (active && wordRef.current) setKerning(measureKerning(wordRef.current, text));
    });
    return () => {
      active = false;
    };
  }, [text]);

  return (
    <span ref={wordRef} aria-hidden className="inline-block whitespace-nowrap">
      {letters.map((letter, index) => {
        const order = reverse ? letters.length - 1 - index : index;
        return (
          <span
            key={`${letter}-${index}`}
            className="ea-letter-mask inline-block"
            style={kerning[index] ? { marginRight: `${kerning[index]}em` } : undefined}
          >
            <m.span
              className="inline-block"
              initial={{ transform: `translateY(${offset})` }}
              animate={started ? { transform: "translateY(0%)" } : undefined}
              transition={reveal(reduceMotion, delay + order * MOTION.letterStagger, 1.05)}
            >
              {letter}
            </m.span>
          </span>
        );
      })}
    </span>
  );
};

const WRITTEN = {
  hidden: { opacity: 0, transform: "translateY(0.45em)", clipPath: "inset(0% 0% 100% 0%)" },
  shown: { opacity: 1, transform: "translateY(0em)", clipPath: "inset(-20% -5% -35% -5%)" },
};

const Intro = ({ intro, started, reduceMotion }: { intro: EditorialHeroProps["intro"]; started: boolean; reduceMotion: boolean | null }) => {
  const start = MOTION.delays.intro;
  return (
    <div className="ea-intro">
      <m.p
        className="ea-intro-roles text-ea-ink font-medium uppercase"
        initial={WRITTEN.hidden}
        animate={started ? WRITTEN.shown : undefined}
        transition={reveal(reduceMotion, start, 0.9)}
      >
        {intro.roles.map((role, index) => (
          <Fragment key={role}>
            {index > 0 && (
              <span aria-hidden className="text-ea-accent">
                /
              </span>
            )}
            <span>{role}</span>
          </Fragment>
        ))}
      </m.p>

      <p className="ea-intro-headline text-ea-ink font-medium">
        {intro.headline.map((line, index) => (
          <m.span
            key={line}
            className="block"
            initial={WRITTEN.hidden}
            animate={started ? WRITTEN.shown : undefined}
            transition={reveal(reduceMotion, start + 0.1 + index * 0.09, 1)}
          >
            {line}
          </m.span>
        ))}
      </p>

      <m.hr
        className="ea-intro-rule bg-ea-accent origin-left border-0"
        initial={{ transform: "scaleX(0)" }}
        animate={started ? { transform: "scaleX(1)" } : undefined}
        transition={reveal(reduceMotion, start + 0.45, 0.9)}
      />

      <m.p
        className="ea-intro-description text-ea-muted"
        initial={{ opacity: 0, transform: "translateY(10px)" }}
        animate={started ? { opacity: 1, transform: "translateY(0px)" } : undefined}
        transition={reveal(reduceMotion, start + 0.55, 0.9)}
      >
        {intro.description}
      </m.p>
    </div>
  );
};

const Socials = ({ links, started, reduceMotion }: { links: EditorialHeroProps["socialLinks"]; started: boolean; reduceMotion: boolean | null }) => {
  const enter = (step: number) => reveal(reduceMotion, MOTION.delays.socials + step * 0.07, 0.8);
  return (
    <ul aria-label="Links" className="ea-socials text-ea-ink flex flex-wrap items-center gap-2.5 text-[14px] lg:gap-2 lg:text-[13px]">
      {links.map((link, index) => (
        <Fragment key={link.label}>
          {index > 0 && (
            <m.li aria-hidden className="text-ea-accent" initial={{ opacity: 0 }} animate={started ? { opacity: 1 } : undefined} transition={enter(index * 2 - 1)}>
              /
            </m.li>
          )}
          <m.li
            initial={{ opacity: 0, transform: "translateY(8px)" }}
            animate={started ? { opacity: 1, transform: "translateY(0px)" } : undefined}
            transition={enter(index * 2)}
          >
            <a
              href={link.href}
              {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="ea-link inline-flex min-h-10 items-center"
            >
              {link.label}
              {link.external ? <span className="sr-only"> (opens in a new tab)</span> : null}
            </a>
          </m.li>
        </Fragment>
      ))}
    </ul>
  );
};

/* ------------------------------ The letter ------------------------------ */

type Stage = "typing" | "pressing" | "sealing";

const tomorrowLabel = () => {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

const pad = (value: number) => String(value).padStart(2, "0");

const Envelope = ({ date, letter, reduceMotion }: { date: string; letter: HeroLetter; reduceMotion: boolean | null }) => {
  const timing = (delay: number, duration: number) => (reduceMotion ? { duration: 0 } : { delay, duration, ease: EASE });
  return (
    <span aria-hidden className="ea-envelope">
      <m.span className="ea-envelope-letter" initial={{ transform: "translateY(-78%)" }} animate={{ transform: "translateY(6%)" }} transition={timing(0.2, 1.05)} />
      <span className="ea-envelope-side ea-envelope-left" />
      <span className="ea-envelope-side ea-envelope-right" />
      <span className="ea-envelope-bottom" />
      <m.span
        className="ea-envelope-flap"
        initial={{ transform: "rotateX(180deg)", opacity: 0 }}
        animate={{ transform: "rotateX(0deg)", opacity: 1 }}
        transition={timing(1.2, 0.95)}
      >
        <span className="ea-envelope-flap-shape" />
      </m.span>
      <m.span
        className="ea-wax-seal font-ea-display"
        initial={{ transform: "scale(2.2)", opacity: 0 }}
        animate={{ transform: "scale(1)", opacity: 1 }}
        transition={timing(2.25, 0.55)}
      >
        {letter.seal}
      </m.span>
      <m.span
        className="ea-postmark"
        initial={{ transform: "scale(1.7) rotate(-34deg)", opacity: 0 }}
        animate={{ transform: "scale(1) rotate(-12deg)", opacity: 1 }}
        transition={timing(2.75, 0.55)}
      >
        <span>{letter.postmark}</span>
        <span className="ea-postmark-date">{date}</span>
      </m.span>
    </span>
  );
};

/** Each note is typed out, stamped, folded into an envelope, sealed and postmarked; then the next one. */
const NoteToTomorrow = ({
  letter,
  started,
  onScreen,
  reduceMotion,
}: {
  letter: HeroLetter;
  started: boolean;
  onScreen: boolean;
  reduceMotion: boolean | null;
}) => {
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState(0);
  const [stage, setStage] = useState<Stage>("typing");
  const [sealedFor, setSealedFor] = useState("");
  const waitedRef = useRef({ step: "", ms: 0 });

  const timing = MOTION.letter;
  const message = letter.messages[index];
  const shown = reduceMotion ? message : message.slice(0, typed);
  const finished = shown.length === message.length;
  const swap = reduceMotion ? { duration: 0 } : { duration: 0.75, ease: EASE };

  useEffect(() => {
    if (!started || reduceMotion || !onScreen) return;

    let delay: number;
    let step: () => void;

    if (stage === "typing" && typed < message.length) {
      const previous = message[typed - 1] ?? "";
      delay = timing.perCharacter + (/[,.:]/.test(previous) ? timing.pauseAfterPunctuation : 0);
      step = () => setTyped((count) => count + 1);
    } else if (stage === "typing") {
      delay = timing.beforeSeal;
      step = () => setStage("pressing");
    } else if (stage === "pressing") {
      delay = timing.press;
      step = () => {
        setSealedFor(tomorrowLabel());
        setStage("sealing");
      };
    } else {
      delay = timing.sealHold;
      step = () => {
        setIndex((current) => (current + 1) % letter.messages.length);
        setTyped(0);
        setStage("typing");
      };
    }

    const key = `${index}:${stage}:${typed}`;
    const waited = waitedRef.current.step === key ? waitedRef.current.ms : 0;
    const begun = performance.now() - waited;
    const timer = window.setTimeout(step, Math.max(0, delay * 1000 - waited));

    return () => {
      waitedRef.current = { step: key, ms: performance.now() - begun };
      window.clearTimeout(timer);
    };
  }, [started, reduceMotion, onScreen, index, stage, typed, message, timing, letter.messages.length]);

  return (
    <m.section
      aria-label={letter.eyebrow}
      className="ea-pad"
      initial={{ clipPath: "inset(0% 0% 0% 100%)" }}
      animate={started ? { clipPath: "inset(-10% -10% 0% -10%)" } : undefined}
      transition={reveal(reduceMotion, MOTION.delays.pad, 1.15)}
    >
      <ul className="sr-only">
        {letter.messages.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>

      <div aria-hidden className="ea-pad-inner">
        <AnimatePresence mode="wait" initial={false}>
          {stage !== "sealing" ? (
            <m.div
              key={`sheet-${index}`}
              className="ea-letter-sheet"
              initial={{ opacity: 0, transform: "translateY(28px) rotate(-1.4deg)" }}
              animate={{ opacity: 1, transform: "translateY(0px) rotate(-1.4deg)" }}
              exit={{ opacity: 0, transform: "translateY(40px) scale(0.94) rotate(-1.4deg)" }}
              transition={swap}
            >
              <p className="ea-letter-eyebrow">{letter.eyebrow}</p>
              <span className={cn("ea-letter-stamp", finished && "is-ready", stage === "pressing" && "is-pressed")}>{letter.stamp}</span>
              <p className="ea-letter-greeting">{letter.greeting}</p>
              <p className="ea-letter-field ea-letter-read">
                {shown}
                {stage === "typing" && !reduceMotion && <span className="ea-letter-caret" />}
              </p>
              <p className="ea-letter-meta">
                {letter.counter} {pad(index + 1)} / {pad(letter.messages.length)}
              </p>
            </m.div>
          ) : (
            <m.div
              key={`envelope-${index}`}
              className="ea-letter-envelope-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, x: "70%", rotate: 8 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.9, ease: [0.6, 0, 0.35, 1] }}
            >
              <p className="ea-letter-eyebrow">
                {letter.sealing} · {sealedFor}
              </p>
              <Envelope date={sealedFor} letter={letter} reduceMotion={reduceMotion} />
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </m.section>
  );
};

/* ------------------------------ The books ------------------------------ */

const TURN_SPRING = { stiffness: 160, damping: 20, mass: 0.7 };
const OPEN_SPRING = { stiffness: 90, damping: 17, mass: 0.9 };
const REST = { rotateY: -24, rotateX: 6 };

/** One hardcover per project. It turns toward the cursor, lifts its cover on hover and opens on click. */
const ProjectBooks = ({
  books,
  author,
  started,
  onScreen,
  reduceMotion,
}: {
  books: HeroBook[];
  author: string;
  started: boolean;
  onScreen: boolean;
  reduceMotion: boolean | null;
}) => {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [cycled, setCycled] = useState(false);
  const [hovered, setHovered] = useState(false);
  const swapRef = useRef<number | null>(null);
  const shownRef = useRef<{ index: number; ms: number } | null>(null);

  const finePointer = useMediaQuery(MEDIA.finePointer);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const peek = useMotionValue(0);
  const openness = useMotionValue(0);
  const springX = useSpring(pointerX, TURN_SPRING);
  const springY = useSpring(pointerY, TURN_SPRING);
  const springPeek = useSpring(peek, TURN_SPRING);
  const springOpen = useSpring(openness, OPEN_SPRING);

  const rotateY = useTransform([springX, springOpen], ([x, o]: number[]) => (REST.rotateY + x * MOTION.bookTilt) * (1 - o) + x * 3 * o);
  const rotateX = useTransform([springY, springOpen], ([y, o]: number[]) => (REST.rotateX - y * MOTION.bookTilt * 0.5) * (1 - o) - y * 2 * o);
  const shiftX = useTransform(springOpen, (value) => `${value * 50}%`);
  const scale = useTransform(springOpen, (value) => 1 + value * 0.2);
  const shadowScale = useTransform(springOpen, (value) => 1 + value * 1.1);
  const coverRotate = useTransform([springPeek, springOpen], ([p, o]: number[]) => -Math.max(p * MOTION.bookOpen, o * 178));

  const turnActive = finePointer && !reduceMotion;
  const { delays } = MOTION;
  const book = books[index];

  const coverStyle = {
    rotateY,
    rotateX,
    x: shiftX,
    scale,
    "--ea-cover": book.colors.cover,
    "--ea-cover-type": book.colors.type,
    "--ea-spine": book.colors.spine,
  } as MotionStyle;

  const closeBook = useCallback(() => {
    setOpen(false);
    openness.set(0);
  }, [openness]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeBook();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, closeBook]);

  useEffect(
    () => () => {
      if (swapRef.current) window.clearTimeout(swapRef.current);
    },
    [],
  );

  const handleClick = () => {
    peek.set(0);
    if (!open) {
      setOpen(true);
      if (reduceMotion) springOpen.jump(1);
      openness.set(1);
      return;
    }
    closeBook();
    if (reduceMotion) springOpen.jump(0);
    swapRef.current = window.setTimeout(
      () => {
        setCycled(true);
        setIndex((current) => (current + 1) % books.length);
      },
      reduceMotion ? 0 : 650,
    );
  };

  // The books move on by themselves unless the card is hovered, a book is open, or the hero is out of sight.
  useEffect(() => {
    if (!started || hovered || open || reduceMotion || !onScreen || books.length < 2) return;
    const shown = shownRef.current?.index === index ? shownRef.current.ms : 0;
    const begun = performance.now() - shown;
    const timer = window.setTimeout(
      () => {
        setCycled(true);
        setIndex((current) => (current + 1) % books.length);
      },
      Math.max(0, MOTION.bookCycle * 1000 - shown),
    );
    return () => {
      shownRef.current = { index, ms: performance.now() - begun };
      window.clearTimeout(timer);
    };
  }, [started, hovered, open, reduceMotion, onScreen, index, books.length]);

  useEffect(() => {
    shownRef.current = null;
  }, [hovered, open]);

  const handlePointerEnter = () => {
    setHovered(true);
    if (turnActive && !open) peek.set(1);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!turnActive) return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - rect.left) / rect.width) * 2 - 1);
    pointerY.set(((event.clientY - rect.top) / rect.height) * 2 - 1);
  };

  const handlePointerLeave = () => {
    setHovered(false);
    pointerX.set(0);
    pointerY.set(0);
    peek.set(0);
  };

  return (
    <figure className="ea-book">
      <m.button
        type="button"
        aria-expanded={open}
        aria-label={`${open ? "Close and show the next project:" : "Open"} ${book.title}`}
        data-cursor={open ? "Close" : "Open"}
        className="ea-book-frame block w-full overflow-hidden"
        initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
        animate={started ? { clipPath: "inset(0% 0% 0% 0%)" } : undefined}
        transition={reveal(reduceMotion, delays.book, 1.05)}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
      >
        <span aria-hidden className="ea-book-stage">
          <m.span className="ea-book-shadow" style={{ scaleX: shadowScale }} />
          <AnimatePresence initial={false}>
            <m.span
              key={index}
              className="ea-book-slot"
              initial={{ transform: "translateX(100%)" }}
              animate={{ transform: "translateX(0%)" }}
              exit={{ transform: "translateX(-100%)" }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
            >
              <m.span
                className="ea-book-3d"
                style={coverStyle}
                initial={cycled ? false : { y: "18%", opacity: 0 }}
                animate={started ? { y: "0%", opacity: 1 } : undefined}
                transition={reveal(reduceMotion, delays.book + 0.35, 1.1)}
              >
                <span className="ea-book-back" />
                <span className="ea-book-edge" />
                <span className="ea-book-spine">
                  <span>{book.title}</span>
                </span>
                <span className="ea-book-page">
                  <span className="ea-book-page-text">{book.text}</span>
                  <span className="ea-book-folio">{pad(index + 1)}</span>
                </span>
                <span className="ea-book-hinge">
                  <m.span className="ea-book-cover" style={{ rotateY: coverRotate }}>
                    <span className="ea-book-cover-front">
                      <span className="ea-book-title font-ea-display">
                        {book.coverLines.map((line) => (
                          <span key={line} className="block">
                            {line}
                          </span>
                        ))}
                      </span>
                      {book.shot ? (
                        <span className="ea-book-plate">
                          {/* eslint-disable-next-line @next/next/no-img-element -- tiny decorative plate inside a 3D cover */}
                          <img src={book.shot} alt="" decoding="async" loading="lazy" draggable={false} />
                        </span>
                      ) : null}
                      <span className="ea-book-byline">
                        <span>{author}</span>
                      </span>
                    </span>
                    <span className="ea-book-cover-inside">
                      <span className="ea-book-page-chapter">{book.chapter}</span>
                      <span className="ea-book-inside-title font-ea-display">{book.chapterTitle}</span>
                    </span>
                  </m.span>
                </span>
              </m.span>
            </m.span>
          </AnimatePresence>
        </span>
      </m.button>
      <p className="sr-only" aria-live="polite">
        {open ? `${book.title}. ${book.chapter}: ${book.chapterTitle}. ${book.text}` : ""}
      </p>

      <figcaption className="ea-book-caption flex items-center gap-3">
        <m.span
          className="ea-book-label text-ea-ink mr-auto text-[15px] font-medium whitespace-nowrap"
          initial={{ opacity: 0, transform: "translateX(-12px)" }}
          animate={started ? { opacity: 1, transform: "translateX(0px)" } : undefined}
          transition={reveal(reduceMotion, delays.book + 0.45, 0.8)}
        >
          <m.span key={index} className="block" initial={{ opacity: 0, transform: "translateY(6px)" }} animate={{ opacity: 1, transform: "translateY(0px)" }}>
            {book.label}
          </m.span>
        </m.span>
        <m.span
          className="ea-book-topics text-ea-muted text-[13px] whitespace-nowrap"
          initial={{ opacity: 0 }}
          animate={started ? { opacity: 1 } : undefined}
          transition={reveal(reduceMotion, delays.book + 0.6, 0.8)}
        >
          <m.span key={index} className="block" initial={{ opacity: 0, transform: "translateY(6px)" }} animate={{ opacity: 1, transform: "translateY(0px)" }}>
            {book.topics.map((topic, position) => (
              <Fragment key={topic}>
                {position > 0 && (
                  <span aria-hidden className="text-ea-accent">
                    {" / "}
                  </span>
                )}
                {topic}
              </Fragment>
            ))}
          </m.span>
        </m.span>
        <m.a
          href={`/work/${book.slug}`}
          aria-label={`Read the ${book.title} case study`}
          className="ea-book-arrow relative shrink-0 rounded-full after:absolute after:-inset-2"
          initial={{ transform: "scale(0) rotate(-90deg)" }}
          animate={started ? { transform: "scale(1) rotate(0deg)" } : undefined}
          transition={reveal(reduceMotion, delays.book + 0.7, 0.7)}
        >
          <span className="ea-cta-mark ea-cta-diagonal">
            <ArrowUpRightIcon aria-hidden className="ea-cta-arrow ea-cta-arrow-out" strokeWidth={2} />
            <ArrowUpRightIcon aria-hidden className="ea-cta-arrow ea-cta-arrow-in" strokeWidth={2} />
          </span>
        </m.a>
      </figcaption>
    </figure>
  );
};

/* ------------------------------ The hero ------------------------------ */

const DEPTH_SPRING = { stiffness: 50, damping: 18, mass: 0.9 };
const SPOT_SPRING = { stiffness: 380, damping: 36, mass: 0.6 };

export function EditorialHero({ name, intro, portrait, books, letter, socialLinks }: EditorialHeroProps) {
  const [opened, setOpened] = useState(false);
  const [spotReady, setSpotReady] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const spotOpenRef = useRef(false);

  const reduceMotion = useReducedMotion();
  const finePointer = useMediaQuery(MEDIA.finePointer);
  const composition = useMediaQuery(MEDIA.composition);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const depthX = useSpring(pointerX, DEPTH_SPRING);
  const depthY = useSpring(pointerY, DEPTH_SPRING);
  const firstX = useTransform(depthX, (v) => v * -MOTION.depth.first);
  const firstY = useTransform(depthY, (v) => v * -MOTION.depth.first * 0.4);
  const lastX = useTransform(depthX, (v) => v * -MOTION.depth.last);
  const lastY = useTransform(depthY, (v) => v * -MOTION.depth.last * 0.3);
  const portraitX = useTransform(depthX, (v) => v * MOTION.depth.portrait);

  const spotX = useMotionValue(0);
  const spotY = useMotionValue(0);
  const spotRadius = useMotionValue(0);
  const spotCentreX = useSpring(spotX, SPOT_SPRING);
  const spotCentreY = useSpring(spotY, SPOT_SPRING);
  const spotXVar = useMotionTemplate`${spotCentreX}px`;
  const spotYVar = useMotionTemplate`${spotCentreY}px`;
  const spotRadiusVar = useMotionTemplate`${spotRadius}px`;

  const { delays, spotlight } = MOTION;
  const depthActive = finePointer && !reduceMotion;
  const spotActive = depthActive && composition && spotReady;
  const started = opened || !!reduceMotion;
  const author = `${name.first} ${name.last}`.trim();

  const spotStyle = { "--ea-spot-x": spotXVar, "--ea-spot-y": spotYVar, "--ea-spot-r": spotRadiusVar } as MotionStyle;

  // The entrance waits for the splash to open (or plays at once on a repeat visit).
  useEffect(() => onHeroStart(() => setOpened(true)), []);

  useEffect(() => {
    if (!started) return;
    const timer = window.setTimeout(() => setSpotReady(true), spotlight.readyAfter * 1000);
    return () => window.clearTimeout(timer);
  }, [started, spotlight.readyAfter]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let visible = true;
    const update = () => setOnScreen(visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(section);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!depthActive) return;
    pointerX.set((event.clientX / window.innerWidth) * 2 - 1);
    pointerY.set((event.clientY / window.innerHeight) * 2 - 1);
    if (!spotActive || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (!spotOpenRef.current) {
      spotOpenRef.current = true;
      if (spotRadius.get() < 1) {
        spotCentreX.jump(x);
        spotCentreY.jump(y);
      }
      animate(spotRadius, spotlight.radius, { duration: 0.6, ease: EASE });
    }
    spotX.set(x);
    spotY.set(y);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
    spotOpenRef.current = false;
    animate(spotRadius, 0, { duration: 0.45, ease: EASE });
  };

  return (
    <LazyMotion features={domAnimation}>
      <section
        ref={sectionRef}
        id="top"
        aria-label={author}
        className="ea-hero bg-ea-page text-ea-ink font-ea-sans relative"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <InkFilters />
        {/* room for the site's floating header */}
        <div className="ea-nav-space" aria-hidden />

        <div className="ea-wrap ea-stage">
          <m.div ref={canvasRef} className="ea-canvas" style={spotStyle}>
            <div className="ea-figure">
              <div className="ea-layer ea-layer-name ea-layer-base">
                <h1 className="ea-name font-ea-display font-black uppercase">
                  <span className="sr-only">{author}</span>
                  <m.span aria-hidden className="ea-name-first text-ea-accent" style={{ x: firstX, y: firstY }}>
                    <MaskedWord text={name.first} delay={delays.first} from="below" started={started} reduceMotion={reduceMotion} />
                  </m.span>
                  <m.span aria-hidden className="ea-name-last text-ea-ink" style={{ x: lastX, y: lastY }}>
                    <MaskedWord text={name.last} delay={delays.last} from="above" reverse started={started} reduceMotion={reduceMotion} />
                  </m.span>
                </h1>
              </div>

              {spotActive && (
                <div aria-hidden className="ea-layer ea-layer-name ea-layer-ink">
                  <div className="ea-name font-ea-display font-black uppercase">
                    <m.span className="ea-name-first ea-ink-first" style={{ x: firstX, y: firstY }}>
                      {name.first}
                    </m.span>
                    <m.span className="ea-name-last ea-ink-last" style={{ x: lastX, y: lastY }}>
                      {name.last}
                    </m.span>
                  </div>
                </div>
              )}

              <div className="ea-layer ea-layer-portrait ea-layer-base">
                <m.img
                  src={portrait.src}
                  alt={portrait.alt}
                  width={portrait.width}
                  height={portrait.height}
                  fetchPriority="high"
                  decoding="async"
                  className="ea-portrait origin-bottom"
                  style={{ x: portraitX }}
                  initial={{ clipPath: "inset(100% 0% 0% 0%)", scale: 1.06 }}
                  animate={started ? { clipPath: "inset(0% 0% 0% 0%)", scale: 1 } : undefined}
                  transition={reveal(reduceMotion, delays.portrait, 1.3)}
                />
              </div>

              {spotActive && (
                <div aria-hidden className="ea-layer ea-layer-portrait ea-layer-ink">
                  <m.img
                    src={portrait.src}
                    alt=""
                    width={portrait.width}
                    height={portrait.height}
                    decoding="async"
                    className="ea-portrait ea-ink-portrait"
                    style={{ x: portraitX }}
                  />
                </div>
              )}

              {/* Where the figure stands in front of the surname, its letters carry on as a faint outline */}
              <div aria-hidden className="ea-layer ea-layer-ghost" style={{ "--ea-portrait-src": `url(${portrait.src})` } as React.CSSProperties}>
                <div className="ea-name font-ea-display font-black uppercase">
                  <m.span
                    className="ea-name-last ea-ghost-last"
                    style={{ x: lastX, y: lastY }}
                    initial={{ opacity: 0 }}
                    animate={started ? { opacity: 1 } : undefined}
                    transition={reveal(reduceMotion, delays.portrait + 1.1, 0.8)}
                  >
                    {name.last}
                  </m.span>
                </div>
              </div>
            </div>

            <Intro intro={intro} started={started} reduceMotion={reduceMotion} />
            {letter.messages.length > 0 && <NoteToTomorrow letter={letter} started={started} onScreen={onScreen} reduceMotion={reduceMotion} />}
            {books.length > 0 && <ProjectBooks books={books} author={author} started={started} onScreen={onScreen} reduceMotion={reduceMotion} />}
            <Socials links={socialLinks} started={started} reduceMotion={reduceMotion} />
          </m.div>
        </div>
      </section>
    </LazyMotion>
  );
}
