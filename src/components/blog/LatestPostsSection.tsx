"use client";

import Link from "next/link";
import { useLocale } from "@/i18n/LocaleContext";
import { pickContent, postsForLocale, type PublicPost } from "@/lib/blogLocale";
import PostCard from "./PostCard";

const SHOWN = 3;

export default function LatestPostsSection({ posts }: { posts: PublicPost[] }) {
  const { t, locale } = useLocale();
  // English shows only posts written in English; with none the block is left out instead of showing Russian text.
  const shown = postsForLocale(posts, locale).slice(0, SHOWN);
  if (shown.length === 0) return null;

  return (
    <section id="blog" className="py-[var(--section-gap-s)]">
      <div className="container">
        <div className="grid lg:grid-cols-12 gap-x-8 gap-y-4 items-end">
          <div className="lg:col-span-8">
            <p className="small">{t.blog.latestBadge}</p>
            <h2 className="mt-2 text-ink">{t.blog.latestTitle}</h2>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <Link href="/blog" className="btn--plain">
              {t.blog.allPosts}
            </Link>
          </div>
        </div>

        <ul className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8">
          {shown.map((post) => (
            <PostCard
              key={post.slug}
              slug={post.slug}
              content={pickContent(post, locale)}
              publishedAt={post.publishedAt}
              dateLocale={t.blog.dateLocale}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
