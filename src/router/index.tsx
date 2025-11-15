import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';

/* 🌐 Public Pages */
import Landing from '../pages/public/Landing';
import Pricing from '../pages/public/Pricing';
import Features from '../pages/public/Features';
import Terms from '../pages/public/Terms';
import Docs from '../pages/public/Docs';
import Support from '../pages/public/support';

/* 📝 Blog Pages */
import BlogList from '../pages/blog/BlogList';
import BlogPost from '../pages/blog/BlogPost';
import CategoryPosts from '../pages/blog/CategoryPosts';
import TagPosts from '../pages/blog/TagPosts';

/* 🔐 Auth Pages */
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';
import Register from '../pages/auth/Register';
import Login from '../pages/auth/Login';
import PaymentPage from '../pages/auth/PaymentPage';
import VerifyEmail from '../pages/auth/VerifyEmail';

/* 👤 User Dashboard */
import DashboardLayout from '../layouts/DashboardLayout';
import DashboardHome from '../pages/dashboard/DashboardHome';
import TemplatePage from '../pages/templates/TemplatePage';
import ViewTemplatePage from '../pages/templates/ViewTemplatePage';
import SMTPPage from '../smtp/SMTPPage';
import APIKeysPage from '../apikeys/APIKeysPage';
import ProfilePage from '../pages/profile/ProfilePage';

/* 🛠️ Admin Dashboard */
import AdminDashboard from '../pages/admin/AdminDashboard';
import ManagePlans from '../pages/admin/ManagePlans';
import SystemLogs from '../pages/admin/SystemLogs';
import AdminSettings from '../pages/admin/AdminSettings';
import AdminLayout from '../layouts/AdminLayout';
import ManageUsers from '../pages/admin/ManageUsers';
import ManageContact from '../pages/admin/ManageContact';
import UserPaymentsPage from '../pages/dashboard/payments/UserPaymentsPage';
import AdminPaymentsPage from '../pages/admin/payments/AdminPaymentsPage';

/* 📝 Admin Blog Pages */
import AdminBlogList from '../pages/admin/blog/AdminBlogList';
import CreateBlogPost from '../pages/admin/blog/CreateBlogPost';
import EditBlogPost from '../pages/admin/blog/EditBlogPost';
import ManageCategories from '../pages/admin/blog/ManageCategories';
import ManageTags from '../pages/admin/blog/ManageTags';

/* 📢 Admin Banner Pages */
import BannerList from '../pages/admin/banners/BannerList';
import CreateBanner from '../pages/admin/banners/CreateBanner';
import EditBanner from '../pages/admin/banners/EditBanner';

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 🌐 Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/features" element={<Features />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/docs" element={<Docs />} />
        <Route path="/support" element={<Support />} />

        {/* 📝 Blog Routes */}
        <Route path="/blog" element={<BlogList />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/blog/category/:slug" element={<CategoryPosts />} />
        <Route path="/blog/tag/:slug" element={<TagPosts />} />

        {/* 🔐 Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />

        {/* Payment Route - allow access with temp token */}
        <Route path="/payment" element={<PaymentPage />} />

        {/* 👤 User Dashboard (Protected) */}
        <Route path="/dashboard/*" element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }>
          <Route index element={<DashboardHome />} />
          <Route path="templates" element={<TemplatePage />} />
          <Route path="templates/:id" element={<ViewTemplatePage />} />
          <Route path="smtp" element={<SMTPPage />} />
          <Route path="apikeys" element={<APIKeysPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="payments" element={<UserPaymentsPage />} />

        </Route>

        {/* 🧭 Admin Dashboard */}
        <Route path="/admin/*" element={
          <ProtectedRoute requireAdmin={true}>
            <AdminLayout />
          </ProtectedRoute>
        }>
          <Route index element={<AdminDashboard />} />
          <Route path="plans" element={<ManagePlans />} />
          <Route path="logs" element={<SystemLogs />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="user" element={<ManageUsers />} />
          <Route path="payments" element={<AdminPaymentsPage />} />
          <Route path="contact" element={<ManageContact />} />

          {/* 📝 Admin Blog Routes */}
          <Route path="posts" element={<AdminBlogList />} />
          <Route path="posts/create" element={<CreateBlogPost />} />
          <Route path="posts/:id" element={<EditBlogPost />} />
          <Route path="categories" element={<ManageCategories />} />
          <Route path="tags" element={<ManageTags />} />

          {/* 📢 Admin Banner Routes */}
          <Route path="banners" element={<BannerList />} />
          <Route path="banners/create" element={<CreateBanner />} />
          <Route path="banners/:id/edit" element={<EditBanner />} />

        </Route>

        {/* Catch all route - redirect to landing page */}
        <Route path="*" element={<Landing />} />
      </Routes>
    </BrowserRouter>
  );
}
