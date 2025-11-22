import { Link, useNavigate } from "react-router-dom";
import { logoutUser } from "../api";
import "../css/Home.css";
import "../css/Trips.css";
import useAuth from "../hooks/useAuth";

export default function Home() {
  const navigate = useNavigate();
  const { user, token, setUser, setToken } = useAuth();

  const handleLogout = async () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    await logoutUser({ email: user.email });
    setToken(null);
    setUser(null);
    navigate("/");
  };

  const handleDashboard = async () => {
    const role = user.role;

    if (role === "Admin") {
      navigate("/admin");
    } else if (role === "Professor") {
      navigate("/professor");
    } else if (role === "Events Office") {
      navigate("/event-office-dashboard");
    } else if (role === "Vendor") {
      navigate("/vendor");
    } else if (role === "Student") {
      navigate("/student-dashboard");
    } else if (role === "TA") {
      navigate("/TADashboard");
    } else if (role === "Staff") {
      navigate("/StaffDashboard");
    } else {
      navigate("/");
    }
  };

  return (
    <div className="container">
      <header className="navbar">
        <h1></h1>
        <nav>
          {token ? (
            <>
              <button
                onClick={handleDashboard}
                className="trips-btn primary"
                style={{ marginRight: "8px" }}
              >
                Dashboard
              </button>
              { !["Events Office", "Admin", "Vendor"].includes(user.role) && (
                <button
                  onClick={() => navigate("/FavList")}
                  className="trips-btn primary"
                  style={{ marginRight: "8px" }}
                >
                  Favourites List
                </button>
              )}
              <button onClick={handleLogout} className="trips-btn danger">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/register"
                className="trips-btn primary"
                style={{ marginRight: "8px" }}
              >
                Register
              </Link>
              <Link to="/login" className="trips-btn success">
                Login
              </Link>
            </>
          )}
        </nav>
      </header>

      <main className="hero">
        <h2>GUC Event Management</h2>
      </main>

      <footer>
        © {new Date().getFullYear()} Five-Guys LLC. All rights reserved.
      </footer>
    </div>
  );
}
