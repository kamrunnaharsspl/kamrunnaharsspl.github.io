/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useEffect } from "react";
import { HashRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "motion/react";
import { SiteDataProvider } from "./data/siteDataContext";
import HomePage from "./pages/HomePage";

const AdminPage = lazy(() => import("./pages/AdminPage"));

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={<div className="min-h-screen bg-[#141414]" />}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<HomePage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </Suspense>
    </AnimatePresence>
  );
}

export default function App() {
  useEffect(() => {
    // Redirect plain /admin (or /admin/) path to /#/admin
    const { pathname, hash, origin } = window.location;
    if (/\/admin\/?$/.test(pathname) && !hash.startsWith("#/admin")) {
      const basePath = pathname.replace(/\/admin\/?$/, "/");
      window.location.replace(`${origin}${basePath}#/admin`);
    }
  }, []);

  return (
    <SiteDataProvider>
      <HashRouter>
        <AnimatedRoutes />
      </HashRouter>
    </SiteDataProvider>
  );
}
