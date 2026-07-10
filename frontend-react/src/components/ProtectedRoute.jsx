import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function ProtectedRoute({ children }) {
  const { token, user, initialized } = useAuth();
  if (!initialized) return null;
  if (!token || !user || user.role !== 'admin') return <Navigate to="/login" replace />;
  return children;
}
