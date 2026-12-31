"use client";

import { useLocale } from "@/i18n/LocaleContext";
import { pickContent, postsForLocale, type PublicPost } from "@/lib/blogLocale";
import PostCard from "./PostCard";

// Blog list in the visitor's language. Uzbek falls back to Russian for posts that are not translated yet;
// English lists only posts that have an English version (see STRICT_LIST_LOCALES).
export default function BlogIndex({ posts }: { posts: PublicPost[] }) {
  const { t, locale } = useLocale();
  const shown = postsForLocale(posts, locale);

  return (
    <>
      <section className="py-[var(--section-gap-s)] border-b border-rule">
        <div className="container max-w-4xl">
          <p className="small">{t.blog.badge}</p>
          <h1 className="mt-2 text-ink">{t.blog.title}</h1>
          <p className="lead mt-4 text-ink-2">{t.blog.subtitle}</p>
        </div>
      </section>

      <section className="py-[var(--section-gap-s)]">
        <div className="container max-w-4xl">
          {shown.length === 0 ? (
            <p className="text-ink-2 py-10">{t.blog.empty}</p>
          ) : (
            <ul className="grid sm:grid-cols-2 gap-x-8">
              {shown.map((post) => (
                <PostCard
                  key={post.slug}
                  slug={post.slug}
                  content={pickContent(post, locale)}
                  publishedAt={post.publishedAt}
                  dateLocale={t.blog.dateLocale}
                  as="h2"
                />
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
