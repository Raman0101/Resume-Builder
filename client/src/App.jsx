import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import ResumeBuilderPage from './pages/ResumeBuilderPage'
import PortfolioEditorPage from './pages/PortfolioEditorPage'
import PublicResumePage from './pages/PublicResumePage'
import PublicPortfolioPage from './pages/PublicPortfolioPage'
import NotFoundPage from './pages/NotFoundPage'

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/:username/resume" element={<PublicResumePage />} />
            <Route path="/:username/portfolio" element={<PublicPortfolioPage />} />
            
            {/* Protected routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Layout>
                  <DashboardPage />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/builder" element={
              <ProtectedRoute>
                <Layout>
                  <ResumeBuilderPage />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/builder/:id" element={
              <ProtectedRoute>
                <Layout>
                  <ResumeBuilderPage />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/portfolio" element={
              <ProtectedRoute>
                <Layout>
                  <PortfolioEditorPage />
                </Layout>
              </ProtectedRoute>
            } />
            
            <Route path="/portfolio/:username" element={
              <ProtectedRoute>
                <Layout>
                  <PortfolioEditorPage />
                </Layout>
              </ProtectedRoute>
            } />
            
            {/* 404 route */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App

