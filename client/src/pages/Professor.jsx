import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProfessorWorkShops, logoutUser, sendCertificates } from "../api";
import ConfirmationModal from "../components/ConfirmationModal";
import ViewLoyalty from "../components/ViewLoyalty";
import "../css/Professor.css";
import "../css/Trips.css";
import useAuth from "../hooks/useAuth";

const Professor = () => {
  const { user, setUser, setToken } = useAuth();
  const [professor, setProfessor] = useState(null);
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [feedbackModal, setFeedbackModal] = useState(false);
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
    if (!user) return;
    const fetchData = async () => {
      try {
        // const record = await fetchByToken(localStorage.getItem("token"));
        const professorEmail = user.email;
        setProfessor(user);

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
  }, [user]);

  const handleSendCertificates = async (name, participants, created_by) => {
    try {
      const res = await sendCertificates({
        name: name,
        participants: participants,
        created_by: created_by,
      });

      if (res.status == 200) {
        setFeedback("Success");
        setMessage(
          "Certificate mails sent to workshop participants successfully"
        );
      }
    } catch (err) {
      setMessage(
        "An error occurred while sending the certificate emails, please contact an admin"
      );
      setFeedback("Error");
    }

    setFeedbackModal(true);
  };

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
    <div className="trips">
      <header className="trips-header">
        <h1>Welcome, Professor {professor?.first_name || "User"}</h1>
        <nav>
          <button onClick={goHome} className="trips-btn ghost">
            Home
          </button>
          {!["Events Office", "Admin", "Vendor"].includes(user.role) && (
            <button
              onClick={() => navigate("/FavList")}
              className="trips-btn"
              style={{ marginRight: "8px" }}
            >
              Favourites List
            </button>
          )}
          <button
            className="trips-btn ghost"
            onClick={() => navigate("/my-registered-events")}
          >
            My Registered Events
          </button>
          <button
            onClick={() => navigate("/getUserNotifications")}
            className="trips-btn ghost"
          >
            Notifications
          </button>
          <button onClick={handleLogout} className="trips-btn danger">
            Logout
          </button>
        </nav>
      </header>

      {/* Quick actions section */}
      <section className="trips-list">
        {feedbackModal && (
          <ConfirmationModal
            title={feedback}
            text={message}
            onCancel={() => setFeedbackModal(false)}
            onConfirm={() => setFeedbackModal(false)}
          />
        )}
        <article
          className="trip-details"
          onClick={() => navigate("/events")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>View Events</h4>
          <p>Explore workshops, trips, bazaars, and more across the campus.</p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/createWorkShop")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>Create New Workshop</h4>
          <p>Start a new workshop and publish details for attendees.</p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/viewGymSessions")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>View Gym Sessions</h4>
          <p>Browse upcoming sessions, check capacity, and secure your spot.</p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/polls")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>Vote in Polls</h4>
          <p>Vote for vendors to set up booths in the platform.</p>
        </article>
      </section>

      {/* My workshops listing section */}
      <section style={{ marginTop: 16 }}>
        <h2 style={{ margin: "0 0 12px 0" }}>My Workshops</h2>
        <div className="trips-list">
          {workshops.length > 0 ? (
            workshops.map((ws, index) => (
              <article key={index} className="trip-details">
                <h4 style={{ margin: 0 }}>{ws.name}</h4>
                <p>📍 {ws.location}</p>
                <p>
                  🗓️ {formatDate(ws.startDate)} – {formatDate(ws.endDate)}
                </p>
                <p>💰 Budget: ${ws.budget}</p>
                <p>
                  <span
                    className={`bzr-status ${
                      (ws.status || "").toLowerCase() === "published"
                        ? "approved"
                        : (ws.status || "").toLowerCase()
                    }`}
                  >
                    {ws.status}
                  </span>
                  {ws.status == "Needs Edits" ? (
                    <>
                      <br />
                      <span>{ws.editRequest}</span>
                    </>
                  ) : (
                    ""
                  )}
                </p>
                <div className="trip-actions">
                  {ws.status === "Published" &&
                    new Date(ws.endDate) <= new Date() && (
                      <button
                        className="trips-btn primary"
                        onClick={() =>
                          handleSendCertificates(
                            ws.name,
                            ws.confirmed_participants,
                            ws.createdBy
                          )
                        }
                      >
                        Send Certificates
                      </button>
                    )}
                  <button
                    className="trips-btn primary"
                    onClick={() => navigate(`/professor/${ws._id}/attendees`)}
                  >
                    Attendees
                  </button>
                  <button
                    className="trips-btn primary"
                    onClick={() => navigate(`/workshop/${ws._id}`)}
                  >
                    View Details
                  </button>
                </div>
              </article>
            ))
          ) : (
            <div className="trips-alert">No workshops found.</div>
          )}
        </div>
      </section>

      <section style={{ marginTop: 16 }}>
        <h2 style={{ margin: "0 0 12px 0" }}>Promo Codes</h2>
        <ViewLoyalty />
      </section>
    </div>
  );
};

export default Professor;
