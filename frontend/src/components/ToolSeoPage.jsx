import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Accordion, Button, Card, Col, Row } from 'react-bootstrap';
import PublicPageShell from './PublicPageShell';
import BeforeAfterCompare from './BeforeAfterCompare';
import { usePageSeo } from '../utils/seo';

export default function ToolSeoPage({
  path,
  breadcrumb,
  h1,
  title,
  description,
  intro,
  benefits,
  compareIntro,
  showCompare = true,
  steps,
  ctaTitle,
  ctaText,
  faqs,
  relatedLinks = [],
  schemaName,
  schemaDescription,
}) {
  usePageSeo({ title, description, path });

  useEffect(() => {
    const idBase = path.replace(/[^\w-]+/g, '-');
    const nodes = [
      {
        id: `ld-tool${idBase}`,
        data: {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: schemaName || h1,
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Web',
          url: `https://aiecommercesuite.com${path}`,
          description: schemaDescription || description,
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
        id: `ld-faq${idBase}`,
        data: {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((item) => ({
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
  }, [path, h1, description, schemaName, schemaDescription, faqs]);

  return (
    <PublicPageShell maxWidth={960}>
      <p className="text-muted small mb-2">
        <Link to="/">Home</Link>
        {' / '}
        <Link to="/tools">Tools</Link>
        {' / '}
        <span>{breadcrumb || h1}</span>
      </p>

      <h1 className="mb-3">{h1}</h1>
      <p className="lead text-muted mb-4">{intro}</p>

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
            {benefits.map((item) => (
              <li key={item} className="mb-2">{item}</li>
            ))}
          </ul>
        </Card.Body>
      </Card>

      {showCompare && (
        <section className="mb-5">
          <h2 className="h4 mb-3">See the difference</h2>
          <p className="text-muted mb-4">{compareIntro}</p>
          <BeforeAfterCompare />
        </section>
      )}

      <section className="mb-5">
        <h2 className="h4 mb-4">How it works</h2>
        <Row className="g-3">
          {steps.map((step, index) => (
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
          <h2 className="h4 mb-3">{ctaTitle}</h2>
          <p className="mb-4 opacity-75">{ctaText}</p>
          <Button as={Link} to="/register?plan=free" variant="light" size="lg" className="fw-semibold">
            Create free account
          </Button>
        </Card.Body>
      </Card>

      <section className="mb-5">
        <h2 className="h4 mb-3">Frequently asked questions</h2>
        <Accordion>
          {faqs.map((item, index) => (
            <Accordion.Item eventKey={String(index)} key={item.q}>
              <Accordion.Header>{item.q}</Accordion.Header>
              <Accordion.Body>{item.a}</Accordion.Body>
            </Accordion.Item>
          ))}
        </Accordion>
      </section>

      <p className="text-muted small mb-0">
        Related:{' '}
        {relatedLinks.map((link, index) => (
          <span key={link.to}>
            {index > 0 ? ' · ' : null}
            <Link to={link.to}>{link.label}</Link>
          </span>
        ))}
        {relatedLinks.length > 0 ? ' · ' : null}
        <Link to="/pricing">Pricing</Link>
        {' · '}
        <Link to="/">Homepage</Link>
      </p>
    </PublicPageShell>
  );
}
