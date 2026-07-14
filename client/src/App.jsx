import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import { Societies, Flats, FlatDetail, Bills, Analytics } from './pages/Societies';

const Guard = ({ children }) => { const { user } = useAuth(); return user ? children : <Navigate to="/login" replace />; };

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Guard><Layout /></Guard>}>
            <Route index element={<Dashboard />} />
            <Route path="societies" element={<Societies />} />
            <Route path="flats" element={<Flats />} />
            <Route path="flats/:id" element={<FlatDetail />} />
            <Route path="bills" element={<Bills />} />
            <Route path="analytics" element={<Analytics />} />
          </Route>
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
