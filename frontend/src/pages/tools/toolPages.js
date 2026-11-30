export const TOOL_PATHS = {
  shopify: '/tools/shopify-product-description-generator',
  woocommerce: '/tools/woocommerce-seo-tool',
  bulk: '/tools/bulk-product-seo-csv',
  meta: '/tools/ai-meta-title-generator',
  schema: '/tools/product-schema-generator',
};

const related = (keys) =>
  keys.map((key) => ({
    to: TOOL_PATHS[key],
    label: {
      shopify: 'Shopify product description generator',
      woocommerce: 'WooCommerce SEO tool',
      bulk: 'Bulk product SEO CSV',
      meta: 'AI meta title generator',
      schema: 'Product schema generator',
    }[key],
  }));

export const TOOL_PAGES = {
  shopify: {
    path: TOOL_PATHS.shopify,
    breadcrumb: 'Shopify Product Description Generator',
    h1: 'Shopify Product Description Generator',
    title: 'Shopify Product Description Generator (AI) - AI Commerce Suite',
    description:
      'Generate SEO-optimized Shopify product descriptions, titles, meta tags, and FAQs in seconds. Free AI product description generator for Shopify sellers.',
    intro:
      'Stop rewriting the same thin Shopify listings by hand. Generate SEO-ready product titles, descriptions, meta tags, and FAQs with AI - then paste them into your store in minutes.',
    benefits: [
      'SEO product titles tuned for Shopify search and Google',
      'Long-form descriptions and short blurbs ready to paste',
      'Meta title, meta description, and image alt text',
      'Bullet features, benefits, FAQs, and keywords',
      'Export to CSV, Excel, or JSON for bulk workflows',
    ],
    compareIntro:
      'Weak Shopify copy vs. AI-optimized listing content you can generate with AI Commerce Suite.',
    showCompare: true,
    steps: [
      {
        title: 'Add your product',
        text: 'Paste a Shopify product URL, enter a product name, or fill in a few details manually.',
      },
      {
        title: 'Generate with AI',
        text: 'Get a full Shopify-ready listing: title, description, SEO meta, bullets, and FAQs in seconds.',
      },
      {
        title: 'Copy or export',
        text: 'Paste into Shopify Admin, save as a project, or export for bulk catalog updates.',
      },
    ],
    ctaTitle: 'Ready to write better Shopify product pages?',
    ctaText: 'Create a free account and generate your first SEO product description in under a minute.',
    faqs: [
      {
        q: 'Is this Shopify product description generator free?',
        a: 'Yes. You can start on the Free plan with daily AI generations - no credit card required. Upgrade to Pro when you need unlimited usage or store SEO overview tools.',
      },
      {
        q: 'Does it work with my existing Shopify store?',
        a: 'Yes. Generate content here and paste it into Shopify, or use our Shopify app and Store Overview tools for deeper catalog workflows.',
      },
      {
        q: 'What content do I get for each product?',
        a: 'An SEO title, product description, short description, features, benefits, meta title, meta description, alt text, keywords, tags, and FAQs.',
      },
      {
        q: 'Can I optimize many Shopify products at once?',
        a: 'Yes. Use Bulk Upload with a CSV or Excel file (up to 100 rows) to generate optimized content for multiple products in one run.',
      },
      {
        q: 'Will this improve my Shopify SEO?',
        a: 'It helps you ship stronger on-page SEO: clearer titles, richer descriptions, meta tags, and schema-ready content. Ranking still depends on your niche, links, and competition.',
      },
    ],
    relatedLinks: related(['woocommerce', 'bulk', 'meta', 'schema']),
    schemaName: 'Shopify Product Description Generator',
    schemaDescription:
      'AI tool that generates SEO-optimized Shopify product descriptions, titles, meta tags, and FAQs.',
  },

  woocommerce: {
    path: TOOL_PATHS.woocommerce,
    breadcrumb: 'WooCommerce SEO Tool',
    h1: 'WooCommerce SEO Tool for Product Pages',
    title: 'WooCommerce SEO Tool - AI Product Page Optimizer | AI Commerce Suite',
    description:
      'WooCommerce SEO tool to optimize product titles, descriptions, meta tags, and keywords with AI. Improve WooCommerce product page SEO faster.',
    intro:
      'Thin WooCommerce product pages hurt rankings and conversions. Use this WooCommerce SEO tool to generate stronger titles, descriptions, meta tags, and keyword-rich copy you can paste into WordPress.',
    benefits: [
      'AI product titles and WooCommerce-friendly descriptions',
      'Meta title and meta description suggestions for Yoast / Rank Math workflows',
      'Keyword ideas, tags, and FAQ content for richer product pages',
      'SEO score checks so you can spot weak listings quickly',
      'Bulk CSV export when you need to update many Woo products',
    ],
    compareIntro:
      'Basic WooCommerce listing copy vs. AI-optimized product SEO content.',
    showCompare: true,
    steps: [
      {
        title: 'Enter product details',
        text: 'Paste a product URL or add name, category, and key features from your WooCommerce catalog.',
      },
      {
        title: 'Run the SEO optimize pass',
        text: 'Generate improved titles, descriptions, meta tags, keywords, and FAQs with AI.',
      },
      {
        title: 'Publish in WordPress',
        text: 'Copy into WooCommerce or export CSV and update products in bulk.',
      },
    ],
    ctaTitle: 'Optimize your WooCommerce product SEO',
    ctaText: 'Start free and improve your next product page in minutes - no credit card required.',
    faqs: [
      {
        q: 'What does this WooCommerce SEO tool optimize?',
        a: 'Product titles, long and short descriptions, meta titles, meta descriptions, alt text ideas, keywords, tags, and FAQs that support on-page SEO.',
      },
      {
        q: 'Does it replace Yoast or Rank Math?',
        a: 'No. It generates better content and meta fields you can paste into WooCommerce. Yoast/Rank Math can still score and manage those fields in WordPress.',
      },
      {
        q: 'Can I use it without coding?',
        a: 'Yes. It is a web tool: generate content, copy/paste into your product editor, or export a file for bulk edits.',
      },
      {
        q: 'Is there a free WooCommerce product SEO option?',
        a: 'Yes. The Free plan includes daily AI generations so you can test product page improvements before upgrading.',
      },
      {
        q: 'Can I optimize many WooCommerce products at once?',
        a: 'Yes. Upload a CSV/Excel catalog and generate optimized SEO fields for up to 100 products per bulk run.',
      },
    ],
    relatedLinks: related(['shopify', 'bulk', 'meta', 'schema']),
    schemaName: 'WooCommerce SEO Tool',
    schemaDescription:
      'AI WooCommerce SEO tool for product titles, descriptions, meta tags, and keyword optimization.',
  },

  bulk: {
    path: TOOL_PATHS.bulk,
    breadcrumb: 'Bulk Product SEO CSV',
    h1: 'Bulk Product SEO CSV Optimizer',
    title: 'Bulk Product SEO CSV Tool - Optimize Catalogs with AI | AI Commerce Suite',
    description:
      'Bulk optimize product SEO from CSV or Excel. Generate titles, descriptions, and meta tags for up to 100 products and download an optimized CSV.',
    intro:
      'Updating product SEO one SKU at a time does not scale. Upload a CSV or Excel file, generate optimized titles, descriptions, and meta fields with AI, then download a ready-to-import catalog.',
    benefits: [
      'Upload CSV or Excel product catalogs in one workflow',
      'AI-optimized SEO titles, descriptions, and meta fields at scale',
      'Process up to 100 products per bulk run',
      'Download optimized CSV for Shopify, WooCommerce, and other stores',
      'Keep a consistent tone and keyword quality across your catalog',
    ],
    compareIntro:
      'See how weak product copy becomes SEO-ready listing content before you run bulk generation.',
    showCompare: true,
    steps: [
      {
        title: 'Upload your CSV or Excel file',
        text: 'Import product names and existing fields from your store or supplier sheet.',
      },
      {
        title: 'Generate optimized SEO content',
        text: 'AI rewrites titles, descriptions, and related SEO fields for each row in the batch.',
      },
      {
        title: 'Download and import',
        text: 'Export the optimized CSV and upload it back into your ecommerce platform.',
      },
    ],
    ctaTitle: 'Optimize your product catalog in bulk',
    ctaText: 'Create a free account and run your first bulk product SEO CSV pass today.',
    faqs: [
      {
        q: 'What file formats does the bulk product SEO tool support?',
        a: 'CSV and Excel uploads are supported. After generation you can download an optimized CSV for import.',
      },
      {
        q: 'How many products can I optimize at once?',
        a: 'Up to 100 products per bulk upload run, depending on your plan limits.',
      },
      {
        q: 'Which stores can import the optimized CSV?',
        a: 'Any platform that accepts CSV product imports - including Shopify, WooCommerce, and many marketplaces - as long as you map the columns correctly.',
      },
      {
        q: 'Do I need developer help for bulk SEO CSV updates?',
        a: 'Usually no. Export from your store or spreadsheet, optimize here, then re-import with the platform’s product import tool.',
      },
      {
        q: 'Is bulk product SEO available on the free plan?',
        a: 'Yes. Bulk upload is available on Free with daily AI generation limits. Pro removes those generation caps for heavier catalogs.',
      },
    ],
    relatedLinks: related(['shopify', 'woocommerce', 'meta', 'schema']),
    schemaName: 'Bulk Product SEO CSV Optimizer',
    schemaDescription:
      'Bulk AI tool to optimize product SEO titles, descriptions, and meta tags from CSV or Excel.',
  },

  meta: {
    path: TOOL_PATHS.meta,
    breadcrumb: 'AI Meta Title Generator',
    h1: 'AI Meta Title & Meta Description Generator',
    title: 'AI Meta Title Generator for Ecommerce - AI Commerce Suite',
    description:
      'Generate SEO meta titles and meta descriptions for ecommerce product pages with AI. Free AI meta title generator with Google-style preview.',
    intro:
      'Generic meta titles waste clicks. Generate keyword-aware meta titles and meta descriptions for product pages, then preview how they can look in Google before you publish.',
    benefits: [
      'AI meta titles tuned for product and category intent',
      'Compelling meta descriptions that support click-through rate',
      'Google-style preview to check length and readability',
      'Works for Shopify, WooCommerce, and other ecommerce SEO workflows',
      'Pair with full product generator or bulk CSV for larger catalogs',
    ],
    compareIntro:
      'Weak listing presentation vs. clearer SEO messaging - the same quality jump you want in meta titles and snippets.',
    showCompare: true,
    steps: [
      {
        title: 'Add product context',
        text: 'Enter the product name, niche, and target keywords you want the meta title to include.',
      },
      {
        title: 'Generate meta title & description',
        text: 'AI drafts SEO meta fields that are readable for shoppers and useful for search engines.',
      },
      {
        title: 'Preview and publish',
        text: 'Check the Google-style preview, copy the fields, and paste them into your store SEO settings.',
      },
    ],
    ctaTitle: 'Create better product meta titles with AI',
    ctaText: 'Start free and generate your next meta title and description in seconds.',
    faqs: [
      {
        q: 'What is an AI meta title generator?',
        a: 'It is a tool that drafts SEO meta titles (and usually meta descriptions) from your product details so you do not write every snippet manually.',
      },
      {
        q: 'How long should a product meta title be?',
        a: 'Aim for a clear, keyword-relevant title that typically fits around 50–60 characters in Google. Our preview helps you judge length before publishing.',
      },
      {
        q: 'Can I generate meta descriptions too?',
        a: 'Yes. The meta tools create both meta titles and meta descriptions for ecommerce product pages.',
      },
      {
        q: 'Does this work for Shopify and WooCommerce?',
        a: 'Yes. Copy the generated fields into Shopify search engine listing settings, Yoast/Rank Math, or your theme SEO fields.',
      },
      {
        q: 'Is the AI meta title generator free to try?',
        a: 'Yes. Free accounts include daily AI generations so you can test meta titles before upgrading.',
      },
    ],
    relatedLinks: related(['shopify', 'woocommerce', 'bulk', 'schema']),
    schemaName: 'AI Meta Title Generator',
    schemaDescription:
      'AI meta title and meta description generator for ecommerce product SEO pages.',
  },

  schema: {
    path: TOOL_PATHS.schema,
    breadcrumb: 'Product Schema Generator',
    h1: 'Product Schema Markup Generator (JSON-LD)',
    title: 'Product Schema Generator - JSON-LD for Ecommerce SEO | AI Commerce Suite',
    description:
      'Generate Product schema markup (JSON-LD) for ecommerce SEO. Free product schema generator for richer Google search results.',
    intro:
      'Missing Product schema can hide rich result opportunities. Generate clean JSON-LD product schema markup you can paste into Shopify, WooCommerce, or your theme for better structured data coverage.',
    benefits: [
      'JSON-LD Product schema ready to paste into your store',
      'Structured fields for name, description, offers, and more',
      'Supports ecommerce SEO workflows across major platforms',
      'Pair with AI product copy so schema matches your listing content',
      'No developer setup required for basic schema snippets',
    ],
    compareIntro: null,
    showCompare: false,
    steps: [
      {
        title: 'Enter product details',
        text: 'Add the product name, description, and offer details you want represented in schema.',
      },
      {
        title: 'Generate JSON-LD',
        text: 'Get Product schema markup formatted for Google structured data guidelines.',
      },
      {
        title: 'Paste into your store',
        text: 'Add the snippet to your product template, SEO app, or custom Liquid/HTML block.',
      },
    ],
    ctaTitle: 'Add Product schema to your pages',
    ctaText: 'Create a free account and generate your first JSON-LD product schema snippet now.',
    faqs: [
      {
        q: 'What is a product schema generator?',
        a: 'It creates JSON-LD structured data for product pages so search engines can better understand name, offers, and other product attributes.',
      },
      {
        q: 'Will Product schema guarantee rich results?',
        a: 'No. Schema makes your page eligible. Google still decides whether to show rich results based on quality, compliance, and query context.',
      },
      {
        q: 'Is the output JSON-LD?',
        a: 'Yes. You get Product schema in JSON-LD format, which is Google’s recommended structured data format.',
      },
      {
        q: 'Can I use this with Shopify or WooCommerce?',
        a: 'Yes. Paste the markup into a custom liquid/HTML section, a SEO app that accepts JSON-LD, or your theme’s product template.',
      },
      {
        q: 'Do I need a developer to install product schema?',
        a: 'For a single snippet, often no. For sitewide automated schema across every product template, a developer or SEO app can help.',
      },
    ],
    relatedLinks: related(['shopify', 'woocommerce', 'meta', 'bulk']),
    schemaName: 'Product Schema Generator',
    schemaDescription:
      'JSON-LD Product schema markup generator for ecommerce SEO and rich result eligibility.',
  },
};

export const TOOL_INDEX = [
  {
    key: 'shopify',
    path: TOOL_PATHS.shopify,
    title: 'Shopify Product Description Generator',
    blurb: 'AI product titles, descriptions, meta tags, and FAQs for Shopify sellers.',
  },
  {
    key: 'woocommerce',
    path: TOOL_PATHS.woocommerce,
    title: 'WooCommerce SEO Tool',
    blurb: 'Optimize WooCommerce product page SEO with AI titles, copy, and meta fields.',
  },
  {
    key: 'bulk',
    path: TOOL_PATHS.bulk,
    title: 'Bulk Product SEO CSV',
    blurb: 'Upload CSV/Excel, optimize up to 100 products, download SEO-ready catalogs.',
  },
  {
    key: 'meta',
    path: TOOL_PATHS.meta,
    title: 'AI Meta Title Generator',
    blurb: 'Create SEO meta titles and descriptions with a Google-style preview.',
  },
  {
    key: 'schema',
    path: TOOL_PATHS.schema,
    title: 'Product Schema Generator',
    blurb: 'Generate JSON-LD Product schema markup for ecommerce pages.',
  },
];

