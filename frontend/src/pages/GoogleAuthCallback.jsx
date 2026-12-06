import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Spinner, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { trackSignUp, trackLogin } from '../utils/analytics';
import BrandLogo from '../components/BrandLogo';

const exchangePromises = new Map();

export default function GoogleAuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { completeGoogleLogin, user, logout } = useAuth();
  const [error, setError] = useState('');

  useEffect(() => {
    const status = searchParams.get('status');
    const message = searchParams.get('message');
    const code = searchParams.get('code');

    if (status !== 'success' || !code) {
      setError(message || 'Google sign-in failed. Please try again.');
      return;
    }

    let active = true;

    (async () => {
      try {
        let pending = exchangePromises.get(code);
        if (!pending) {
          pending = completeGoogleLogin(code);
          exchangePromises.set(code, pending);
          pending.finally(() => {
            // Keep briefly so Strict Mode remount can reuse the same promise.
            setTimeout(() => exchangePromises.delete(code), 5000);
          });
        }

        const data = await pending;
        if (!active) return;

        const plan = data.plan === 'pro' ? 'pro' : 'free';
        if (data.is_new) {
          trackSignUp('google', plan);
        } else {
          trackLogin('google');
        }

        navigate(data.is_new && plan === 'pro' ? '/dashboard?verify=pro' : '/dashboard', { replace: true });
      } catch (err) {
        if (!active) return;

        if (localStorage.getItem('token')) {
          navigate('/dashboard', { replace: true });
          return;
        }

        setError(err.response?.data?.message || 'Could not finish Google sign-in.');
      }
    })();

    return () => {
      active = false;
    };
  }, [searchParams, completeGoogleLogin, navigate]);

  const handleBack = async () => {
    if (user || localStorage.getItem('token')) {
      await logout();
    }
    navigate('/?auth=login', { replace: true });
  };

  return (
    <div className="d-flex align-items-center justify-content-center min-vh-100 px-3">
      <div className="text-center" style={{ maxWidth: 420 }}>
        <BrandLogo variant="light" className="brand-logo-auth mb-4" />
        {error ? (
          <>
            <Alert variant="danger" className="text-start">{error}</Alert>
            <button type="button" className="btn btn-primary" onClick={handleBack}>
              Back to sign in
            </button>
          </>
        ) : (
          <>
            <Spinner animation="border" role="status" className="mb-3" />
            <p className="text-muted mb-0">Finishing Google sign-in…</p>
          </>
        )}
      </div>
    </div>
  );
}
