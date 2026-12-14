import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, Navbar, Nav, NavDropdown, Button } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import BrandLogo from './BrandLogo';

export default function LandingNavbar({ onOpenLogin, onOpenRegister }) {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeMenu = () => setExpanded(false);

  return (
    <Navbar
      expand="lg"
      variant="dark"
      expanded={expanded}
      onToggle={setExpanded}
      className={`landing-navbar py-3${scrolled ? ' landing-navbar-scrolled' : ''}`}
      sticky="top"
    >
      <Container>
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center py-0" onClick={closeMenu}>
          <BrandLogo variant="dark" className="brand-logo-navbar" />
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="landing-nav" />
        <Navbar.Collapse id="landing-nav">
          <Nav className="ms-auto align-items-lg-center gap-lg-1">
            <NavDropdown
              title="Explore"
              id="landing-explore-dropdown"
              menuVariant="dark"
              className="landing-nav-dropdown"
            >
              <NavDropdown.Item href="#before-after" onClick={closeMenu}>
                Before &amp; After
              </NavDropdown.Item>
              <NavDropdown.Item href="#try-demo" onClick={closeMenu}>
                Try demo
              </NavDropdown.Item>
              <NavDropdown.Item href="#inside-app" onClick={closeMenu}>
                Inside app
              </NavDropdown.Item>
              <NavDropdown.Item href="#features" onClick={closeMenu}>
                Features
              </NavDropdown.Item>
              <NavDropdown.Item href="#use-cases" onClick={closeMenu}>
                Who it&apos;s for
              </NavDropdown.Item>
            </NavDropdown>

            <Nav.Link href="#seo-tools" onClick={closeMenu}>SEO Tools</Nav.Link>
            <Nav.Link href="#faq" onClick={closeMenu}>FAQ</Nav.Link>
            <Nav.Link as={Link} to="/blog" onClick={closeMenu}>Blog</Nav.Link>
            <Nav.Link as={Link} to="/pricing" onClick={closeMenu}>Pricing</Nav.Link>

            {user ? (
              <Button as={Link} to="/dashboard" variant="primary" size="sm" className="ms-lg-2" onClick={closeMenu}>
                Go to Dashboard
              </Button>
            ) : (
              <>
                <Nav.Link
                  as="button"
                  type="button"
                  className="nav-link-btn"
                  onClick={() => {
                    closeMenu();
                    onOpenLogin();
                  }}
                >
                  Sign In
                </Nav.Link>
                <Button
                  variant="primary"
                  size="sm"
                  className="ms-lg-2"
                  onClick={() => {
                    closeMenu();
                    onOpenRegister('free');
                  }}
                >
                  Start Free
                </Button>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
