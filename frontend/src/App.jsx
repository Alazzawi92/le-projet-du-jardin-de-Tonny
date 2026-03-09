import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import ProtectedRoute from './routes/ProtectedRoute'
import Navbar from './components/layout/Navbar'
import Login from './pages/Login'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Users from './pages/admin/Users'
import Stores from './pages/admin/Stores'
import Products from './pages/admin/Products'
import ChooseStore from './pages/vendor/ChooseStore'
import StoreCatalog from './pages/vendor/StoreCatalog'
import StoreHistory from './pages/vendor/StoreHistory'
import Dashboard from './pages/store/Dashboard'
import './App.css'

function App() {
  const { user, isAuthenticated } = useAuth()

  return (
    <>
      <Navbar />
      <div className="siteTitleBlock">
        <h1 className="siteTitle">Le Jardin de Tonnay</h1>
        <p className="siteSubtitle">Plateforme de gestion &amp; site professionnel</p>
      </div>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route
          path="/admin/users"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <main>
                <Users />
              </main>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/stores"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <main>
                <Stores />
              </main>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/products"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <main>
                <Products />
              </main>
            </ProtectedRoute>
          }
        />

        <Route
          path="/vendor/stores"
          element={
            <ProtectedRoute roles={['VENDEUR']}>
              <main>
                <ChooseStore />
              </main>
            </ProtectedRoute>
          }
        />
        <Route
          path="/vendor/stores/:id"
          element={
            <ProtectedRoute roles={['VENDEUR']}>
              <main>
                <StoreCatalog />
              </main>
            </ProtectedRoute>
          }
        />
        <Route
          path="/vendor/stores/:id/history"
          element={
            <ProtectedRoute roles={['VENDEUR']}>
              <main>
                <StoreHistory />
              </main>
            </ProtectedRoute>
          }
        />

        <Route
          path="/store/dashboard"
          element={
            <ProtectedRoute roles={['MAGASIN']}>
              <main>
                <Dashboard />
              </main>
            </ProtectedRoute>
          }
        />

        <Route
          path="/"
          element={
            isAuthenticated ? (
              <Navigate
                to={
                  user?.role === 'ADMIN'
                    ? '/admin/users'
                    : user?.role === 'VENDEUR'
                      ? '/vendor/stores'
                      : '/store/dashboard'
                }
                replace
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <footer className="appFooter">© 2026 Sabah Al-Azzawi | Concepteur Développeur d’Applications</footer>
    </>
  )
}

export default App
