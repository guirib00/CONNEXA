import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';

// Components
import LoadingSpinner from './components/LoadingSpinner';
import PrivateRoute from './components/PrivateRoute';
import PublicRoute from './components/PublicRoute';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import DashboardPage from './pages/DashboardPage';
import GroupsPage from './pages/GroupsPage';
import GroupDetailsPage from './pages/GroupDetailsPage';
import CreateGroupPage from './pages/CreateGroupPage';
import NotificationsPage from './pages/NotificationsPage';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  const { isLoading, isAuthenticated } = useAuth();

  // Mostrar loading enquanto verifica autenticação
  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="App">
      <Routes>
        {/* Rotas públicas */}
        <Route 
          path="/" 
          element={
            <PublicRoute>
              <HomePage />
            </PublicRoute>
          } 
        />
        
        <Route 
          path="/login" 
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          } 
        />
        
        <Route 
          path="/cadastro" 
          element={
            <PublicRoute>
              <RegisterPage />
            </PublicRoute>
          } 
        />
        
        <Route 
          path="/verificar-email/:token" 
          element={<VerifyEmailPage />} 
        />

        {/* Rotas privadas */}
        <Route 
          path="/dashboard" 
          element={
            <PrivateRoute>
              <DashboardPage />
            </PrivateRoute>
          } 
        />
        
        <Route 
          path="/grupos" 
          element={
            <PrivateRoute>
              <GroupsPage />
            </PrivateRoute>
          } 
        />
        
        <Route 
          path="/grupos/criar" 
          element={
            <PrivateRoute>
              <CreateGroupPage />
            </PrivateRoute>
          } 
        />
        
        <Route 
          path="/grupos/:id" 
          element={
            <PrivateRoute>
              <GroupDetailsPage />
            </PrivateRoute>
          } 
        />
        
        <Route 
          path="/notificacoes" 
          element={
            <PrivateRoute>
              <NotificationsPage />
            </PrivateRoute>
          } 
        />
        
        <Route 
          path="/perfil" 
          element={
            <PrivateRoute>
              <ProfilePage />
            </PrivateRoute>
          } 
        />

        {/* Redirect para dashboard se autenticado, senão para home */}
        <Route 
          path="*" 
          element={
            isAuthenticated ? 
              <Navigate to="/dashboard" replace /> : 
              <NotFoundPage />
          } 
        />
      </Routes>
    </div>
  );
}

export default App;