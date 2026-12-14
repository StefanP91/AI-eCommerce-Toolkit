import { useEffect, useState, useCallback } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { Accordion, Container, Row, Col, Button, Card, Badge, Modal } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { PLANS } from '../constants/plans';
import LandingNavbar from '../components/LandingNavbar';
import BeforeAfterCompare from '../components/BeforeAfterCompare';
import LandingTryDemo from '../components/LandingTryDemo';
import LoginModal from '../components/auth/LoginModal';
import RegisterModal from '../components/auth/RegisterModal';
import SocialLinks from '../components/SocialLinks';
import { TOOL_INDEX } from './tools/toolPages';
import { usePageSeo } from '../utils/seo';

const APP_SCREENSHOTS = [
  {
    src: '/media/screenshots/dashboard.png',
    title: 'Dashboard',
    caption: 'Credits, recent work, and quick access to every SEO tool.',
  },
  {
    src: '/media/screenshots/generator.png',
    title: 'AI Generator',
    caption: 'Generate titles, descriptions, meta fields, and FAQs in one flow.',
  },
  {
    src: '/media/screenshots/bulk-upload.png',
    title: 'Bulk Upload',
    caption: 'Optimize many products from CSV or Excel, then download results.',
  },
];

const FEATURES = [
  {
    icon: '✨',
    title: 'AI Product Generator',
    description: 'Full descriptions, SEO titles, bullet points, and FAQs from a product name, URL, or manual input.',
  },
  {
    icon: '🛍️',
    title: 'Shopify App Integration',
    description: 'Install our Shopify app and optimize titles, descriptions, and SEO meta directly inside Shopify Admin - no copy-paste needed.',
  },
  {
    icon: '🔍',
    title: 'SEO Audit & Meta Tools',
    description: 'Score product pages, generate meta titles and descriptions, and preview how they look on Google.',
  },
  {
    icon: '🌐',
    title: 'Translator',
    description: 'Localize listings across 12 languages to reach more marketplaces and international buyers.',
  },
  {
    icon: '🖼️',
    title: 'Image Optimizer',
    description: 'AI alt text, filename suggestions, compression, and SEO tips for product images.',
  },
  {
    icon: '{ }',
    title: 'Schema Generator',
    description: 'JSON-LD Product schema markup for rich search results and better visibility.',
  },
  {
    icon: '📤',
    title: 'Bulk Upload & Export',
    description: 'Process up to 100 products from CSV or Excel, then export to TXT, CSV, Excel, or JSON.',
  },
];

const STEPS = [
  { step: '1', title: 'Sign up free', text: 'Create your account in under a minute. No credit card required.' },
  { step: '2', title: 'Add a product', text: 'Enter a name, paste a URL, or fill in details manually.' },
  { step: '3', title: 'Generate & export', text: 'Get SEO-ready content in seconds and export to your store workflow.' },
];

const AUDIENCE = [
  'Shopify sellers',
  'WooCommerce stores',
  'Custom web shops',
  'BigCommerce',
  'Amazon & Etsy',
  'SEO agencies',
];

const TRUST_POINTS = [
  'No credit card to start',
  'Free plan included',
  'Direct Shopify app integration',
  'WooCommerce & custom shops too',
];

const USE_CASES = [
  {
    title: 'Shopify sellers',
    text: 'Use our Shopify app to optimize products inside Shopify Admin, or generate SEO titles, descriptions, meta tags, and FAQs from the web toolkit.',
    to: '/tools/shopify-product-description-generator',
    linkLabel: 'Shopify description generator',
  },
  {
    title: 'WooCommerce stores',
    text: 'Improve product page SEO for WordPress catalogs - better titles, copy, and meta fields for Yoast or Rank Math workflows.',
    to: '/tools/woocommerce-seo-tool',
    linkLabel: 'WooCommerce SEO tool',
  },
  {
    title: 'Custom web shops',
    text: 'Optimize any custom or in-house storefront - generate SEO content once, then paste or export into your own product admin.',
    to: '/tools/bulk-product-seo-csv',
    linkLabel: 'Bulk product SEO CSV',
  },
  {
    title: 'Catalog & bulk sellers',
    text: 'Upload CSV or Excel, optimize up to 100 products at once, and download SEO-ready files for import.',
    to: '/tools/bulk-product-seo-csv',
    linkLabel: 'Bulk product SEO CSV',
  },
  {
    title: 'SEO & agency workflows',
    text: 'Generate meta titles, descriptions, and Product schema markup faster for client stores and audits.',
    to: '/tools/ai-meta-title-generator',
    linkLabel: 'AI meta title generator',
  },
];

