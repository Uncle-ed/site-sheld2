import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { SiteProvider } from './context/SiteContext';
import HomePage from './pages/HomePage';
import AdminPage from './pages/AdminPage';

export default function App() {
  return (
    <SiteProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/admin/*" element={<AdminPage />} />
        </Routes>
      </HashRouter>
    </SiteProvider>
  );
}
