import { useLayoutEffect, useState, type ComponentType } from 'react';
import { ArrowRight, Calendar, ChevronDown } from 'lucide-react';
import {
  BLOG_INDEX_PATH,
  getBlogPath,
  getBlogPostsSorted,
  type BlogPost,
} from '@/lib/blog-posts';
import { navigateTo, scrollToTop } from '@/lib/navigation';
import { ResponsiveImage } from '@/components/ResponsiveImage';
import {
  buildBreadcrumbSchema,
  SITE_NAME,
  SITE_URL,
  useSeo,
} from '@/lib/seo';

const POSTS_PER_PAGE = 12;

type TagFilter = 'osszes' | 'masszazs' | 'egyeb';

const TAG_LABELS: Record<TagFilter, string> = {
  osszes: 'Összes',
  masszazs: 'Masszázs',
  egyeb: 'Egyéb kezelések',
};

type BlogIndexPageProps = {
  Navigation: ComponentType;
  Footer: ComponentType;
};

function formatHuDate(iso: string): string {
  try {
    return new Date(iso + 'T12:00:00').toLocaleDateString('hu-HU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}

function matchesFilter(post: BlogPost, filter: TagFilter): boolean {
  if (filter === 'osszes') return true;
  if (filter === 'masszazs') return post.tag === 'masszazs' || !post.tag;
  // egyeb = kineziologia, bemer, nyirokmasszazs, etc.
  return !!post.tag && post.tag !== 'masszazs';
}

function goTo(slug: string, e: React.MouseEvent) {
  e.preventDefault();
  navigateTo(getBlogPath(slug));
}

function CardLink({ slug, children, className, style }: { slug: string; children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <a href={getBlogPath(slug)} onClick={(e) => goTo(slug, e)} className={className} style={style}>
      {children}
    </a>
  );
}

/** Large featured card — first post */
function FeaturedCard({ post }: { post: BlogPost }) {
  return (
    <article className="group bg-white rounded-3xl border border-[#E8D4C0]/60 overflow-hidden shadow-warm hover:border-[#D4854A]/30 hover:shadow-md transition-all">
      <div className="flex flex-col lg:flex-row">
        <CardLink
          slug={post.slug}
          className="relative block shrink-0 overflow-hidden bg-[#F5E6D8] lg:w-[55%]"
          style={{ aspectRatio: '16 / 9' } as React.CSSProperties}
        >
          <ResponsiveImage
            src={post.image}
            alt={post.title}
            fill
            className="transition-transform duration-300 group-hover:scale-[1.03]"
            sizes="(max-width: 1024px) 100vw, 55vw"
          />
          <span className="absolute top-4 left-4 bg-[#D4854A] text-white text-xs font-bold px-3 py-1 rounded-full">
            Legújabb
          </span>
        </CardLink>

        <div className="flex flex-col justify-center p-7 lg:p-10 lg:w-[45%]">
          <p className="text-xs text-[#9C7B63] flex items-center gap-1.5 mb-3">
            <Calendar className="w-3.5 h-3.5 text-[#D4854A] shrink-0" />
            {formatHuDate(post.date)}
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-[#4A3F35] leading-snug mb-3">
            <CardLink slug={post.slug} className="hover:text-[#D4854A] transition-colors">
              {post.title}
            </CardLink>
          </h2>
          <p className="text-sm text-[#635241] leading-relaxed mb-5 line-clamp-3">
            {post.excerpt}
          </p>
          <CardLink
            slug={post.slug}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D4854A] hover:text-[#B87333] transition-colors"
          >
            Tovább olvasom <ArrowRight className="w-4 h-4" />
          </CardLink>
        </div>
      </div>
    </article>
  );
}

/** Standard grid card */
function GridCard({ post }: { post: BlogPost }) {
  return (
    <article className="group bg-white rounded-2xl border border-[#E8D4C0]/60 overflow-hidden shadow-warm hover:border-[#D4854A]/30 hover:shadow-md transition-all flex flex-col">
      <CardLink
        slug={post.slug}
        className="relative block shrink-0 overflow-hidden bg-[#F5E6D8]"
        style={{ aspectRatio: '16 / 10' } as React.CSSProperties}
      >
        <ResponsiveImage
          src={post.image}
          alt={post.title}
          fill
          className="transition-transform duration-300 group-hover:scale-[1.03]"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      </CardLink>

      <div className="p-5 flex flex-col flex-1">
        <p className="text-xs text-[#9C7B63] flex items-center gap-1.5 mb-2">
          <Calendar className="w-3 h-3 text-[#D4854A] shrink-0" />
          {formatHuDate(post.date)}
        </p>
        <h2 className="text-base font-bold text-[#4A3F35] leading-snug mb-2 line-clamp-2 flex-1">
          <CardLink slug={post.slug} className="hover:text-[#D4854A] transition-colors">
            {post.title}
          </CardLink>
        </h2>
        <p className="text-xs text-[#7C6555] leading-relaxed line-clamp-2 mb-4">
          {post.excerpt}
        </p>
        <CardLink
          slug={post.slug}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#D4854A] hover:text-[#B87333] transition-colors mt-auto"
        >
          Tovább olvasom <ArrowRight className="w-3.5 h-3.5" />
        </CardLink>
      </div>
    </article>
  );
}

export function BlogIndexPage({ Navigation, Footer }: BlogIndexPageProps) {
  const allPosts = getBlogPostsSorted();
  const [activeTag, setActiveTag] = useState<TagFilter>('osszes');
  const [visibleCount, setVisibleCount] = useState(POSTS_PER_PAGE);

  const filtered = allPosts.filter((p) => matchesFilter(p, activeTag));
  const featured = filtered[0];
  const rest = filtered.slice(1, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const canonical = `${SITE_URL}${BLOG_INDEX_PATH}`;

  useLayoutEffect(() => {
    scrollToTop();
    requestAnimationFrame(scrollToTop);
  }, []);

  useSeo({
    title: `Blog | Masszázs Dunakeszin – ${SITE_NAME}`,
    description:
      'Masszázs Dunakeszin blog: kezelésútmutatók, frissítő és nyirokmasszázs, foglalási tippek, testi-lelki feltöltődés az Angyali Szalonban.',
    canonical,
    jsonLd: [
      buildBreadcrumbSchema([
        { name: 'Főoldal', url: `${SITE_URL}/` },
        { name: 'Blog', url: canonical },
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: `${SITE_NAME} Blog`,
        url: canonical,
        description: 'Cikkek masszázsról, kezelésekről és a testi-lelki feltöltődésről Dunakeszin.',
        blogPost: allPosts.map((post) => ({
          '@type': 'BlogPosting',
          headline: post.title,
          url: `${SITE_URL}${getBlogPath(post.slug)}`,
          datePublished: post.date,
          description: post.excerpt,
        })),
      },
    ],
  });

  function handleFilterChange(tag: TagFilter) {
    setActiveTag(tag);
    setVisibleCount(POSTS_PER_PAGE);
  }

  return (
    <div className="min-h-screen bg-[#FFFBF7]">
      <Navigation />

      {/* Header */}
      <section className="pt-28 pb-10 bg-gradient-hero">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="text-sm text-[#635241] mb-5" aria-label="Breadcrumb">
            <a
              href="/"
              onClick={(e) => { e.preventDefault(); navigateTo('/'); }}
              className="hover:text-[#D4854A] transition-colors"
            >
              Főoldal
            </a>
            <span className="mx-2 opacity-50">/</span>
            <span className="text-[#4A3F35] font-medium">Blog</span>
          </nav>
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-[#4A3F35] mb-2">
                Blog
              </h1>
              <p className="text-[#635241] max-w-2xl">
                Kezelésekről, masszázsról és a testi-lelki feltöltődésről — Makra Edina Angyali Szalonjából.
              </p>
            </div>
            <p className="text-sm text-[#9C7B63] shrink-0">
              {filtered.length} cikk
            </p>
          </div>
        </div>
      </section>

      <main className="py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Filter */}
          <div className="flex flex-wrap gap-2 mb-10" role="group" aria-label="Kategória szűrő">
            {(Object.keys(TAG_LABELS) as TagFilter[]).map((tag) => {
              const count = allPosts.filter((p) => matchesFilter(p, tag)).length;
              return (
                <button
                  key={tag}
                  onClick={() => handleFilterChange(tag)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all border ${
                    activeTag === tag
                      ? 'bg-[#D4854A] text-white border-[#D4854A] shadow-sm'
                      : 'bg-white text-[#635241] border-[#E8D4C0] hover:border-[#D4854A] hover:text-[#D4854A]'
                  }`}
                >
                  {TAG_LABELS[tag]}
                  {tag !== 'osszes' && (
                    <span className={`ml-1.5 text-xs ${activeTag === tag ? 'opacity-80' : 'opacity-60'}`}>
                      ({count})
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <p className="text-center text-[#635241] py-16">Nincs cikk ebben a kategóriában.</p>
          )}

          {/* Featured post */}
          {featured && (
            <div className="mb-8">
              <FeaturedCard post={featured} />
            </div>
          )}

          {/* Grid */}
          {rest.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {rest.map((post) => (
                <GridCard key={post.slug} post={post} />
              ))}
            </div>
          )}

          {/* Load more */}
          {hasMore && (
            <div className="flex justify-center mt-12">
              <button
                onClick={() => setVisibleCount((n) => n + POSTS_PER_PAGE)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#E8D4C0] bg-white text-sm font-semibold text-[#635241] hover:border-[#D4854A] hover:text-[#D4854A] transition-all shadow-sm"
              >
                <ChevronDown className="w-4 h-4" />
                Következő {Math.min(POSTS_PER_PAGE, filtered.length - visibleCount)} cikk
              </button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