const PLATFORMS = [
  'Shopify app',
  'WooCommerce',
  'Custom shops',
  'BigCommerce',
  'Wix',
  'Magento',
  'Squarespace',
  'Amazon',
  'Etsy',
];

const EXPORT_OPTIONS = [
  {
    title: 'Shopify app',
    text: 'Optimize and apply SEO content directly to Shopify products from inside Shopify Admin.',
  },
  {
    title: 'Copy & paste',
    text: 'Copy titles, descriptions, meta fields, and FAQs straight into your product editor.',
  },
  {
    title: 'CSV & Excel',
    text: 'Download optimized catalogs for bulk import into Shopify, WooCommerce, and other stores.',
  },
  {
    title: 'JSON & schema',
    text: 'Export structured product content or JSON-LD Product schema for custom workflows and themes.',
  },
];

const HOME_FAQS = [
  {
    q: 'Is AI Commerce Suite free to start?',
    a: 'Yes. The Free plan includes daily AI generations and core tools with no credit card required. Upgrade to Pro when you need unlimited usage and store SEO overview.',
  },
  {
    q: 'Do I need a credit card to sign up?',
    a: 'No. You can create a free account and start generating product SEO content without entering payment details.',
  },
  {
    q: 'Does it work with Shopify, WooCommerce, and custom shops?',
    a: 'Yes. Shopify has a direct app integration so you can optimize products inside Shopify Admin. WooCommerce and custom shops work via copy-paste or CSV/Excel export.',
  },
  {
    q: 'Is there a Shopify app?',
    a: 'Yes. AI Commerce Suite has a Shopify app for optimizing titles, descriptions, and SEO meta directly in Shopify Admin - alongside the web toolkit for any store.',
  },
  {
    q: 'Can I optimize many products at once?',
    a: 'Yes. Bulk Upload supports CSV or Excel files so you can generate optimized SEO content for up to 100 products per run.',
  },
  {
    q: 'What can I export?',
    a: 'You can copy content directly, or export to TXT, CSV, Excel, and JSON. Schema Generator also creates JSON-LD markup for product pages.',
  },
];

