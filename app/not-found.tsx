import type { Metadata } from "next";
import Link from "next/link";
import { Magnetic } from "@/components/ui/Magnetic";

export const metadata: Metadata = {
  title: "Not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section className="container-site flex min-h-[80svh] flex-col justify-end pb-24 pt-36">
      <p className="text-mono-sm text-muted">Error 404</p>
      <h1
        className="display-italic mt-4"
        style={{ fontSize: "clamp(120px, 28vw, 360px)", lineHeight: 0.85, letterSpacing: "-0.04em" }}
      >
        404
      </h1>
      <p className="text-body-lg mt-8 text-muted">This page drifted off.</p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Magnetic className="flex sm:inline-flex">
          <Link href="/" className="btn btn-primary w-full sm:w-auto">
            Home
          </Link>
        </Magnetic>
        <Link href="/#work" className="btn btn-ghost w-full sm:w-auto">
          Selected work
        </Link>
      </div>
    </section>
  );
}
