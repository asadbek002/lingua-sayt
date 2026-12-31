import { getPublishedPosts } from "@/lib/services/blogService";
import LatestPostsSection from "./blog/LatestPostsSection";

// How many recent posts to hand to the client: it keeps the three newest that exist in the visitor's language
// (English lists only translated posts), so it needs more than three to choose from.
const CANDIDATES = 24;

// Server component: the newest published posts; hidden while the blog is empty.
export default async function LatestPosts() {
  const posts = await getPublishedPosts(CANDIDATES);
  if (posts.length === 0) return null;
  return <LatestPostsSection posts={posts} />;
}
