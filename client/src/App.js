import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { JobsProvider } from './contexts/JobsContext';
import { ApplicationsProvider } from './contexts/ApplicationsContext';
import { ChatProvider } from './contexts/ChatContext';
import { SocketProvider } from './contexts/SocketContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { useAuth } from './contexts/AuthContext';
import { AnimatePresence, motion } from 'framer-motion';

// Lazy loaded Pages
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const HomePage = lazy(() => import('./pages/HomePage'));
const JobListingPage = lazy(() => import('./pages/JobListingPage'));
const JobDetailPage = lazy(() => import('./pages/JobDetailPage'));
const RookieDashboardPage = lazy(() => import('./pages/RookieDashboardPage'));
const RecruiterDashboardPage = lazy(() => import('./pages/RecruiterDashboardPage'));
const ChatPage = lazy(() => import('./pages/ChatPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));
const PostJobPage = lazy(() => import('./pages/PostJobPage'));
const ExperiencesPage = lazy(() => import('./pages/ExperiencesPage'));

// Layout
import MainLayout from './layouts/MainLayout';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" />;
}

// Page transition wrapper
const pageVariants = {
  initial: { opacity: 0, y: 15 },
  in: { opacity: 1, y: 0 },
  out: { opacity: 0, y: -15 }
};

const pageTransition = {
  type: 'tween',
  ease: 'easeInOut',
  duration: 0.3
};

function PageWrapper({ children }) {
  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
      className="w-full h-full"
    >
      {children}
    </motion.div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public routes */}
        <Route path="/login" element={<PageWrapper><LoginPage /></PageWrapper>} />
        <Route path="/register" element={<PageWrapper><RegisterPage /></PageWrapper>} />
        <Route path="/forgot-password" element={<PageWrapper><ForgotPasswordPage /></PageWrapper>} />
        <Route path="/reset-password/:token" element={<PageWrapper><ResetPasswordPage /></PageWrapper>} />
        <Route path="/" element={<MainLayout><PageWrapper><HomePage /></PageWrapper></MainLayout>} />
        <Route path="/jobs" element={<MainLayout><PageWrapper><JobListingPage /></PageWrapper></MainLayout>} />
        <Route path="/jobs/:jobId" element={<MainLayout><PageWrapper><JobDetailPage /></PageWrapper></MainLayout>} />
        <Route path="/experiences" element={<MainLayout><PageWrapper><ExperiencesPage /></PageWrapper></MainLayout>} />

        {/* Protected routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <MainLayout>
                <PageWrapper><RookieDashboardPage /></PageWrapper>
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/recruiter-dashboard"
          element={
            <ProtectedRoute>
              <MainLayout>
                <PageWrapper><RecruiterDashboardPage /></PageWrapper>
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/post-job"
          element={
            <ProtectedRoute>
              <MainLayout>
                <PageWrapper><PostJobPage /></PageWrapper>
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <MainLayout>
                <PageWrapper><ChatPage /></PageWrapper>
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/:userId"
          element={
            <ProtectedRoute>
              <MainLayout>
                <PageWrapper><ProfilePage /></PageWrapper>
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <JobsProvider>
            <ApplicationsProvider>
              <SocketProvider>
                <ChatProvider>
                  <ToastContainer position="top-right" autoClose={3000} />
                  <Suspense fallback={<div className="loading-spinner" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: '0.95rem', color: 'var(--primary)' }}>Loading...</div>}>
                    <AnimatedRoutes />
                  </Suspense>
                </ChatProvider>
              </SocketProvider>
            </ApplicationsProvider>
          </JobsProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
