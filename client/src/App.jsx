import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { BazaarContextProvider } from "./context/BazaarContext";
import { GymSessionsContextProvider } from "./context/GymSessionsContext";
import { TripsContextProvider } from "./context/TripsContext";
import Admin from "./pages/Admin";
import Applications from "./pages/Applications";
import Bazaars from "./pages/Bazaars";
import Conference from "./pages/conference";
import Courts from "./pages/Courts";
import ConferenceForm from "./pages/CreateConference";
import CreateWorkShop from "./pages/CreateWorkShop";
import EventOfficeDashboard from "./pages/EventOfficeDashboard";
import GymSessions from "./pages/GymSessions";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Professor from "./pages/Professor";
import Register from "./pages/Register";
import StudentDashboard from "./pages/StudentDashboard";
import Trips from "./pages/Trips";
import Users from "./pages/Users";
import Vendor from "./pages/Vendor";
import ViewGymSessions from "./pages/ViewGymSessions";
import WorkshopDetails from "./pages/WorkShopDetails";
import Workshops from "./pages/Workshops";
import TADashboard from "./pages/TADashboard";
import StaffDashboard from "./pages/StaffDashboard";
import EventsManagement from "./pages/EventsManagement";
import VerifyEmail from "./pages/VerifyEmail";
import SuperUsers from "./pages/SuperUsers";
import UnverifiedUsers from "./pages/UnverifiedUsers";
import EventsPage from "./pages/EventsPage";
import MyRegisteredEvents from "./pages/MyRegisteredEvents";
import ProtectedRoute from "./components/ProtectedRoute";

const router = createBrowserRouter([
  // Public routes
  { path: "/", element: <Home /> },
  { path: "/verify-account/token?", element: <VerifyEmail /> },
  { path: "/register", element: <Register /> },
  { path: "/login", element: <Login /> },

  // ---- Protected Routes ----

  { 
    path: "/bazaar",
    element: (
      <ProtectedRoute allowedRoles={["Events Office"]}>
        <Bazaars />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/admin",
    element: (
      <ProtectedRoute allowedRoles={["Admin"]}>
        <Admin />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/getAllUsers",
    element: (
      <ProtectedRoute allowedRoles={["Admin"]}>
        <Users />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/unverified-users",
    element: (
      <ProtectedRoute allowedRoles={["Admin"]}>
        <UnverifiedUsers />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/super-users",
    element: (
      <ProtectedRoute allowedRoles={["Admin"]}>
        <SuperUsers />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/professor",
    element: (
      <ProtectedRoute allowedRoles={["Professor"]}>
        <Professor />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/createWorkShop",
    element: (
      <ProtectedRoute allowedRoles={["Professor"]}>
        <CreateWorkShop />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/workshop/:id",
    element: (
      <ProtectedRoute allowedRoles={["Professor"]}>
        <WorkshopDetails />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/trips",
    element: (
      <ProtectedRoute allowedRoles={["Events Office"]}>
        <Trips />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/vendor",
    element: (
      <ProtectedRoute allowedRoles={["Vendor"]}>
        <Vendor />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/gymSessions",
    element: (
      <ProtectedRoute allowedRoles={["Events Office"]}>
        <GymSessions />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/courts",
    element: (
      <ProtectedRoute allowedRoles={["Student"]}>
        <Courts />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/viewGymSessions",
    element: (
      <ProtectedRoute allowedRoles={["Events Office","Staff","TA","Professor","Student"]}>
        <ViewGymSessions />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/conferences",
    element: (
      <ProtectedRoute allowedRoles={["Events Office"]}>
        <Conference />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/conference/new",
    element: (
      <ProtectedRoute allowedRoles={["Events Office"]}>
        <ConferenceForm />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/conference/:id/edit",
    element: (
      <ProtectedRoute allowedRoles={["Events Office"]}>
        <ConferenceForm />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/event-office-dashboard",
    element: (
      <ProtectedRoute allowedRoles={["Events Office"]}>
        <EventOfficeDashboard />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/events",
    element: (
      <ProtectedRoute allowedRoles={["Events Office","Admin","Staff","TA","Professor","Student"]}>
        <EventsPage />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/my-registered-events",
    element: (
      <ProtectedRoute allowedRoles={["Student","TA","Staff","Professor"]}>
        <MyRegisteredEvents />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/events-management",
    element: (
      <ProtectedRoute allowedRoles={["Admin"]}>
        <EventsManagement />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/getAllWorkshops",
    element: (
      <ProtectedRoute allowedRoles={["Events Office"]}>
        <Workshops />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/Applications",
    element: (
      <ProtectedRoute allowedRoles={["Events Office","Admin"]}>
        <Applications />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/student-dashboard",
    element: (
      <ProtectedRoute allowedRoles={["Student"]}>
        <StudentDashboard />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/TADashboard",
    element: (
      <ProtectedRoute allowedRoles={["TA"]}>
        <TADashboard />
      </ProtectedRoute>
    ),
  },

  { 
    path: "/StaffDashboard",
    element: (
      <ProtectedRoute allowedRoles={["Staff"]}>
        <StaffDashboard />
      </ProtectedRoute>
    ),
  },
]);

export default function App() {
  return (
    <>
      <AuthProvider>
        <TripsContextProvider>
          <BazaarContextProvider>
            <GymSessionsContextProvider>
              <RouterProvider router={router} />
            </GymSessionsContextProvider>
          </BazaarContextProvider>
        </TripsContextProvider>
      </AuthProvider>
    </>
  );
}
