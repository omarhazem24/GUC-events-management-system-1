import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchByToken, getProfessorWorkShops, logoutUser } from "../api";
import "../css/Professor.css";
import "../css/Trips.css"
import useAuth from "../hooks/useAuth";

const Professor = () => {
  const { user, setUser, setToken } = useAuth();
  const [professor, setProfessor] = useState(null);
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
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

  useEffect(() => {
    const fetchData = async () => {
      try {
        const record = await fetchByToken(localStorage.getItem("token"));
        const professorEmail = record.data.user.email;
        setProfessor(record.data.user);

        const workShops = await getProfessorWorkShops({
          email: professorEmail,
        });
        setWorkshops(workShops.data.workShop);

        setLoading(false);
      } catch (err) {
        console.error(err);
        setError("Failed to load professor dashboard.");
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading)
    return <div className="text-center mt-10 text-lg">Loading...</div>;
  if (error)
    return <div className="text-center mt-10 text-red-500">{error}</div>;

  return (
    <div className="professor-page">
      <header className="professor-header">
        <h1>Welcome, Professor {professor?.first_name || "User"}</h1>
        <div className="header-buttons">
          <button onClick={goHome} className="logout-button">
            Home
          </button>
          <button onClick={handleLogout} className="logout-button">
            Logout
          </button>
        </div>
      </header>

      <section className="professor-container">
        <button onClick={() => navigate("/events")}
          className="trips-btn primary" style={{ fontSize: "1.3rem", padding: "2rem 3rem" }}>
          View Events
        </button>
        <h2>My Workshops</h2>
        <Link to="/CreateWorkShop" className="details-button">
          New
        </Link>
        <div className="workshop-cards">
          {workshops.length > 0 ? (
            workshops.map((ws, index) => (
              <div key={index} className="workshop-card">
                <h3>{ws.name}</h3>
                <p>📍 {ws.location}</p>
                <p>
                  🗓️ {formatDate(ws.startDate)} – {formatDate(ws.endDate)}
                </p>
                <p>💰 Budget: ${ws.budget}</p>
                <button
                  className="details-button"
                  onClick={() => navigate(`/workshop/${ws._id}`)}
                >
                  View Details
                </button>
              </div>
            ))
          ) : (
            <p>No workshops found.</p>
          )}
        </div>
        <button className="details-button" onClick={() => navigate("/viewGymSessions")}>View Gym Sessions</button>
      </section>
    </div>
  );
};

export default Professor;
