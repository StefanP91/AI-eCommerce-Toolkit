import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { initAnalytics, trackPageView } from '../utils/analytics';

export default function AnalyticsTracker() {
  const location = useLocation();

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    const path = `${location.pathname}${location.search}`;
    // Wait a tick so page-specific usePageSeo can set document.title first.
    const timer = window.setTimeout(() => {
      trackPageView(path, document.title);
    }, 50);
    return () => window.clearTimeout(timer);
  }, [location.pathname, location.search]);

  return null;
}
