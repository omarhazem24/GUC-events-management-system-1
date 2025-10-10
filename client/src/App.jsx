import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { TripsContextProvider } from "./context/TripsContext";
import { BazaarContextProvider } from "./context/BazaarContext";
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
import Trips from "./pages/Trips";
import Vendor from "./pages/Vendor";
import GymSessions from "./pages/GymSessions";
import { GymSessionsContextProvider } from "./context/GymSessionsContext";
import Courts from "./pages/Courts";
import ViewGymSessions from "./pages/ViewGymSessions";

// console.log("Home:", Home);
// console.log("Register:", Register);
// console.log("FetchUser:", FetchUser);
// console.log("AuthProvider:", AuthProvider);

const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/fetch",
    element: <FetchUser />,
  },
  {
    path: "/bazaar",
    element: <Bazaars />,
  },
  {
    path: "/admin",
    element: <Admin />,
  },
  {
    path: "/getAllUsers",
    element: <Users />,
  },
  {
    path: "/professor",
    element: <Professor />,
  },
  {
    path: "/createWorkShop",
    element: <CreateWorkShop />,
  },
  {
    path: "/workshop/:id",
    element: <WorkshopDetails />,
  },
  {
    path:"/trips",
    element:<Trips />,
  },
  {
    path:"/vendor",
    element:<Vendor />,
  },
  {
    path:"/gymSessions",
    element:<GymSessions />,
  },
  {
    path: "/courts",
    element: <Courts />,
  },
  {
    path: "/viewGymSessions",
    element: <ViewGymSessions />,
  },
   { path: "/conferences", element: <Conference /> },  
   { path: "/event-office-dashboard", element: <EventOfficeDashboard /> },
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
