import { useNavigate } from "react-router-dom";
import { logoutUser } from "../api";
import useAuth from "../hooks/useAuth";
import "../css/Trips.css";

export default function StudentDashboard() {
  const { user, token, setUser, setToken } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    await logoutUser({ email: user.email });
    setToken(null);
    setUser(null);
    navigate("/");
  };

  const goHome = () => {
    navigate("/");
  };

  const goToCourts = () => {
    navigate("/courts");
  };

  return (
    <div className="trips">
      <header className="trips-header">
        <h1>Student Dashboard</h1>
        <nav>
          <button onClick={goHome} className="trips-btn ghost">
            Home
          </button>
          <button onClick={handleLogout} className="trips-btn danger">
            Logout
          </button>
        </nav>
      </header>
      <main className="trips-list" style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", minHeight: 300, gap: "2rem" }}>
        <button onClick={goToCourts} className="trips-btn primary" style={{ fontSize: "1.3rem", padding: "2rem 3rem" }}>
          Book a Court
        </button>
        <button onClick={() => navigate("/viewGymSessions")}
          className="trips-btn primary" style={{ fontSize: "1.3rem", padding: "2rem 3rem" }}>
          View Gym Sessions
        </button>
        <button onClick={() => navigate("/events")} className="trips-btn primary" style={{ fontSize: "1.3rem", padding: "2rem 3rem" }}>
          View Events
        </button>
      </main>
    </div>
  );
}
