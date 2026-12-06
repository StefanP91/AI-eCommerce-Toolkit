import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Button } from 'react-bootstrap';
import PublicPageShell from '../../components/PublicPageShell';
import { usePageSeo, SITE_ORIGIN } from '../../utils/seo';
import { getBlogPost } from '../../content/blogPosts';

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function PostCta({ post }) {
  if (!post.toolPath) return null;
  return (
    <aside className="blog-cta my-4">
      <p className="fw-semibold mb-2">{post.toolLabel || 'Try the free tool'}</p>
      <p className="small text-muted mb-3">
        Generate SEO-ready product titles, descriptions, and meta tags in seconds.
      </p>
      <Button as={Link} to={post.toolPath} variant="primary">
        Open free tool
      </Button>
    </aside>
  );
}

function renderSection(section, post, index) {
  if (section.type === 'h2') {
    return <h2 key={index} className="h4 mt-4 mb-3">{section.text}</h2>;
  }
  if (section.type === 'p') {
    return <p key={index}>{section.text}</p>;
  }
  if (section.type === 'ul') {
    return (
      <ul key={index}>
        {section.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }
  if (section.type === 'ol') {
    return (
      <ol key={index}>
        {section.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
    );
  }
  if (section.type === 'image') {
    return (
      <figure key={index} className="blog-inline-figure">
        <img src={section.src} alt={section.alt || ''} loading="lazy" />
        {section.caption && <figcaption>{section.caption}</figcaption>}
      </figure>
    );
  }
  if (section.type === 'cta') {
    return <PostCta key={index} post={post} />;
  }
  return null;
}

function upsertJsonLd(id, data) {
  let script = document.getElementById(id);
  if (!script) {
    script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = id;
    document.head.appendChild(script);
  }
  script.text = JSON.stringify(data);
  return script;
}

export default function BlogPost() {
  const { slug } = useParams();
  const post = getBlogPost(slug);
  const postUrl = post ? `${SITE_ORIGIN}/blog/${post.slug}` : `${SITE_ORIGIN}/blog`;

  usePageSeo({
    title: post ? `${post.title} | AI Commerce Suite` : 'Article not found',
    description: post?.description,
    path: post ? `/blog/${post.slug}` : '/blog',
    image: post?.coverImage ? `${SITE_ORIGIN}${post.coverImage}` : undefined,
    type: 'article',
    publishedTime: post?.date,
    modifiedTime: post?.updated || post?.date,
  });

  useEffect(() => {
    if (!post) return undefined;

    const articleScript = upsertJsonLd('blog-article-jsonld', {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.description,
      image: post.coverImage ? `${SITE_ORIGIN}${post.coverImage}` : undefined,
      datePublished: post.date,
      dateModified: post.updated || post.date,
      author: {
        '@type': 'Organization',
        name: 'AI Commerce Suite',
        url: SITE_ORIGIN,
      },
      publisher: {
        '@type': 'Organization',
        name: 'AI Commerce Suite',
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_ORIGIN}/logo.png`,
        },
      },
      mainEntityOfPage: postUrl,
    });

    const breadcrumbScript = upsertJsonLd('blog-breadcrumb-jsonld', {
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
        {
          '@type': 'ListItem',
          position: 3,
          name: post.title,
          item: postUrl,
        },
      ],
    });

    return () => {
      articleScript.remove();
      breadcrumbScript.remove();
    };
  }, [post, postUrl]);

  if (!post) {
    return <Navigate to="/blog" replace />;
  }

  return (
    <PublicPageShell maxWidth={760}>
      <nav className="small mb-3" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span className="text-muted mx-2">/</span>
        <Link to="/blog">Blog</Link>
        <span className="text-muted mx-2">/</span>
        <span className="text-muted">{post.tags?.[0] || 'Guide'}</span>
      </nav>

      <article className="blog-article">
        <header className="mb-4">
          <h1 className="h2 mb-3">{post.title}</h1>
          <div className="d-flex flex-wrap gap-2 small text-muted mb-3">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span aria-hidden="true">·</span>
            <span>{post.readMinutes} min read</span>
          </div>
          {post.coverImage && (
            <figure className="blog-article-cover mb-0">
              <img src={post.coverImage} alt={post.coverAlt || post.title} />
            </figure>
          )}
        </header>

        <div className="blog-article-body">
          {post.sections.map((section, index) => renderSection(section, post, index))}
        </div>

        <footer className="border-top pt-4 mt-5">
          <p className="mb-2 fw-semibold">Related free tools</p>
          <div className="d-flex flex-wrap gap-3">
            {post.toolPath && (
              <Link to={post.toolPath}>{post.toolLabel || 'Open related tool'}</Link>
            )}
            <Link to="/tools">All SEO tools</Link>
            <Link to="/blog">More guides</Link>
          </div>
        </footer>
      </article>
    </PublicPageShell>
  );
}
