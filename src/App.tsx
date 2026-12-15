import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider } from './contexts/AuthContext';
import { EnglishOnly, FixedLanguage, LanguageProvider } from './contexts/LanguageContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './components/ui/Toast';
import { Intercom } from './components/Intercom';
import { CanonicalLink } from './components/CanonicalLink';

const LandingPage = React.lazy(() =>
  import('./pages/LandingPage').then((m) => ({ default: m.LandingPage })),
);
const QuoteCalculator = React.lazy(() => import('./pages/QuoteCalculator'));
const CustomerDashboard = React.lazy(() => import('./pages/CustomerDashboard'));
const LoginPage = React.lazy(() => import('./pages/LoginPage'));
const SignUpPage = React.lazy(() => import('./pages/SignUpPage'));
const UserGuidePage = React.lazy(() => import('./pages/UserGuidePage'));

const SharedQuotePage = React.lazy(() => import('./pages/SharedQuotePage'));
const MagicLinkVerifyPage = React.lazy(() => import('./pages/MagicLinkVerifyPage'));
const DocumentsPage = React.lazy(() => import('./pages/DocumentsPage'));
const DocumentEditorPage = React.lazy(() => import('./pages/DocumentEditorPage'));
const ResourcesPage = React.lazy(() =>
  import('./pages/ResourcesPage').then((m) => ({ default: m.ResourcesPage })),
);
const ResourceArticlePage = React.lazy(() =>
  import('./pages/ResourceArticlePage').then((m) => ({ default: m.ResourceArticlePage })),
);
const ResourceNotFoundPage = React.lazy(() =>
  import('./pages/ResourceNotFoundPage').then((m) => ({ default: m.ResourceNotFoundPage })),
);

const PageSpinner = () => (
  <div className='min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950'>
    <div className='w-8 h-8 border-4 border-gray-200 dark:border-gray-700 border-t-brand-blue-500 rounded-full animate-spin' />
  </div>
);

/** Content pages. Kept outside AuthProvider, which shows a spinner until the API
 *  answers the session check — articles must open while the API is down. */
function ResourceRoutes() {
  return (
    <ErrorBoundary>
      <FixedLanguage language='ko'>
        <Suspense fallback={<PageSpinner />}>
          <Routes>
            <Route index element={<ResourcesPage />} />
            <Route path=':slug' element={<ResourceArticlePage />} />
            <Route path='*' element={<ResourceNotFoundPage />} />
          </Routes>
        </Suspense>
      </FixedLanguage>
    </ErrorBoundary>
  );
}

function QuoteApp() {
  return (
    <AuthProvider>
      <Intercom />
      <Suspense fallback={<PageSpinner />}>
        <Routes>
          {/* Public Landing Page — always English, like the sign-in
              routes: it is the first page an overseas partner sees. */}
          <Route
            path='/'
            element={
              <EnglishOnly>
                <LandingPage />
              </EnglishOnly>
            }
          />

          {/* Authentication Routes — always English: overseas partners
              land here first and there is no language switch yet. */}
          <Route
            path='/login'
            element={
              <EnglishOnly>
                <LoginPage />
              </EnglishOnly>
            }
          />
          <Route
            path='/signup'
            element={
              <EnglishOnly>
                <SignUpPage />
              </EnglishOnly>
            }
          />
          <Route
            path='/auth/verify'
            element={
              <EnglishOnly>
                <MagicLinkVerifyPage />
              </EnglishOnly>
            }
          />

          {/* Customer Dashboard - Weather, News, Recent Quotes */}
          <Route
            path='/dashboard'
            element={
              <ProtectedRoute>
                <ErrorBoundary>
                  <CustomerDashboard />
                </ErrorBoundary>
              </ProtectedRoute>
            }
          />

          {/* Public Quote Calculator (no margin breakdown) */}
          <Route
            path='/quote'
            element={
              <ProtectedRoute>
                <ErrorBoundary>
                  <QuoteCalculator isPublic={true} />
                </ErrorBoundary>
              </ProtectedRoute>
            }
          />

          {/* Internal Admin Route - Protected strictly for Admin */}
          <Route
            path='/admin'
            element={
              <ProtectedRoute requireAdmin={true}>
                <ErrorBoundary>
                  <QuoteCalculator isPublic={false} />
                </ErrorBoundary>
              </ProtectedRoute>
            }
          />

          {/* Documents - quotation, commercial invoice, packing list.
              Browser-only drafts; nothing is sent to the API. */}
          <Route
            path='/documents'
            element={
              <ProtectedRoute>
                <ErrorBoundary>
                  <DocumentsPage />
                </ErrorBoundary>
              </ProtectedRoute>
            }
          />
          <Route
            path='/documents/:type'
            element={
              <ProtectedRoute>
                <ErrorBoundary>
                  <DocumentEditorPage />
                </ErrorBoundary>
              </ProtectedRoute>
            }
          />

          {/* Shared Quote - Public (no auth required) */}
          <Route path='/q/:token' element={<SharedQuotePage />} />

          {/* User Guide - Public */}
          <Route
            path='/guide'
            element={
              <ErrorBoundary>
                <UserGuidePage />
              </ErrorBoundary>
            }
          />

          {/* Fallback to home */}
          <Route path='*' element={<Navigate to='/' replace />} />
        </Routes>
      </Suspense>
    </AuthProvider>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          <ToastProvider>
            <BrowserRouter>
              <CanonicalLink />
              <Routes>
                <Route path='/resources/*' element={<ResourceRoutes />} />
                <Route path='*' element={<QuoteApp />} />
              </Routes>
            </BrowserRouter>
            <Analytics />
          </ToastProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
