import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { TripsContextProvider } from "./context/TripsContext";
import Admin from "./pages/Admin";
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

const router = createBrowserRouter([
  { path: "/", element: <Home /> },
  { path: "/register", element: <Register /> },
  { path: "/login", element: <Login /> },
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
