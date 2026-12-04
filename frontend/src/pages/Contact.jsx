import { Link } from 'react-router-dom';
import PublicPageShell from '../components/PublicPageShell';
import { usePageSeo } from '../utils/seo';

export default function Contact() {
  usePageSeo({
    title: 'Contact AI Commerce Suite',
    description:
      'Contact AI Commerce Suite at hello@aiecommercesuite.com for product questions, support, and partnerships.',
    path: '/contact',
  });

  return (
    <PublicPageShell>
      <h1 className="mb-3">Contact</h1>
      <p className="lead text-muted">
        Reach the AI Commerce Suite team by email. We usually reply within 1–2 business days.
      </p>
      <p>
        Email:{' '}
        <a href="mailto:hello@aiecommercesuite.com">hello@aiecommercesuite.com</a>
      </p>
      <p>
        For product details see <Link to="/about">About</Link>,{' '}
        <Link to="/pricing">Pricing</Link>, or the{' '}
        <Link to="/tools">SEO tools</Link> hub.
      </p>
      <p className="mb-0">
        Legal: <Link to="/privacy">Privacy Policy</Link> · <Link to="/terms">Terms of Service</Link>
      </p>
    </PublicPageShell>
  );
}
