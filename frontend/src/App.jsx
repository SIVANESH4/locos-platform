
import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CheckEmail from "./pages/CheckEmail";
import VerifyEmail from "./pages/VerifyEmail";

import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";

import CustomerDashboard from "./pages/customer/CustomerDashboard";
import CustomerBookings from "./pages/customer/CustomerBookings";
import CustomerBookingCreate from "./pages/customer/CustomerBookingCreate";
import CustomerProfile from "./pages/customer/CustomerProfile";
import TechnicianDashboard from "./pages/technician/TechnicianDashboard";
import TechnicianDiscovery from "./pages/technician/TechnicianDiscovery";
import TechnicianDetails from "./pages/technician/TechnicianDetails";
import TechnicianOnboarding from "./pages/technician/TechnicianOnboarding";
import TechnicianProfile from "./pages/technician/TechnicianProfile";
import TechnicianRequests from "./pages/technician/TechnicianRequests";
import TechnicianJobs from "./pages/technician/TechnicianJobs";

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/check-email" element={<CheckEmail />} />
      <Route path="/verify-email" element={<VerifyEmail />} />

      {/* Public technician discovery */}
      <Route path="/technicians" element={<TechnicianDiscovery />} />
      <Route path="/technicians/:id" element={<TechnicianDetails />} />


      {/* Customer portal */}
      <Route element={<ProtectedRoute allowedRoles={["CUSTOMER"]} />}>
        <Route element={<DashboardLayout />}>
          <Route
            path="/customer/dashboard"
            element={<CustomerDashboard />}
          />
          <Route
            path="/customer/bookings"
            element={<CustomerBookings />}
          />
          <Route
            path="/customer/bookings/new"
            element={<CustomerBookingCreate />}
          />
          <Route path="/customer/profile" element={<CustomerProfile />} />

        </Route>
      </Route>

      {/* Technician portal */}
      <Route element={<ProtectedRoute allowedRoles={["TECHNICIAN"]} />}>
        <Route element={<DashboardLayout />}>
          <Route
            path="/technician/dashboard"
            element={<TechnicianDashboard />}
          />
          <Route
            path="/technician/profile"
            element={<TechnicianProfile />}
          />
          <Route
  path="/technician/requests"
  element={<TechnicianRequests />}
/>   
        <Route
  path="/technician/jobs"
  element={<TechnicianJobs />}
/>
        </Route>
    
        {/* Onboarding remains outside the dashboard layout */}
        <Route
          path="/technician/onboarding"
          element={<TechnicianOnboarding />}
        />
        
      </Route>
    </Routes>
  );
}

export default App;
