import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button, Card, Col, Form, Row, Spinner } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import {
  buildLandingDemoSample,
  hasUsedLandingDemo,
  loadLandingDemoResult,
  markLandingDemoUsed,
} from '../utils/landingDemo';

export default function LandingTryDemo({ onOpenRegister }) {
  const { user } = useAuth();
  const [productName, setProductName] = useState('');
  const [used, setUsed] = useState(() => hasUsedLandingDemo());
  const [result, setResult] = useState(() => loadLandingDemoResult());
  const [error, setError] = useState('');
  const [generating, setGenerating] = useState(false);

  const handleGenerate = (e) => {
    e.preventDefault();
    setError('');

    if (user) {
      return;
    }

    if (used) {
      setError('You already used your 1 free sample. Create a free account to continue.');
      return;
    }

    const name = productName.trim();
    if (name.length < 2) {
      setError('Enter a product name to generate a sample.');
      return;
    }

    setGenerating(true);
    // Short delay so the interaction feels intentional (still no AI).
    window.setTimeout(() => {
      const sample = buildLandingDemoSample(name);
      markLandingDemoUsed(sample);
      setResult(sample);
      setUsed(true);
      setGenerating(false);
    }, 450);
  };

  if (user) {
    return (
      <Card className="border-0 shadow-sm">
        <Card.Body className="p-4 p-md-5 text-center">
          <h3 className="h5 mb-2">You&apos;re already signed in</h3>
          <p className="text-muted mb-4">
            Use the real AI Generator for live product SEO content - not the homepage sample.
          </p>
          <Button as={Link} to="/generator" variant="primary">
            Open AI Generator
          </Button>
        </Card.Body>
      </Card>
    );
  }

  return (
    <Row className="g-4 align-items-start">
      <Col lg={5}>
        <Card className="border-0 shadow-sm h-100">
          <Card.Body className="p-4">
            <Form onSubmit={handleGenerate}>
              <Form.Group className="mb-3">
                <Form.Label>Product name</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="e.g. Wireless Noise-Cancelling Headphones"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  disabled={used || generating}
                  maxLength={120}
                />
              </Form.Group>

              {error && (
                <Alert variant="warning" className="py-2 small">
                  {error}
                </Alert>
              )}

              {used ? (
                <Button
                  type="button"
                  variant="primary"
                  className="w-100"
                  onClick={() => onOpenRegister('free')}
                >
                  Create free account to continue
                </Button>
              ) : (
                <Button type="submit" variant="primary" className="w-100" disabled={generating}>
                  {generating ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      Generating sample…
                    </>
                  ) : (
                    'Generate sample'
                  )}
                </Button>
              )}

              <p className="small text-muted mb-0 mt-3">
                1 free sample · No AI · Sign up for real generations
              </p>
            </Form>
          </Card.Body>
        </Card>
      </Col>

      <Col lg={7}>
        {result ? (
          <Card className="border-0 shadow-sm landing-preview-card h-100">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                <div>
                  <small className="text-muted text-uppercase fw-semibold">Sample output</small>
                  <h3 className="h5 mt-1 mb-0">{result.productName}</h3>
                </div>
                <div className="landing-preview-score mb-0">
                  <span className="landing-score-circle">{result.seoScore}</span>
                </div>
              </div>

              <div className="mb-3">
                <strong className="d-block small text-muted mb-1">SEO title</strong>
                <p className="mb-0">{result.seoTitle}</p>
              </div>
              <div className="mb-3">
                <strong className="d-block small text-muted mb-1">Description</strong>
                <p className="mb-0 text-muted">{result.description}</p>
              </div>
              <div className="mb-3">
                <strong className="d-block small text-muted mb-1">Meta title</strong>
                <p className="mb-0">{result.metaTitle}</p>
              </div>
              <div className="mb-3">
                <strong className="d-block small text-muted mb-1">Meta description</strong>
                <p className="mb-0 text-muted">{result.metaDescription}</p>
              </div>
              <div className="mb-4">
                <strong className="d-block small text-muted mb-1">Bullets</strong>
                <ul className="mb-0 ps-3">
                  {result.bullets.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <Button variant="outline-primary" onClick={() => onOpenRegister('free')}>
                Create free account to save &amp; export
              </Button>
            </Card.Body>
          </Card>
        ) : (
          <Card className="border-0 shadow-sm h-100 bg-light">
            <Card.Body className="p-4 d-flex align-items-center justify-content-center text-center">
              <div>
                <p className="text-muted mb-0">
                  Enter a product name and generate your 1 free sample. No account required for this try.
                </p>
              </div>
            </Card.Body>
          </Card>
        )}
      </Col>
    </Row>
  );
}
