import Link from "next/link";
import type { BlogContent } from "@/lib/blogLocale";

// One post in a list: a ruled entry with the date, the title and the summary.
export default function PostCard({
  slug,
  content,
  publishedAt,
  dateLocale,
  as: Heading = "h3",
}: {
  slug: string;
  content: BlogContent;
  publishedAt: string | null;
  dateLocale: string;
  as?: "h2" | "h3";
}) {
  return (
    <li className="border-t border-rule">
      <Link href={`/blog/${encodeURIComponent(slug)}`} className="group flex h-full flex-col gap-3 py-6">
        {publishedAt && (
          <time dateTime={publishedAt} className="small num">
            {new Date(publishedAt).toLocaleDateString(dateLocale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}
          </time>
        )}
        <Heading className="!text-[clamp(1.25rem,0.6vw+1rem,1.5rem)] leading-snug text-ink group-hover:text-accent transition-colors">
          {content.title}
        </Heading>
        {content.description && <p className="text-ink-2 leading-relaxed line-clamp-3">{content.description}</p>}
      </Link>
    </li>
  );
}
