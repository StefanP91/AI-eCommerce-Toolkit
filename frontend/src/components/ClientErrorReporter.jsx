import { useEffect } from 'react';
import api from '../api/client';

const recentKeys = new Set();

function reportKey(payload) {
  return `${payload.type}|${payload.message}|${payload.path || ''}|${payload.source || ''}`;
}

function shouldIgnore(payload) {
  const haystack = `${payload.message || ''} ${payload.source || ''}`.toLowerCase();
  // Ad blockers / privacy tools routinely block analytics — not actionable site bugs.
  return (
    haystack.includes('googletagmanager.com')
    || haystack.includes('google-analytics.com')
    || haystack.includes('gtag/js')
  );
}

function reportError(payload) {
  if (shouldIgnore(payload)) return;

  const key = reportKey(payload);
  if (recentKeys.has(key)) return;
  recentKeys.add(key);
  setTimeout(() => recentKeys.delete(key), 15000);

  // Never let reporting break the app.
  api.post('/client-errors', {
    type: payload.type,
    message: String(payload.message || 'Unknown error').slice(0, 1000),
    source: payload.source ? String(payload.source).slice(0, 500) : null,
    line: payload.line ?? null,
    column: payload.column ?? null,
    url: window.location.href.slice(0, 1000),
    path: window.location.pathname.slice(0, 255),
    stack: payload.stack ? String(payload.stack).slice(0, 5000) : null,
  }).catch(() => {});
}

export default function ClientErrorReporter() {
  useEffect(() => {
    const onError = (event) => {
      const target = event.target;
      if (target && target !== window && (target.tagName === 'IMG' || target.tagName === 'SCRIPT' || target.tagName === 'LINK')) {
        const src = target.src || target.href || '';
        reportError({
          type: 'resource_error',
          message: `Failed to load ${target.tagName.toLowerCase()}: ${src || '(unknown)'}`,
          source: src || null,
        });
        return;
      }

      reportError({
        type: 'js_error',
        message: event.message || 'JavaScript error',
        source: event.filename || null,
        line: event.lineno || null,
        column: event.colno || null,
        stack: event.error?.stack || null,
      });
    };

    const onRejection = (event) => {
      const reason = event.reason;
      const message = typeof reason === 'string'
        ? reason
        : (reason?.message || 'Unhandled promise rejection');
      reportError({
        type: 'unhandled_rejection',
        message,
        stack: reason?.stack || null,
      });
    };

    window.addEventListener('error', onError, true);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError, true);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);

  return null;
}
