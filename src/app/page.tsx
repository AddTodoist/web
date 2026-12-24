import Container from "@/components/container";
import MoreStories from "@/components/more-stories";
import Installation from "@/components/installation";
import About from "@/components/about";
import { getAllPosts } from "@/lib/api";

export default function HomePage() {
  const allPosts = getAllPosts(["title", "excerpt", "slug"]).flatMap(
    (post) =>
      post.title && post.excerpt && post.slug
        ? [
            {
              slug: post.slug,
              title: post.title,
              excerpt: post.excerpt,
            },
          ]
        : []
  );

  return (
    <Container>
      <About />
      <Installation />
      {allPosts.length > 0 && <MoreStories posts={allPosts} />}
    </Container>
  );
}
