import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, Col, Row, Accordion } from 'react-bootstrap';
import PublicPageShell from '../../components/PublicPageShell';
import BeforeAfterCompare from '../../components/BeforeAfterCompare';
import { usePageSeo } from '../../utils/seo';

const PATH = '/tools/shopify-product-description-generator';

const BENEFITS = [
  'SEO product titles tuned for Shopify search and Google',
  'Long-form descriptions and short blurbs ready to paste',
  'Meta title, meta description, and image alt text',
  'Bullet features, benefits, FAQs, and keywords',
  'Export to CSV, Excel, or JSON for bulk workflows',
];

const STEPS = [
  {
    title: 'Add your product',
    text: 'Paste a Shopify product URL, enter a product name, or fill in a few details manually.',
  },
  {
    title: 'Generate with AI',
    text: 'Get a full Shopify-ready listing: title, description, SEO meta, bullets, and FAQs in seconds.',
  },
  {
    title: 'Copy or export',
    text: 'Paste into Shopify Admin, save as a project, or export for bulk catalog updates.',
  },
];

const FAQS = [
  {
    q: 'Is this Shopify product description generator free?',
    a: 'Yes. You can start on the Free plan with daily AI generations — no credit card required. Upgrade to Pro when you need unlimited usage or store SEO overview tools.',
  },
  {
    q: 'Does it work with my existing Shopify store?',
    a: 'Yes. Generate content here and paste it into Shopify, or use our Shopify app and Store Overview tools for deeper catalog workflows.',
  },
  {
    q: 'What content do I get for each product?',
    a: 'An SEO title, product description, short description, features, benefits, meta title, meta description, alt text, keywords, tags, and FAQs.',
  },
  {
    q: 'Can I optimize many Shopify products at once?',
    a: 'Yes. Use Bulk Upload with a CSV or Excel file (up to 100 rows) to generate optimized content for multiple products in one run.',
  },
  {
    q: 'Will this improve my Shopify SEO?',
    a: 'It helps you ship stronger on-page SEO: clearer titles, richer descriptions, meta tags, and schema-ready content. Ranking still depends on your niche, links, and competition.',
  },
];

export default function ShopifyProductDescriptionGenerator() {
  usePageSeo({
    title: 'Shopify Product Description Generator (AI) — AI Commerce Suite',
    description:
      'Generate SEO-optimized Shopify product descriptions, titles, meta tags, and FAQs in seconds. Free AI product description generator for Shopify sellers.',
    path: PATH,
  });

  useEffect(() => {
    const nodes = [
      {
        id: 'ld-shopify-generator',
        data: {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: 'Shopify Product Description Generator',
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Web',
          url: `https://aiecommercesuite.com${PATH}`,
          description:
            'AI tool that generates SEO-optimized Shopify product descriptions, titles, meta tags, and FAQs.',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
          provider: {
            '@type': 'Organization',
            name: 'AI Commerce Suite',
            url: 'https://aiecommercesuite.com',
          },
        },
      },
      {
        id: 'ld-shopify-generator-faq',
        data: {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: FAQS.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a,
            },
          })),
        },
      },
    ];

    const created = nodes.map(({ id, data }) => {
      document.getElementById(id)?.remove();
      const el = document.createElement('script');
      el.type = 'application/ld+json';
      el.id = id;
      el.text = JSON.stringify(data);
      document.head.appendChild(el);
      return el;
    });

    return () => created.forEach((el) => el.remove());
  }, []);

  return (
    <PublicPageShell maxWidth={960}>
      <p className="text-muted small mb-2">
        <Link to="/">Home</Link>
        {' / '}
        <span>Tools</span>
        {' / '}
        <span>Shopify Product Description Generator</span>
      </p>

      <h1 className="mb-3">Shopify Product Description Generator</h1>
      <p className="lead text-muted mb-4">
        Stop rewriting the same thin Shopify listings by hand. Generate SEO-ready product titles,
        descriptions, meta tags, and FAQs with AI — then paste them into your store in minutes.
      </p>

      <div className="d-flex flex-wrap gap-2 mb-5">
        <Button as={Link} to="/register?plan=free" variant="primary" size="lg">
          Start free
        </Button>
        <Button as={Link} to="/pricing" variant="outline-secondary" size="lg">
          See pricing
        </Button>
      </div>

      <Card className="border-0 shadow-sm mb-5">
        <Card.Body className="p-4">
          <h2 className="h4 mb-3">What you get</h2>
          <ul className="mb-0">
            {BENEFITS.map((item) => (
              <li key={item} className="mb-2">{item}</li>
            ))}
          </ul>
        </Card.Body>
      </Card>

      <section className="mb-5">
        <h2 className="h4 mb-3">See the difference</h2>
        <p className="text-muted mb-4">
          Weak Shopify copy vs. AI-optimized listing content you can generate with AI Commerce Suite.
        </p>
        <BeforeAfterCompare />
      </section>

      <section className="mb-5">
        <h2 className="h4 mb-4">How it works</h2>
        <Row className="g-3">
          {STEPS.map((step, index) => (
            <Col md={4} key={step.title}>
              <Card className="border-0 shadow-sm h-100">
                <Card.Body className="p-4">
                  <div className="text-primary fw-bold mb-2">Step {index + 1}</div>
                  <h3 className="h5">{step.title}</h3>
                  <p className="text-muted mb-0">{step.text}</p>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </section>

      <Card className="border-0 shadow-sm mb-5 bg-primary text-white">
        <Card.Body className="p-4 p-md-5 text-center">
          <h2 className="h4 mb-3">Ready to write better Shopify product pages?</h2>
          <p className="mb-4 opacity-75">
            Create a free account and generate your first SEO product description in under a minute.
          </p>
          <Button as={Link} to="/register?plan=free" variant="light" size="lg" className="fw-semibold">
            Create free account
          </Button>
        </Card.Body>
      </Card>

      <section className="mb-5">
        <h2 className="h4 mb-3">Frequently asked questions</h2>
        <Accordion>
          {FAQS.map((item, index) => (
            <Accordion.Item eventKey={String(index)} key={item.q}>
              <Accordion.Header>{item.q}</Accordion.Header>
              <Accordion.Body>{item.a}</Accordion.Body>
            </Accordion.Item>
          ))}
        </Accordion>
      </section>

      <p className="text-muted small mb-0">
        Related: <Link to="/pricing">Pricing</Link>
        {' · '}
        <Link to="/">AI Commerce Suite homepage</Link>
      </p>
    </PublicPageShell>
  );
}
