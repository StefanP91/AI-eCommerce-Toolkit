import { Link } from 'react-router-dom';
import { Button, Card, Col, Row } from 'react-bootstrap';
import PublicPageShell from '../../components/PublicPageShell';
import { usePageSeo } from '../../utils/seo';
import { TOOL_INDEX } from './toolPages';

const PATH = '/tools';

export default function ToolsIndex() {
  usePageSeo({
    title: 'Free Ecommerce SEO Tools — AI Commerce Suite',
    description:
      'Free AI ecommerce SEO tools: Shopify product description generator, WooCommerce SEO tool, bulk product SEO CSV, meta title generator, and product schema markup.',
    path: PATH,
  });

  return (
    <PublicPageShell maxWidth={960}>
      <p className="text-muted small mb-2">
        <Link to="/">Home</Link>
        {' / '}
        <span>Tools</span>
      </p>

      <h1 className="mb-3">Free Ecommerce SEO Tools</h1>
      <p className="lead text-muted mb-4">
        Keyword-focused AI tools for product descriptions, meta tags, bulk CSV SEO, and Product schema —
        built for Shopify, WooCommerce, and growing catalogs.
      </p>

      <div className="d-flex flex-wrap gap-2 mb-5">
        <Button as={Link} to="/register?plan=free" variant="primary" size="lg">
          Start free
        </Button>
        <Button as={Link} to="/pricing" variant="outline-secondary" size="lg">
          See pricing
        </Button>
      </div>

      <Row className="g-3 mb-4">
        {TOOL_INDEX.map((tool) => (
          <Col md={6} key={tool.path}>
            <Card className="border-0 shadow-sm h-100">
              <Card.Body className="p-4 d-flex flex-column">
                <h2 className="h5">
                  <Link to={tool.path} className="text-decoration-none">
                    {tool.title}
                  </Link>
                </h2>
                <p className="text-muted flex-grow-1">{tool.blurb}</p>
                <Button as={Link} to={tool.path} variant="outline-primary" size="sm" className="align-self-start">
                  Open tool page
                </Button>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </PublicPageShell>
  );
}
