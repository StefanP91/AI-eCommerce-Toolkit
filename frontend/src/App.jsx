import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import DashboardLayout from './components/DashboardLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import GoogleAuthCallback from './pages/GoogleAuthCallback';
import Dashboard from './pages/Dashboard';
import Generator from './pages/Generator';
import TitleGenerator from './pages/TitleGenerator';
import MetaGenerator from './pages/MetaGenerator';
import Translator from './pages/Translator';
import SchemaGenerator from './pages/SchemaGenerator';
import ImageOptimizer from './pages/ImageOptimizer';
import BulkUpload from './pages/BulkUpload';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import History from './pages/History';
import SeoAudit from './pages/SeoAudit';
import HistoryDetail from './pages/HistoryDetail';
import Settings from './pages/Settings';
import Pricing from './pages/Pricing';
import Admin from './pages/Admin';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import About from './pages/About';
import Contact from './pages/Contact';
import Support from './pages/Support';
import StoreOverview from './pages/StoreOverview';
import Landing from './pages/Landing';
import ToolsIndex from './pages/tools/ToolsIndex';
import ShopifyProductDescriptionGenerator from './pages/tools/ShopifyProductDescriptionGenerator';
import WooCommerceSeoTool from './pages/tools/WooCommerceSeoTool';
import BulkProductSeoCsv from './pages/tools/BulkProductSeoCsv';
import AiMetaTitleGenerator from './pages/tools/AiMetaTitleGenerator';
import ProductSchemaGenerator from './pages/tools/ProductSchemaGenerator';
import BlogIndex from './pages/blog/BlogIndex';
import BlogPost from './pages/blog/BlogPost';
import PageVisitTracker from './components/PageVisitTracker';
import AnalyticsTracker from './components/AnalyticsTracker';
import ClientErrorReporter from './components/ClientErrorReporter';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <PageVisitTracker />
        <AnalyticsTracker />
        <ClientErrorReporter />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/auth/google/callback" element={<GoogleAuthCallback />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/tools" element={<ToolsIndex />} />
          <Route
            path="/tools/shopify-product-description-generator"
            element={<ShopifyProductDescriptionGenerator />}
          />
          <Route path="/tools/woocommerce-seo-tool" element={<WooCommerceSeoTool />} />
          <Route path="/tools/bulk-product-seo-csv" element={<BulkProductSeoCsv />} />
          <Route path="/tools/ai-meta-title-generator" element={<AiMetaTitleGenerator />} />
          <Route path="/tools/product-schema-generator" element={<ProductSchemaGenerator />} />
          <Route path="/blog" element={<BlogIndex />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/" element={<Landing />} />

          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/store" element={<StoreOverview />} />
            <Route path="/generator" element={<Generator />} />
            <Route path="/bulk-upload" element={<BulkUpload />} />
            <Route path="/title-generator" element={<TitleGenerator />} />
            <Route path="/meta-generator" element={<MetaGenerator />} />
            <Route path="/seo-audit" element={<SeoAudit />} />
            <Route path="/translator" element={<Translator />} />
            <Route path="/schema-generator" element={<SchemaGenerator />} />
            <Route path="/image-optimizer" element={<ImageOptimizer />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:id" element={<ProjectDetail />} />
            <Route path="/history" element={<History />} />
            <Route path="/history/:id" element={<HistoryDetail />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/support" element={<Support />} />
            <Route path="/admin" element={<Admin />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
