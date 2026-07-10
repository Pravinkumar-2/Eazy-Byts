import React, { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import ThemeCustomizer from './components/ThemeCustomizer.jsx';
import UpdateToast from './components/UpdateToast.jsx';
import Updates from './updates';

import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Skills from './pages/Skills.jsx';
import Projects from './pages/Projects.jsx';
import Blog from './pages/Blog.jsx';
import Contact from './pages/Contact.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import AdminLogin from './pages/Admin Login.jsx';
import Admin from './pages/Admin.jsx';

function SiteLayout({ children }) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  );
}

export default function App() {
  useEffect(() => {
    Updates.connectWithToken().catch(() => {});
  }, []);

  return (
    <AuthProvider>
      <ThemeCustomizer />
      <UpdateToast />
      <Routes>
        <Route path="/" element={<SiteLayout><Home /></SiteLayout>} />
        <Route path="/about" element={<SiteLayout><About /></SiteLayout>} />
        <Route path="/skills" element={<SiteLayout><Skills /></SiteLayout>} />
        <Route path="/projects" element={<SiteLayout><Projects /></SiteLayout>} />
        <Route path="/blog" element={<SiteLayout><Blog /></SiteLayout>} />
        <Route path="/contact" element={<SiteLayout><Contact /></SiteLayout>} />
        <Route path="/login" element={<SiteLayout><Login /></SiteLayout>} />
        <Route path="/signup" element={<SiteLayout><Signup /></SiteLayout>} />
        <Route path="/admin-login" element={<SiteLayout><AdminLogin /></SiteLayout>} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <Admin />
            </ProtectedRoute>
          }
        />
      </Routes>
    </AuthProvider>
  );
}