export default function Landing() {
  const { user, loading } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [registerPlan, setRegisterPlan] = useState('free');
  const [lightboxShot, setLightboxShot] = useState(null);

  usePageSeo({
    title: 'AI Commerce Suite - AI Product Descriptions & Ecommerce SEO Tools',
    description:
      'Generate SEO product descriptions, titles, meta tags, translations, and schema for Shopify, WooCommerce, and more. Free AI ecommerce toolkit - no credit card required.',
    path: '/',
  });

  useEffect(() => {
    const id = 'ld-home-faq';
    document.getElementById(id)?.remove();
    const el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = id;
    el.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: HOME_FAQS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    });
    document.head.appendChild(el);
    return () => el.remove();
  }, []);

  const clearAuthParams = useCallback(() => {
    const next = new URLSearchParams(searchParams);
    next.delete('auth');
    next.delete('plan');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  const openLogin = useCallback(() => {
    setShowRegister(false);
    setShowLogin(true);
  }, []);

  const openRegister = useCallback((plan = 'free') => {
    setShowLogin(false);
    setRegisterPlan(plan === 'pro' ? 'pro' : 'free');
    setShowRegister(true);
  }, []);

  const closeLogin = useCallback(() => {
    setShowLogin(false);
    if (searchParams.get('auth')) {
      clearAuthParams();
    }
  }, [clearAuthParams, searchParams]);

  const closeRegister = useCallback(() => {
    setShowRegister(false);
    if (searchParams.get('auth')) {
      clearAuthParams();
    }
  }, [clearAuthParams, searchParams]);

  useEffect(() => {
    const auth = searchParams.get('auth');
    if (auth === 'login') {
      setShowLogin(true);
      setShowRegister(false);
    } else if (auth === 'register') {
      setShowRegister(true);
      setShowLogin(false);
      setRegisterPlan(searchParams.get('plan') === 'pro' ? 'pro' : 'free');
    }
  }, [searchParams]);

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="landing-page">
      <LandingNavbar onOpenLogin={openLogin} onOpenRegister={openRegister} />

      <LoginModal
        show={showLogin}
        onHide={closeLogin}
        onSwitchToRegister={() => {
          setShowLogin(false);
          openRegister('free');
        }}
      />

      <RegisterModal
        show={showRegister}
        onHide={closeRegister}
        initialPlan={registerPlan}
        onSwitchToLogin={() => {
          setShowRegister(false);
          openLogin();
        }}
      />

      <div className="landing-hero-shell">
        <section className="landing-hero">
          <Container>
          <Row className="align-items-center g-5">
            <Col lg={7}>
              <Badge bg="primary" className="landing-hero-badge mb-3">Built for eCommerce sellers</Badge>
              <h1 className="landing-hero-title">
                Optimize your eCommerce products in seconds with AI
              </h1>
              <p className="landing-hero-lead">
                Stop spending days writing product copy. AI Commerce Suite generates descriptions,
                SEO titles, meta tags, translations, and schema markup - then exports everything
                ready for your store.
              </p>
              <div className="landing-hero-actions">
                <Button variant="primary" size="lg" onClick={() => openRegister('free')}>
                  Start Free - No Card Required
                </Button>
                <Button as={Link} to="/pricing" variant="outline-light" size="lg">
                  See Pricing
                </Button>
              </div>
              <ul className="landing-trust-list">
                {TRUST_POINTS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <div className="landing-audience">
                {AUDIENCE.map((item) => (
                  <span key={item} className="landing-audience-tag">{item}</span>
                ))}
              </div>
            </Col>
            <Col lg={5}>
              <Card className="landing-preview-card border-0 shadow-lg">
                <Card.Body className="p-4">
                  <small className="text-muted text-uppercase fw-semibold">Sample output</small>
                  <h5 className="mt-2 mb-3">Wireless Ergonomic Office Chair</h5>
                  <div className="landing-preview-score mb-3">
                    <span className="landing-score-circle">92</span>
                    <div>
                      <strong>SEO Score</strong>
                      <div className="text-muted small">Title, meta, keywords, alt text - optimized</div>
                    </div>
                  </div>
                  <ul className="landing-preview-list small text-muted mb-0">
                    <li>SEO title & meta description with Google preview</li>
                    <li>Product description + bullet points</li>
                    <li>JSON-LD schema ready to paste</li>
                    <li>Export to CSV, Excel, or JSON</li>
                  </ul>
                  <p className="small text-muted mb-0 mt-3">
                    Example preview - generate real content after you start free.
                  </p>
                </Card.Body>
              </Card>
            </Col>
          </Row>
          </Container>
        </section>
      </div>

      <section className="landing-platforms" aria-label="Supported platforms">
        <Container>
          <p className="landing-platforms-label mb-3">Built for sellers on</p>
          <div className="landing-platforms-row">
            {PLATFORMS.map((name) => (
              <span key={name} className="landing-platform-chip">{name}</span>
            ))}
          </div>
        </Container>
      </section>

      <section id="before-after" className="landing-section landing-section-alt">
        <Container>
          <div className="text-center mb-5 landing-section-header">
            <h2>See the difference in seconds</h2>
            <p className="text-muted mb-0">
              Drag the slider to compare a basic listing vs. AI-optimized content from AI Commerce Suite.
            </p>
          </div>
          <BeforeAfterCompare />
        </Container>
      </section>

      <section id="try-demo" className="landing-section">
        <Container>
          <div className="text-center mb-5 landing-section-header">
            <h2>Try it free - no account needed</h2>
            <p className="text-muted mb-0">
              Generate 1 sample product listing instantly. No AI on this preview - sign up for real generations.
            </p>
          </div>
          <LandingTryDemo onOpenRegister={openRegister} />
        </Container>
      </section>

      <section id="inside-app" className="landing-section landing-section-alt">
        <Container>
          <div className="text-center mb-5 landing-section-header">
            <h2>Inside the app</h2>
            <p className="text-muted mb-0">
              Real screens from the dashboard - see what you get after you start free.
            </p>
          </div>
          <Row className="g-4">
            {APP_SCREENSHOTS.map((shot) => (
              <Col md={4} key={shot.src}>
                <Card className="border-0 shadow-sm h-100 landing-screenshot-card">
                  <button
                    type="button"
                    className="landing-screenshot-trigger"
                    onClick={() => setLightboxShot(shot)}
                    aria-label={`View ${shot.title} full size`}
                  >
                    <div className="landing-screenshot-frame">
                      <img src={shot.src} alt={shot.title} loading="lazy" />
                    </div>
                  </button>
                  <Card.Body className="p-3">
                    <h3 className="h6 mb-1">{shot.title}</h3>
                    <p className="small text-muted mb-0">{shot.caption}</p>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      <Modal
        show={!!lightboxShot}
        onHide={() => setLightboxShot(null)}
        centered
        size="xl"
        className="landing-screenshot-lightbox"
        contentClassName="landing-screenshot-lightbox-content"
      >
        <Modal.Header closeButton closeVariant="white" className="border-0">
          <Modal.Title className="h6 mb-0 text-white">
            {lightboxShot?.title}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="pt-0 pb-4 px-3 px-md-4">
          {lightboxShot && (
            <img
              src={lightboxShot.src}
              alt={lightboxShot.title}
              className="landing-screenshot-lightbox-img"
            />
          )}
          {lightboxShot?.caption && (
            <p className="small text-white-50 text-center mb-0 mt-3">{lightboxShot.caption}</p>
          )}
        </Modal.Body>
      </Modal>

      <section id="features" className="landing-section">
        <Container>
          <div className="text-center mb-5 landing-section-header">
            <h2>Everything you need to list products faster</h2>
            <p className="text-muted mb-0">
              One toolkit for product content, SEO, translations, and bulk workflows - not another generic AI chat.
            </p>
          </div>
          <Row className="g-4">
            {FEATURES.map((feature) => (
              <Col key={feature.title} md={6} lg={4}>
                <Card className="landing-feature-card border-0 shadow-sm h-100">
                  <Card.Body className="p-4">
                    <div className="landing-feature-icon">{feature.icon}</div>
                    <h5 className="mb-2">{feature.title}</h5>
                    <p className="text-muted mb-0">{feature.description}</p>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      <section id="seo-tools" className="landing-section landing-section-alt">
        <Container>
          <div className="text-center mb-5 landing-section-header">
            <h2>Free SEO tools for ecommerce sellers</h2>
            <p className="text-muted mb-0">
              Keyword-focused pages for Shopify descriptions, WooCommerce SEO, bulk CSV optimization,
              meta titles, and product schema - start free.
            </p>
          </div>
          <Row className="g-4">
            {TOOL_INDEX.map((tool) => (
              <Col key={tool.path} md={6} lg={4}>
                <Card className="landing-feature-card border-0 shadow-sm h-100">
                  <Card.Body className="p-4 d-flex flex-column">
                    <h5 className="mb-2">
                      <Link to={tool.path} className="text-decoration-none stretched-link">
                        {tool.title}
                      </Link>
                    </h5>
                    <p className="text-muted mb-3 flex-grow-1">{tool.blurb}</p>
                    <span className="small text-primary fw-semibold">Learn more →</span>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
          <div className="text-center mt-4 d-flex flex-wrap justify-content-center gap-3">
            <Button variant="primary" onClick={() => openRegister('free')}>
              Start Free
            </Button>
            <Button as={Link} to="/tools" variant="outline-primary">
              View all SEO tools
            </Button>
          </div>
        </Container>
      </section>

      <section className="landing-section">
        <Container>
          <Row className="align-items-center g-5">
            <Col lg={5}>
              <h2>How it works</h2>
              <p className="text-muted">
                From blank product to publish-ready content in three simple steps.
              </p>
            </Col>
            <Col lg={7}>
              <div className="landing-steps">
                {STEPS.map((item) => (
                  <div key={item.step} className="landing-step">
                    <div className="landing-step-number">{item.step}</div>
                    <div>
                      <h5 className="mb-1">{item.title}</h5>
                      <p className="text-muted mb-0">{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <section id="export" className="landing-section landing-section-alt">
        <Container>
          <div className="text-center mb-5 landing-section-header">
            <h2>Export and publish your way</h2>
            <p className="text-muted mb-0">
              Generate once, then move content into your store with copy-paste or file export - no locked-in format.
            </p>
          </div>
          <Row className="g-4">
            {EXPORT_OPTIONS.map((item) => (
              <Col key={item.title} md={6} lg={3}>
                <Card className="landing-feature-card border-0 shadow-sm h-100">
                  <Card.Body className="p-4">
                    <h3 className="h5 mb-2">{item.title}</h3>
                    <p className="text-muted mb-0">{item.text}</p>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      <section id="use-cases" className="landing-section">
        <Container>
          <div className="text-center mb-5 landing-section-header">
            <h2>Who it&apos;s for</h2>
            <p className="text-muted mb-0">
              Built for Shopify, WooCommerce, custom web shops, and teams who need better product SEO without hiring a copywriter for every SKU.
            </p>
          </div>
          <Row className="g-4">
            {USE_CASES.map((item) => (
              <Col key={item.title} md={6}>
                <Card className="landing-feature-card border-0 shadow-sm h-100">
                  <Card.Body className="p-4 d-flex flex-column">
                    <h3 className="h5 mb-2">{item.title}</h3>
                    <p className="text-muted flex-grow-1 mb-3">{item.text}</p>
                    <Link to={item.to} className="small fw-semibold text-decoration-none">
                      {item.linkLabel} →
                    </Link>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      <section id="pricing" className="landing-section landing-section-alt">
        <Container>
          <div className="text-center mb-5 landing-section-header">
            <h2>Simple, transparent pricing</h2>
            <p className="text-muted mb-0">
              Start free with no credit card. Upgrade to Pro anytime for unlimited AI generations
              and store SEO overview - cancel whenever you want.
            </p>
          </div>
          <Row className="g-4 justify-content-center">
            {Object.values(PLANS).map((plan) => (
              <Col key={plan.id} md={6} lg={5}>
                <Card className={`border-0 shadow-sm h-100 pricing-card ${plan.popular ? 'pricing-card-pro' : ''}`}>
                  {plan.popular && (
                    <div className="pricing-badge">
                      <Badge bg="primary">Most Popular</Badge>
                    </div>
                  )}
                  <Card.Body className="p-4">
                    <h4 className="mb-1">{plan.name}</h4>
                    <p className="text-muted small">{plan.description}</p>
                    <div className="mb-4">
                      {plan.price === 0 ? (
                        <div className="pricing-price">$0</div>
                      ) : (
                        <div className="pricing-price">
                          ${plan.price}
                          <span className="pricing-period">/{plan.period}</span>
                        </div>
                      )}
                    </div>
                    <ul className="list-unstyled mb-4">
                      {plan.features.slice(0, 5).map((f) => (
                        <li key={f} className="mb-2 small">
                          <span className="text-success me-2">✓</span>
                          {f}
                        </li>
                      ))}
                    </ul>
                    <Button
                      variant={plan.popular ? 'primary' : 'outline-primary'}
                      className="w-100"
                      onClick={() => openRegister(plan.id)}
                    >
                      {plan.id === 'free' ? 'Start Free - No Card Required' : 'Choose Pro'}
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      <section id="faq" className="landing-section">
        <Container style={{ maxWidth: 800 }}>
          <div className="text-center mb-5 landing-section-header">
            <h2>Frequently asked questions</h2>
            <p className="text-muted mb-0">Quick answers before you start free.</p>
          </div>
          <Accordion>
            {HOME_FAQS.map((item, index) => (
              <Accordion.Item eventKey={String(index)} key={item.q}>
                <Accordion.Header>{item.q}</Accordion.Header>
                <Accordion.Body>{item.a}</Accordion.Body>
              </Accordion.Item>
            ))}
          </Accordion>
        </Container>
      </section>

      <section className="landing-cta">
        <Container className="text-center">
          <h2 className="mb-3">Ready to speed up your product listings?</h2>
          <p className="landing-cta-lead mb-4">
            Join eCommerce sellers using AI Commerce Suite to create SEO-ready content in seconds.
            No credit card required.
          </p>
          <div className="d-flex flex-wrap justify-content-center gap-3">
            <Button variant="light" size="lg" className="fw-semibold" onClick={() => openRegister('free')}>
              Create Free Account
            </Button>
            <Button as={Link} to="/pricing" variant="outline-light" size="lg">
              Compare Plans
            </Button>
          </div>
        </Container>
      </section>

      <footer className="landing-footer">
        <Container>
          <div className="landing-footer-top">
            <div className="landing-footer-brand">
              <img src="/favicon.png" alt="" width={28} height={28} aria-hidden="true" />
              <span>AI Commerce Suite</span>
            </div>
            <SocialLinks className="landing-footer-social" />
          </div>

          <nav className="landing-footer-links" aria-label="Footer">
            <Link to="/tools">SEO tools</Link>
            <Link to="/blog">Blog</Link>
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
          </nav>

          <div className="landing-footer-meta">
            <a href="mailto:hello@aiecommercesuite.com">hello@aiecommercesuite.com</a>
            <span className="landing-footer-dot" aria-hidden="true">·</span>
            <button type="button" className="landing-footer-link-btn" onClick={openLogin}>
              Sign In
            </button>
          </div>

          <div className="landing-footer-copyright">
            © {new Date().getFullYear()} AI Commerce Suite. All rights reserved.
          </div>
        </Container>
      </footer>
    </div>
  );
}
