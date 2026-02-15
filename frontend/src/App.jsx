import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { FormationProvider } from './context/FormationContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import LoadingSpinner from './components/LoadingSpinner';
import './App.css';

// Lazy-loaded pages (code-splitting)
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Formations = lazy(() => import('./pages/Formations'));
const FormationDetail = lazy(() => import('./pages/FormationDetail'));
const ModuleDetail = lazy(() => import('./pages/ModuleDetail'));
const Quiz = lazy(() => import('./pages/Quiz'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const MyFormations = lazy(() => import('./pages/MyFormations'));
const CreatorDashboard = lazy(() => import('./pages/CreatorDashboard'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));
const Profile = lazy(() => import('./pages/Profile'));
const Home = lazy(() => import('./pages/Home'));

function App() {
  return (
    <AuthProvider>
      <FormationProvider>
        <Router>
          <Navbar />
          <ErrorBoundary>
            <Suspense fallback={<LoadingSpinner message="Chargement de la page…" />}>
              <main className="app-main">
                <Routes>
                  {/* Routes publiques */}
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/home" element={<Home />} />

                  {/* Routes protégées */}
              <Route
                path="/formations"
                element={
                  <ProtectedRoute>
                    <Formations />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/formations/:id"
                element={
                  <ProtectedRoute>
                    <FormationDetail />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/modules/:moduleId"
                element={
                  <ProtectedRoute>
                    <ModuleDetail />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/my-formations"
                element={
                  <ProtectedRoute>
                    <MyFormations />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/creator"
                element={
                  <ProtectedRoute requiredRoles={["ADMIN", "FORMATEUR"]}>
                    <CreatorDashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin"
                element={
                  <ProtectedRoute requiredRoles={["ADMIN", "FORMATEUR"]}>
                    <AdminPanel />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/quizzes/:quizId"
                element={
                  <ProtectedRoute>
                    <Quiz />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />

              {/* Redirection par défaut */}
              <Route path="/" element={<Navigate to="/home" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
            </Suspense>
          </ErrorBoundary>
        </Router>
      </FormationProvider>
    </AuthProvider>
  );
}

export default App;
