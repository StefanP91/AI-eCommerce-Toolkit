import { useState } from 'react';
import { Alert, Button } from 'react-bootstrap';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function EmailVerificationBanner() {
  const { user, refreshUser } = useAuth();
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  if (!user || user.email_verified_at) {
    return null;
  }

  const resend = async () => {
    setSending(true);
    setError('');
    setMessage('');
    try {
      const res = await api.post('/email/verification-notification');
      setMessage(res.data?.message || 'Verification link sent.');
      await refreshUser?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not resend verification email.');
    } finally {
      setSending(false);
    }
  };

  return (
    <Alert variant="warning" className="mb-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div>
          <strong>Confirm your email</strong>
          <div className="small mb-0">
            Check your inbox for a confirmation link. Free tools work now; Pro checkout needs a verified email.
          </div>
          {message && <div className="small text-success mt-1">{message}</div>}
          {error && <div className="small text-danger mt-1">{error}</div>}
        </div>
        <Button variant="outline-dark" size="sm" onClick={resend} disabled={sending}>
          {sending ? 'Sending…' : 'Resend email'}
        </Button>
      </div>
    </Alert>
  );
}
