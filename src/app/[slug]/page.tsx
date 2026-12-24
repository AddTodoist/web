import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Container from "@/components/container";
import PostBody from "@/components/post-body";
import { getAllPosts, getPostBySlug } from "@/lib/api";
import markdownToHtml from "@/lib/markdownToHtml";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getAllPosts(["slug"]).flatMap((post) =>
    post.slug ? [{ slug: post.slug }] : []
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug, ["title", "ogImage"]);

  if (!post.title) {
    return {};
  }

  return {
    title: post.title,
    openGraph: {
      images: post.ogImage?.url ? [post.ogImage.url] : undefined,
    },
  };
}

export default async function PostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug, [
    "title",
    "slug",
    "content",
  ]);

  if (!post.slug) {
    notFound();
  }

  const content = await markdownToHtml(post.content || "");

  return (
    <Container>
      <article className="mb-32">
        <h1 className="font-bold text-3xl mb-4">{post.title}</h1>
        <PostBody content={content} />
      </article>
    </Container>
  );
}
