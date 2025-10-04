import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import FetchUser from "./pages/FetchUser";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Bazaars from "./pages/Bazaars";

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
    path: "/fetch",
    element: <FetchUser />,
  },
  {
    path: "/b",
    element: <Bazaars />,
  }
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
