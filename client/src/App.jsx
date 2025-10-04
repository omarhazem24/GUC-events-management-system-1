import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Admin from "./pages/Admin";
import Bazaars from "./pages/Bazaars";
import FetchUser from "./pages/FetchUser";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Users from "./pages/Users";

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
]);

export default function App() {
  return (
    <>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </>
  );
}
