import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getFavEvents } from "../api.js";
import useAuth from "../hooks/useAuth";

export default function FavoritesPage() {
  const { user } = useAuth();
  const [favEvents, setFavEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchFavs() {
      if (!user?.email) return;
      try {
        setLoading(true);
        const events = await getFavEvents({ email: user.email });
        setFavEvents(events.data || []);
      } catch (err) {
        console.error("Error fetching favorites:", err);
        setError("Failed to load favorites.");
      } finally {
        setLoading(false);
      }
    }
    fetchFavs();
  }, [user]);

  const getEventTitle = (ev) => {
    return (
      ev.title ||
      ev.name ||
      ev.topic ||
      ev.workshop_name ||
      ev.trip_name ||
      ev.event_name ||
      "Untitled Event"
    );
  };

  const getEventSubtitle = (ev) => {
    return (
      ev.description ||
      ev.details ||
      ev.destination ||
      ev.location ||
      ev.summary ||
      ev.about ||
      ""
    );
  };

  const getEventDate = (ev) => {
    return (
      ev.date ||
      ev.start_date ||
      ev.startDate ||
      ev.event_date ||
      ev.createdAt ||
      ev.updatedAt ||
      ""
    );
  };

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Your Favorite Events ❤️</h1>
      <button onClick={() => navigate(-1)}>Back</button>

      {loading && <p style={styles.message}>Loading favorites...</p>}
      {error && <p style={styles.error}>{error}</p>}
      {!loading && favEvents.length === 0 && (
        <p style={styles.message}>
          You haven’t added any events to favorites yet.
        </p>
      )}

      <div style={styles.grid}>
        {favEvents.map((ev) => (
          <div key={ev._id} style={styles.card}>
            <div style={styles.header}>
              <h2 style={styles.eventTitle}>{getEventTitle(ev)}</h2>
              <span style={styles.badge}>{ev.event_type}</span>
            </div>

            <p style={styles.subtitle}>{getEventSubtitle(ev)}</p>

            <div style={styles.meta}>
              <span style={styles.date}>
                {new Date(getEventDate(ev)).toLocaleDateString()}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  page: {
    padding: "30px",
    color: "var(--text)",
  },
  title: {
    fontSize: "1.8rem",
    marginBottom: "20px",
  },
  message: {
    opacity: 0.6,
    fontSize: "1rem",
  },
  error: {
    color: "red",
    marginBottom: "10px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "18px",
  },
  card: {
    background: "var(--panel)",
    border: "1px solid var(--border)",
    borderRadius: "16px",
    padding: "18px",
    boxShadow: "var(--shadow)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  eventTitle: {
    margin: 0,
    fontSize: "1.2rem",
  },
  badge: {
    background: "var(--accent)",
    color: "#fff",
    borderRadius: "8px",
    padding: "4px 10px",
    fontSize: "0.8rem",
  },
  subtitle: {
    opacity: 0.8,
    marginTop: "8px",
    fontSize: "0.9rem",
  },
  meta: {
    marginTop: "10px",
    fontSize: "0.85rem",
    opacity: 0.7,
  },
  actions: {
    marginTop: "14px",
    display: "flex",
    justifyContent: "flex-end",
  },
};
