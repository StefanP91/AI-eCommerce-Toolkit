import { useEffect } from 'react';

const SITE_ORIGIN = 'https://aiecommercesuite.com';
const DEFAULT_TITLE = 'AI Commerce Suite - AI Tools for eCommerce Sellers';
const DEFAULT_DESCRIPTION =
  'AI Commerce Suite helps eCommerce sellers create SEO-optimized product descriptions, titles, meta tags, translations, and schema markup in seconds. Built for Shopify, WooCommerce, BigCommerce, and more.';

function upsertMeta(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function removeMeta(attr, key) {
  document.head.querySelector(`meta[${attr}="${key}"]`)?.remove();
}

/**
 * Set document title + meta/OG/canonical for the current public page.
 * Restores homepage defaults on unmount so SPA navigations do not leak tags.
 */
const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/og-image.png`;

export function usePageSeo({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  type = 'website',
  publishedTime,
  modifiedTime,
} = {}) {
  useEffect(() => {
    const fullTitle = title || DEFAULT_TITLE;
    const fullDescription = description || DEFAULT_DESCRIPTION;
    const canonical = `${SITE_ORIGIN}${path || '/'}`;
    const ogType = type === 'article' ? 'article' : 'website';

    document.title = fullTitle;
    upsertMeta('name', 'description', fullDescription);
    upsertLink('canonical', canonical);

    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', fullDescription);
    upsertMeta('property', 'og:url', canonical);
    upsertMeta('property', 'og:image', image);
    upsertMeta('property', 'og:image:width', '1200');
    upsertMeta('property', 'og:image:height', '630');
    upsertMeta('property', 'og:type', ogType);

    if (ogType === 'article') {
      if (publishedTime) upsertMeta('property', 'article:published_time', publishedTime);
      if (modifiedTime) upsertMeta('property', 'article:modified_time', modifiedTime);
    } else {
      removeMeta('property', 'article:published_time');
      removeMeta('property', 'article:modified_time');
    }

    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', fullDescription);
    upsertMeta('name', 'twitter:image', image);

    return () => {
      document.title = DEFAULT_TITLE;
      upsertMeta('name', 'description', DEFAULT_DESCRIPTION);
      upsertLink('canonical', `${SITE_ORIGIN}/`);
      upsertMeta('property', 'og:title', DEFAULT_TITLE);
      upsertMeta('property', 'og:description', DEFAULT_DESCRIPTION);
      upsertMeta('property', 'og:url', `${SITE_ORIGIN}/`);
      upsertMeta('property', 'og:image', DEFAULT_OG_IMAGE);
      upsertMeta('property', 'og:image:width', '1200');
      upsertMeta('property', 'og:image:height', '630');
      upsertMeta('property', 'og:type', 'website');
      removeMeta('property', 'article:published_time');
      removeMeta('property', 'article:modified_time');
      upsertMeta('name', 'twitter:title', DEFAULT_TITLE);
      upsertMeta('name', 'twitter:description', DEFAULT_DESCRIPTION);
      upsertMeta('name', 'twitter:image', DEFAULT_OG_IMAGE);
    };
  }, [title, description, path, image, type, publishedTime, modifiedTime]);
}

export { SITE_ORIGIN };
