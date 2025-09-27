import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Contexts
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';

// Pages
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ChatPage from './pages/ChatPage';
import PerfectChatGPTPage from './pages/PerfectChatGPTPage';
import LoadingSpinner from './components/LoadingSpinner';

// Protected Route component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Public Route component (redirect to chat if already authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (isAuthenticated) {
    return <Navigate to="/chat" replace />;
  }

  return children;
};

// Theme-aware Toaster component
const ThemedToaster = () => {
  const { isDark } = useTheme();
  
  return (
    <Toaster
      position="top-right"
      reverseOrder={false}
      gutter={8}
      containerClassName=""
      containerStyle={{}}
      toastOptions={{
        // Define default options based on theme
        className: '',
        duration: 4000,
        style: {
          background: isDark ? '#374151' : '#ffffff',
          color: isDark ? '#f3f4f6' : '#111827',
          border: isDark ? '1px solid #4b5563' : '1px solid #e5e7eb',
          borderRadius: '8px',
          fontSize: '14px',
          boxShadow: isDark 
            ? '0 10px 15px -3px rgba(0, 0, 0, 0.5), 0 4px 6px -2px rgba(0, 0, 0, 0.3)'
            : '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        },
        // Default options for specific types
        success: {
          duration: 3000,
          iconTheme: {
            primary: '#10b981',
            secondary: isDark ? '#ffffff' : '#ffffff',
          },
          style: {
            background: isDark ? '#065f46' : '#d1fae5',
            color: isDark ? '#a7f3d0' : '#065f46',
            border: isDark ? '1px solid #047857' : '1px solid #10b981',
          },
        },
        error: {
          duration: 4000,
          iconTheme: {
            primary: '#ef4444',
            secondary: isDark ? '#ffffff' : '#ffffff',
          },
          style: {
            background: isDark ? '#7f1d1d' : '#fee2e2',
            color: isDark ? '#fca5a5' : '#7f1d1d',
            border: isDark ? '1px solid #dc2626' : '1px solid #ef4444',
          },
        },
        loading: {
          duration: Infinity,
          style: {
            background: isDark ? '#1f2937' : '#f9fafb',
            color: isDark ? '#d1d5db' : '#374151',
            border: isDark ? '1px solid #374151' : '1px solid #d1d5db',
          },
        },
      }}
    />
  );
};

// App Router component (needs to be inside AuthProvider and ThemeProvider)
const AppRouter = () => {
  const { isDark } = useTheme();
  
  return (
    <Router>
      {/* Responsive container with theme-aware background */}
      <div className={`min-h-screen w-full overflow-hidden transition-colors duration-200 ${
        isDark ? 'bg-gray-900' : 'bg-gray-50'
      }`}>
        {/* Main content area */}
        <main className="h-screen w-full">
          <Routes>
            {/* Public Routes */}
            <Route 
              path="/login" 
              element={
                <PublicRoute>
                  <div className="h-full w-full">
                    <LoginPage />
                  </div>
                </PublicRoute>
              } 
            />
            <Route 
              path="/signup" 
              element={
                <PublicRoute>
                  <div className="h-full w-full">
                    <SignupPage />
                  </div>
                </PublicRoute>
              } 
            />

            {/* Protected Routes */}
            <Route 
              path="/chat" 
              element={
                <ProtectedRoute>
                  <div className="h-full w-full">
                    <PerfectChatGPTPage />
                  </div>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/chat-simple" 
              element={
                <ProtectedRoute>
                  <div className="h-full w-full">
                    <ChatPage />
                  </div>
                </ProtectedRoute>
              } 
            />

            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/chat" replace />} />
            
            {/* Catch all - redirect to chat */}
            <Route path="*" element={<Navigate to="/chat" replace />} />
          </Routes>
        </main>
      </div>
      
      {/* Theme-aware toast notifications */}
      <ThemedToaster />
    </Router>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
