import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";

import Home from "./pages/Home";
import Solutions from "./pages/Solutions";
import Dashboard from "./pages/Dashboard";
import Diagnose from "./pages/Diagnose";
import Booking from "./pages/Booking";
import HomeHealth from "./pages/HomeHealth";
import Admin from "./pages/Admin";
import ProDashboard from "./pages/ProDashboard";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

function App() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/solutions" element={<Solutions />} />

          {/* Client Portals */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/diagnose" element={<Diagnose />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/home-health" element={<HomeHealth />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />

          {/* Technician Portal */}
          <Route path="/pro-dashboard" element={<ProDashboard />} />

          {/* Admin Portal */}
          <Route path="/admin" element={<Admin />} />

          {/* Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default App;
