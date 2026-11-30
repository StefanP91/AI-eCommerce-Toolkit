const DEMO_USED_KEY = 'landing_demo_used';
const DEMO_RESULT_KEY = 'landing_demo_result';

export function hasUsedLandingDemo() {
  try {
    return localStorage.getItem(DEMO_USED_KEY) === '1';
  } catch {
    return false;
  }
}

export function markLandingDemoUsed(result) {
  try {
    localStorage.setItem(DEMO_USED_KEY, '1');
    localStorage.setItem(DEMO_RESULT_KEY, JSON.stringify(result));
  } catch {
    // ignore quota / private mode
  }
}

export function loadLandingDemoResult() {
  try {
    const raw = localStorage.getItem(DEMO_RESULT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/** Build a realistic no-AI sample from the product name. */
export function buildLandingDemoSample(productName) {
  const name = productName.trim().replace(/\s+/g, ' ');
  const short = name.length > 48 ? `${name.slice(0, 45)}…` : name;

  return {
    productName: name,
    seoTitle: `${short} - Premium Quality & Fast Shipping`,
    description:
      `Discover the ${name}, designed for everyday performance and lasting value. `
      + 'Enjoy thoughtful details, reliable materials, and a finish that looks great in product photos. '
      + 'Ideal for shoppers who want quality without the guesswork - ready for your Shopify or WooCommerce listing.',
    metaTitle: `${short} | Buy Online`,
    metaDescription:
      `Shop the ${short}. Quality materials, clear benefits, and fast shipping. `
      + 'Order today and upgrade your catalog with SEO-ready product copy.',
    bullets: [
      `Built for customers searching for ${name.toLowerCase()}`,
      'Clear benefits written for product page conversion',
      'SEO-friendly title and meta fields included',
      'Ready to paste into Shopify, WooCommerce, and more',
    ],
    seoScore: 88,
  };
}
