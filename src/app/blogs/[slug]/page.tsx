import React, { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar } from 'lucide-react';
import AppShell from '@/components/AppShell';
import { Home2Header } from '@/components/Home2Header';
import { Home2Footer } from '@/components/Home2Footer';
import { fetchWpBlogPostBySlug } from '@/lib/wp-posts';
import { ExpertAuthorCard } from '@/components/blog/ExpertAuthorCard';
import { JsonLd } from '@/components/JsonLd';
import { articleGraph, abs } from '@/lib/schema';

export const revalidate = 600;

interface Params {
  slug: string;
}

async function getPost(slug: string) {
  const post = await fetchWpBlogPostBySlug(slug);
  if (!post) notFound();
  return post;
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = await fetchWpBlogPostBySlug(slug).catch(() => null);
  if (!post) return { title: 'Article | Kothari Group' };
  const title = post.seoTitle || `${post.title} | Kothari Group`;
  const description =
    post.seoDescription || post.excerpt.slice(0, 160) || post.title;
  return {
    title,
    description,
    alternates: { canonical: abs(`/blogs/${slug}`) },
  };
}

// Isolate the WP fetch so it cancels cleanly and gets a richer Suspense boundary.
async function Article({ slug }: { slug: string }) {
  const post = await getPost(slug);
  const seoTitle = post.seoTitle || `${post.title} | Kothari Group`;
  const seoDescription = post.seoDescription || post.excerpt.slice(0, 160) || post.title;

  return (
    <>
      <JsonLd
        data={articleGraph({
          path: `/blogs/${post.slug}`,
          pageName: post.title,
          title: seoTitle,
          description: seoDescription,
          imageUrl: post.featuredImage || abs('/heronew.jpg'),
          datePublished: post.date,
          articleType: 'BlogPosting',
          parentName: 'Blogs',
          parentPath: '/blogs',
        })}
      />
      {/* Hero: original blog image with glassy byline card */}
      <div className="w-full bg-[#F5F6F8] pt-20 sm:pt-22">
        <div className="relative">
          {post.featuredImage && (
            <img
              src={post.featuredImage}
              alt={post.title}
              referrerPolicy="no-referrer"
              className="w-full h-auto object-cover"
            />
          )}

          {/* Back to blogs button - top left */}
          <Link
            href="/blogs"
            className="hidden absolute top-4 sm:top-6 left-4 sm:left-6 lg:left-10 sm:inline-flex items-center gap-2 bg-[#1575B3] backdrop-blur-md shadow-lg hover:text-white text-[11px] sm:text-xs font-mono font-semibold tracking-wider uppercase px-4 py-2.5 text-white hover:bg-[#00568f] hover:border-[#1575B3] transition-all duration-300"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Blogs
          </Link>

          {/* Glassy byline card - bottom right */}
          <div className="absolute bottom-4 sm:bottom-6 right-4 sm:right-6 lg:right-10">
            <div className="bg-white/15 backdrop-blur-md border border-white/30 shadow-lg px-2 sm:px-7 py-2 sm:py-5 flex flex-col gap-3.5">

              <div className="flex items-center gap-2 sm:gap-3">
                {post.authorAvatar ? (
                  <img
                    src={post.authorAvatar}
                    alt={post.author}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 sm:w-24 sm:h-24 rounded-full object-cover border border-white/40"
                  />
                ) : (
                  <span className="w-7 h-7 sm:w-10 sm:h-10 rounded-full bg-[#1575B3]/90 text-white flex items-center justify-center text-[10px] sm:text-sm font-semibold uppercase">
                    {post.author
                      .split(/\s+/)
                      .filter(Boolean)
                      .map((w: string) => w[0])
                      .slice(0, 2)
                      .join('')}
                  </span>
                )}
                <div className='flex flex-col gap-1'>
                  <span className="block text-[8px] sm:text-sm font-mono tracking-[0.2em] uppercase text-white/70">
                    Written by
                  </span>
                  <span className="block text-[12px] sm:text-[18px] font-semibold text-white leading-snug">
                    {post.author}
                  </span>
                   <span className="flex items-center gap-2 text-[8px] sm:text-sm font-semibold text-white/70">
                  <Calendar className="w-2 h-2 sm:w-4 sm:h-4 text-white/90" />
                  {post.date}
                </span>
                </div>
                
              </div>

              {/* <div className="pt-3 border-t border-white/20">
                <span className="block text-[6px] sm:text-[10px] font-mono tracking-[0.2em] uppercase text-white/70">
                  Published on
                </span>
                <span className="flex items-center gap-2 text-[8px] sm:text-sm font-semibold text-white">
                  <Calendar className="w-2 h-2 sm:w-4 sm:h-4 text-white/90" />
                  {post.date}
                </span>
              </div> */}
            </div>
          </div>
        </div>
      </div>

      {/* Title / Meta */}
      <div className=" w-full bg-white border-b border-slate-300/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 sm:pt-14 pb-10 sm:pb-12">
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-medium tracking-tighter leading-[1.08] sm:leading-[1.04] m-0 p-0 max-w-7xl text-slate-900">
            {post.title}
          </h1>
        </div>
      </div>

      {/* Article Body */}
      <article className="w-full bg-white py-12 sm:py-16 border-b border-slate-300/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div
            className="wp-blog-content"
            dangerouslySetInnerHTML={{ __html: post.content ?? '' }}
          />

          {/* Expert Voices posts only: author profile card below the article. */}
          {post.isExpertVoice && <ExpertAuthorCard post={post} />}

          <div className="mt-12 pt-8 border-t border-slate-200 flex justify-between items-center gap-4">
            <Link
              href="/blogs"
              className="inline-flex items-center gap-2 text-xs font-mono font-semibold tracking-wider uppercase text-[#1575B3] hover:text-[#0E588A] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to blogs
            </Link>
            <span className="text-xs font-light text-slate-400">Published by {post.author}</span>
          </div>
        </div>
      </article>
    </>
  );
}

export default async function BlogPostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;

  return (
    <AppShell>
      <div className="text-left">
        <Home2Header solid />
        <Suspense
          fallback={
            <div className="min-h-[60vh] bg-white flex items-center justify-center">
              <div className="w-full max-w-7xl px-4 sm:px-8 space-y-4">
                <div className="aspect-[16/9] w-full bg-slate-200 animate-pulse" />
                <div className="h-4 w-32 bg-slate-200 animate-pulse" />
                <div className="h-10 w-full bg-slate-200 animate-pulse" />
                <div className="h-10 w-3/4 bg-slate-200 animate-pulse" />
              </div>
            </div>
          }
        >
          <Article slug={slug} />
        </Suspense>
        <Home2Footer />
      </div>
    </AppShell>
  );
}