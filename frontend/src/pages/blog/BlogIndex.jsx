import { useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from 'react-bootstrap';
import PublicPageShell from '../../components/PublicPageShell';
import { usePageSeo, SITE_ORIGIN } from '../../utils/seo';
import { BLOG_POSTS } from '../../content/blogPosts';

const PAGE_SIZE = 5;

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function BlogIndex() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedPage = Math.max(1, Number(searchParams.get('page') || 1) || 1);

  usePageSeo({
    title: 'Ecommerce SEO Blog | AI Commerce Suite',
    description:
      'Guides on product descriptions, AI SEO tools, meta titles, schema markup, and catalog optimization for Shopify, WooCommerce, and other ecommerce platforms.',
    path: '/blog',
  });

  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'blog-index-jsonld';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: SITE_ORIGIN,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Blog',
          item: `${SITE_ORIGIN}/blog`,
        },
      ],
    });
    document.head.appendChild(script);
    return () => script.remove();
  }, []);

  const totalPages = Math.max(1, Math.ceil(BLOG_POSTS.length / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);

  const posts = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return BLOG_POSTS.slice(start, start + PAGE_SIZE);
  }, [page]);

  const goToPage = (nextPage) => {
    const safe = Math.min(Math.max(1, nextPage), totalPages);
    if (safe === 1) {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ page: String(safe) }, { replace: true });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <PublicPageShell maxWidth={840}>
      <header className="blog-index-header mb-4">
        <p className="text-muted small mb-2">Blog</p>
        <h1 className="h2 mb-2">Ecommerce SEO guides</h1>
        <p className="text-muted mb-0">
          Practical articles on product copy, SEO, and AI workflows for Shopify, WooCommerce, and other ecommerce platforms — with free tools you can try immediately.
        </p>
      </header>

      <div className="blog-post-list">
        {posts.map((post) => (
          <article key={post.slug} className="blog-post-card blog-post-card-row">
            {post.coverImage && (
              <Link to={`/blog/${post.slug}`} className="blog-post-card-media" aria-label={post.title}>
                <img src={post.coverImage} alt={post.coverAlt || post.title} loading="lazy" />
              </Link>
            )}
            <div className="blog-post-card-body">
              <div className="d-flex flex-wrap gap-2 small text-muted mb-2">
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                <span aria-hidden="true">·</span>
                <span>{post.readMinutes} min read</span>
              </div>
              <h2 className="h5 mb-2">
                <Link to={`/blog/${post.slug}`} className="blog-post-card-title">
                  {post.title}
                </Link>
              </h2>
              <p className="text-muted mb-3 blog-post-card-excerpt">{post.description}</p>
              <Link to={`/blog/${post.slug}`} className="fw-semibold">
                Read guide →
              </Link>
            </div>
          </article>
        ))}
      </div>

      {totalPages > 1 && (
        <nav className="blog-pagination mt-4" aria-label="Blog pagination">
          <Button
            variant="outline-secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => goToPage(page - 1)}
          >
            Previous
          </Button>
          <div className="blog-pagination-pages">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                className={`blog-pagination-page${pageNum === page ? ' is-active' : ''}`}
                onClick={() => goToPage(pageNum)}
                aria-current={pageNum === page ? 'page' : undefined}
              >
                {pageNum}
              </button>
            ))}
          </div>
          <Button
            variant="outline-secondary"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => goToPage(page + 1)}
          >
            Next
          </Button>
        </nav>
      )}

      {totalPages === 1 && (
        <p className="small text-muted mt-4 mb-0">
          Showing {posts.length} guide{posts.length === 1 ? '' : 's'}.
        </p>
      )}
    </PublicPageShell>
  );
}
