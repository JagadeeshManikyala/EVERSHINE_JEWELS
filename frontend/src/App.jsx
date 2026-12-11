import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { SettingsProvider } from './contexts/SettingsContext'
import MainLayout from './components/layout/MainLayout'
import AdminLayout, { ProtectedAdminRoute } from './components/admin/AdminLayout'
import HomePage from './pages/Home/HomePage'
import ShopPage from './pages/Shop/ShopPage'
import ProductDetailsPage from './pages/ProductDetails/ProductDetailsPage'
import AboutPage from './pages/About/AboutPage'
import ContactPage from './pages/Contact/ContactPage'
import AdminLoginPage from './pages/Admin/AdminLoginPage'
import AdminDashboardPage from './pages/Admin/AdminDashboardPage'
import AdminProductsPage from './pages/Admin/AdminProductsPage'
import AdminProductFormPage from './pages/Admin/AdminProductFormPage'
import AdminCategoriesPage from './pages/Admin/AdminCategoriesPage'
import AdminSettingsPage from './pages/Admin/AdminSettingsPage'

export default function App() {
  return (
    <BrowserRouter>
      <SettingsProvider>
        <AuthProvider>
          <Routes>
            {/* Public Customer Website */}
            <Route element={<MainLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/collections" element={<ShopPage />} />
              <Route path="/products/:id" element={<ProductDetailsPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
            </Route>

            {/* Admin Login */}
            <Route path="/login" element={<AdminLoginPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* Protected Admin Panel */}
            <Route
              path="/admin"
              element={
                <ProtectedAdminRoute>
                  <AdminLayout />
                </ProtectedAdminRoute>
              }
            >
              <Route index element={<AdminDashboardPage />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="products/new" element={<AdminProductFormPage />} />
              <Route path="products/:id/edit" element={<AdminProductFormPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </SettingsProvider>
    </BrowserRouter>
  )
}
