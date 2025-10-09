import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { TripsContextProvider } from "./context/TripsContext";
import Admin from "./pages/Admin";
import Trips from "./pages/Trips";
import GymSessions from "./pages/GymSessions";
import { GymSessionsContextProvider } from "./context/GymSessionsContext";
import Bazaars from "./pages/Bazaars";
import CreateWorkShop from "./pages/CreateWorkShop";
import FetchUser from "./pages/FetchUser";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Professor from "./pages/Professor";
import Register from "./pages/Register";
import Users from "./pages/Users";
import WorkshopDetails from "./pages/WorkShopDetails";
import Conference from "./pages/conference";
import EventOfficeDashboard from "./pages/EventOfficeDashboard";

const router = createBrowserRouter([
  { path: "/event-office-dashboard", element: <EventOfficeDashboard /> },
  { path: "/", element: <Home /> },
  { path: "/register", element: <Register /> },
  { path: "/login", element: <Login /> },
  { path:"/trips",  element:<Trips />,},
  { path:"/gymSessions", element:<GymSessions />,},
  { path: "/fetch", element: <FetchUser /> },
  { path: "/bazaar", element: <Bazaars /> },
  { path: "/admin", element: <Admin /> },
  { path: "/getAllUsers", element: <Users /> },
  { path: "/professor", element: <Professor /> },
  { path: "/createWorkShop", element: <CreateWorkShop /> },
  { path: "/workshop/:id", element: <WorkshopDetails /> },
  { path: "/conferences", element: <Conference /> }, 
]);

export default function App() {
  return (
    <>
      <AuthProvider>
        <TripsContextProvider>
          <GymSessionsContextProvider>
            <RouterProvider router={router} />
          </GymSessionsContextProvider>
        </TripsContextProvider>
      </AuthProvider>
    </>
  );
}
