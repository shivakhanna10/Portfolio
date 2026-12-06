import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { site } from "@/content/site";
import { getPosts } from "@/lib/content";
import { PostIndex } from "@/components/writing/PostIndex";

export const metadata: Metadata = {
  title: "Writing",
  description: `Notes on design, engineering and the details in between, by ${site.name}.`,
  alternates: { canonical: "/writing" },
};

export default function WritingIndexPage() {
  const posts = getPosts();
  // With no posts the section, nav link and this index all disappear.
  if (!posts.length) notFound();

  return (
    <div className="container-site pb-24 pt-36 lg:pb-40 lg:pt-48">
      <p className="text-mono-sm text-muted">Writing</p>
      <h1 className="text-display-lg mt-6">
        Notes &amp; <em className="display-italic">essays</em>
      </h1>
      <p className="text-body-lg measure mt-6 text-muted">
        On design, engineering and the details in between.{" "}
        <a href="/writing/rss.xml" className="link text-text">
          RSS
        </a>
      </p>
      <PostIndex posts={posts} />
    </div>
  );
}
