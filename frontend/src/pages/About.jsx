import { Link } from 'react-router-dom';
import PublicPageShell from '../components/PublicPageShell';
import { usePageSeo } from '../utils/seo';

export default function About() {
  usePageSeo({
    title: 'About AI Commerce Suite',
    description:
      'AI Commerce Suite helps ecommerce sellers generate SEO product titles, descriptions, meta tags, translations, and schema for Shopify, WooCommerce, and custom shops.',
    path: '/about',
  });

  return (
    <PublicPageShell>
      <h1 className="mb-3">About AI Commerce Suite</h1>
      <p className="lead text-muted">
        We build AI tools that help ecommerce sellers ship better product SEO content faster.
      </p>
      <p>
        AI Commerce Suite generates product titles, descriptions, meta tags, translations, and schema
        markup for Shopify, WooCommerce, and custom web shops. Sellers can use the web toolkit, bulk
        CSV/Excel workflows, or the Shopify app inside Shopify Admin.
      </p>
      <p>
        We offer a free plan with no credit card required, plus Pro for unlimited generations and store
        SEO overview.
      </p>
      <p className="mb-0">
        Questions? Visit <Link to="/contact">Contact</Link> or email{' '}
        <a href="mailto:hello@aiecommercesuite.com">hello@aiecommercesuite.com</a>.
      </p>
    </PublicPageShell>
  );
}
