import { createBrowserRouter, RouterProvider } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { BazaarContextProvider } from "./context/BazaarContext";
import { GymSessionsContextProvider } from "./context/GymSessionsContext";
import { TripsContextProvider } from "./context/TripsContext";
import Admin from "./pages/Admin";
import Applications from "./pages/Applications";
import Attendees from "./pages/Attendees";
import Bazaars from "./pages/Bazaars";
import Conference from "./pages/conference";
import Courts from "./pages/Courts";
import ConferenceForm from "./pages/CreateConference";
import CreateWorkShop from "./pages/CreateWorkShop";
import EventOfficeDashboard from "./pages/EventOfficeDashboard";
import EventsManagement from "./pages/EventsManagement";
import EventsPage from "./pages/EventsPage";
import FavoritesPage from "./pages/FavouritesPage";
import GymSessions from "./pages/GymSessions";
import Home from "./pages/Home";
import Login from "./pages/Login";
import MyRegisteredEvents from "./pages/MyRegisteredEvents";
import Notifications from "./pages/Notifications";
import Professor from "./pages/Professor";
import Register from "./pages/Register";
import StaffDashboard from "./pages/StaffDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import SuperUsers from "./pages/SuperUsers";
import TADashboard from "./pages/TADashboard";
import Trips from "./pages/Trips";
import UnverifiedUsers from "./pages/UnverifiedUsers";
import Users from "./pages/Users";
import Vendor from "./pages/Vendor";
import VerifyEmail from "./pages/VerifyEmail";
import ViewGymSessions from "./pages/ViewGymSessions";
import WorkshopDetails from "./pages/WorkShopDetails";
import Workshops from "./pages/Workshops";
import VendorFinancials from "./pages/VendorFinancials";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentCancel from "./pages/PaymentCancel";
import Polls from "./pages/Polls";
import CreatePoll from "./pages/CreatePoll";
import { User } from "lucide-react";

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
      <ProtectedRoute
        allowedRoles={["Events Office", "Staff", "TA", "Professor", "Student"]}
      >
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
      <ProtectedRoute
        allowedRoles={[
          "Events Office",
          "Admin",
          "Staff",
          "TA",
          "Professor",
          "Student",
        ]}
      >
        <EventsPage />
      </ProtectedRoute>
    ),
  },

  {
    path: "/my-registered-events",
    element: (
      <ProtectedRoute allowedRoles={["Student", "TA", "Staff", "Professor"]}>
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
      <ProtectedRoute allowedRoles={["Events Office", "Admin"]}>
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

  {
    path: "/professor",
    element: (
      <ProtectedRoute allowedRoles={["Professor"]}>
        <Professor />
      </ProtectedRoute>
    ),
  },

  {
    path: "/getUserNotifications",
    element: <Notifications />,
  },

  {
    path: "/professor/:workshop_id/attendees",
    element: <Attendees />,
  },

  {
    path: "/FavList",
    element: <FavoritesPage />,
  },

  {
    path: "/user-financials",
    element: <VendorFinancials />,
  },
  {
    path: "/payment-success",
    element: (
      <ProtectedRoute allowedRoles={["Student", "TA", "Staff", "Professor"]}>
        <PaymentSuccess />
      </ProtectedRoute>
    )
  },
  {
    path: "/payment-cancel",
    element: (
      <ProtectedRoute allowedRoles={["Student", "TA", "Staff", "Professor"]}>
        <PaymentCancel />
      </ProtectedRoute>
    )
  },
  {
    path: "/polls",
    element: (
      <ProtectedRoute allowedRoles={["Student", "Staff", "TA", "Professor", "Events Office", "Admin"]}>
        <Polls />
      </ProtectedRoute>
    )
  },
  {
    path: "/create-poll",
    element: (
      <ProtectedRoute allowedRoles={["Events Office", "Admin"]}>
        <CreatePoll />
      </ProtectedRoute>
    )
  }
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
