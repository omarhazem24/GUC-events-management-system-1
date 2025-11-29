import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAllWorkshops,
  getConferences,
  getBazaars,
  getTrips,
  deleteWorkShop,
  deleteConference,
  deleteBazaar,
  deleteTrip,
} from "../api";
import "../css/Trips.css";
import "../css/EventsManagement.css";
import useAuth from "../hooks/useAuth.js";

const EventsManagement = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [events, setEvents] = useState({
    workshops: [],
    conferences: [],
    bazaars: [],
    trips: [],
  });
  const [loading, setLoading] = useState({
    workshops: true,
    conferences: true,
    bazaars: true,
    trips: true,
  });
  const [error, setError] = useState(null);

  // Fetch all events data
  useEffect(() => {
    if(!user) return;
    const fetchAllEvents = async () => {
      try {
        // Fetch workshops
        try {
          const workshopsData = await getAllWorkshops();
          const workshopsArray = Array.isArray(workshopsData)
            ? workshopsData
            : workshopsData.data?.workShops || workshopsData.workshops || [];
          // Filter to only show published workshops
          const publishedWorkshops = workshopsArray.filter(workshop => workshop.status === 'Published');
          setEvents(prev => ({ ...prev, workshops: publishedWorkshops }));
        } catch (err) {
          console.error("Error fetching workshops:", err);
          setEvents(prev => ({ ...prev, workshops: [] }));
        } finally {
          setLoading(prev => ({ ...prev, workshops: false }));
        }

        // Fetch conferences
        try {
          const conferencesData = await getConferences();
          setEvents(prev => ({ 
            ...prev, 
            conferences: conferencesData.data?.conferences || [] 
          }));
        } catch (err) {
          console.error("Error fetching conferences:", err);
          setEvents(prev => ({ ...prev, conferences: [] }));
        } finally {
          setLoading(prev => ({ ...prev, conferences: false }));
        }

        // Fetch bazaars
        try {
          const bazaarsData = await getBazaars();
          const allBazaars = bazaarsData.data?.bazaars || [];
          const bazaarsWithNoAttendees = allBazaars.filter((b) => {
            const inferredCount = typeof b.attendee_count === "number"
              ? b.attendee_count
              : (Array.isArray(b.attendees) ? b.attendees.length : 0);
            return inferredCount === 0;
          });
          setEvents(prev => ({ 
            ...prev, 
            bazaars: bazaarsWithNoAttendees 
          }));
        } catch (err) {
          console.error("Error fetching bazaars:", err);
          setEvents(prev => ({ ...prev, bazaars: [] }));
        } finally {
          setLoading(prev => ({ ...prev, bazaars: false }));
        }

        // Fetch trips
        try {
          const tripsData = await getTrips();
          setEvents(prev => ({ 
            ...prev, 
            trips: Array.isArray(tripsData) ? tripsData : tripsData.data || [] 
          }));
        } catch (err) {
          console.error("Error fetching trips:", err);
          setEvents(prev => ({ ...prev, trips: [] }));
        } finally {
          setLoading(prev => ({ ...prev, trips: false }));
        }

      } catch (err) {
        setError("Failed to load events data");
        console.error("Error fetching events:", err);
      }
    };

    fetchAllEvents();
  }, [user]);

  const handleDelete = async (id, type) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete this ${type}? This action cannot be undone.`
    );
    
    if (confirmed) {
      try {
        switch (type) {
          case 'workshop':
            await deleteWorkShop(id);
            setEvents(prev => ({ ...prev, workshops: prev.workshops.filter(w => w._id !== id) }));
            break;
          case 'conference':
            await deleteConference(id);
            setEvents(prev => ({ ...prev, conferences: prev.conferences.filter(c => c._id !== id) }));
            break;
          case 'bazaar':
            await deleteBazaar(id);
            setEvents(prev => ({ ...prev, bazaars: prev.bazaars.filter(b => b._id !== id) }));
            break;
          case 'trip':
            await deleteTrip(id);
            setEvents(prev => ({ ...prev, trips: prev.trips.filter(t => t._id !== id) }));
            break;
          default:
            break;
        }
        alert(`${type.charAt(0).toUpperCase() + type.slice(1)} deleted successfully!`);
      } catch (error) {
        console.error(`Error deleting ${type}:`, error);
        alert(`Failed to delete ${type}. Please try again.`);
      }
    }
  };

  const EventCard = ({ event, type }) => {
    const getEventDetails = () => {
      switch (type) {
        case 'workshop':
          return {
            title: event.name,
            description: event.Description,
            date: event.startDate,
            location: event.location,
            status: event.status,
            attendees: event.attendees?.length || 0,
            capacity: event.capacity,
          };
        case 'conference':
          return {
            title: event.name,
            description: event.shortDescription,
            date: event.startDate,
            location: 'Conference',
            status: 'Published',
            attendees: 0,
            capacity: 'N/A',
          };
        case 'bazaar':
          return {
            title: event.name,
            description: event.description,
            date: event.start_date,
            location: event.location,
            status: 'Published',
            attendees: event.attendee_count || 0,
            capacity: 'N/A',
          };
        case 'trip':
          return {
            title: event.name,
            description: event.shortDesc,
            date: event.startTime,
            location: event.location,
            status: 'Published',
            attendees: 0,
            capacity: event.capacity,
          };
        default:
          return {};
      }
    };

    const details = getEventDetails();

    return (
      <article className="trip-details">
        <div>
          <h4>{details.title}</h4>
          <p style={{ color: "var(--muted)", marginTop: 8 }}>{details.description}</p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 12 }}>
          <p style={{ margin: 0 }}>
            <strong>Date:</strong> {new Date(details.date).toLocaleDateString()}
          </p>
          <p style={{ margin: 0 }}>
            <strong>Location:</strong> {details.location}
          </p>
          {details.capacity !== 'N/A' && (
            <p style={{ margin: 0 }}>
              <strong>Capacity:</strong> {details.attendees}/{details.capacity}
            </p>
          )}
        </div>
        <div style={{ marginTop: 12 }}>
          <button 
            className="trips-btn danger"
            onClick={() => handleDelete(event._id, type)}
          >
            Delete
          </button>
        </div>
      </article>
    );
  };

  const EventSection = ({ title, events, loading, type, icon }) => (
    <section style={{ marginBottom: 32 }}>
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center", 
        marginBottom: 16,
        paddingBottom: 12,
        borderBottom: "1px solid var(--border)"
      }}>
        <h2 style={{ color: "var(--text)", margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
          {icon && <span>{icon}</span>}
          {title}
        </h2>
        <span style={{ 
          color: "var(--muted)", 
          fontSize: "0.95rem",
          background: "var(--panel)",
          padding: "4px 12px",
          borderRadius: "12px"
        }}>
          {loading ? "..." : events.length} events
        </span>
      </div>
      
      {loading ? (
        <div className="trips-list">
          {Array.from({ length: 3 }).map((_, i) => (
            <article key={i} className="trip-details" style={{ 
              background: "var(--panel)",
              animation: "pulse 1.5s ease-in-out infinite"
            }}>
              <div style={{ height: 20, background: "var(--card-hover)", borderRadius: 4, marginBottom: 8 }}></div>
              <div style={{ height: 16, background: "var(--card-hover)", borderRadius: 4, marginBottom: 6 }}></div>
              <div style={{ height: 16, background: "var(--card-hover)", borderRadius: 4, width: "60%" }}></div>
            </article>
          ))}
        </div>
      ) : events.length === 0 ? (
        <div style={{ 
          textAlign: "center", 
          padding: 40, 
          color: "var(--muted)",
          background: "var(--panel)",
          borderRadius: 12,
          border: "1px solid var(--border)"
        }}>
          <p>No {title.toLowerCase()} found.</p>
        </div>
      ) : (
        <div className="trips-list">
          {events.map((event) => (
            <EventCard key={event._id} event={event} type={type} />
          ))}
        </div>
      )}
    </section>
  );

  if (error) {
    return (
      <div className="trips">
        <div className="trips-alert">{error}</div>
      </div>
    );
  }

  return (
    <div className="trips">
      <header className="trips-header">
        <h1>Events Management</h1>
        <nav>
          <button className="trips-btn ghost" onClick={() => navigate("/admin")}>Back</button>
          <button className="trips-btn" onClick={() => window.location.reload()}>Refresh</button>
        </nav>
      </header>

      <main>
        <EventSection
          title="Workshops"
          events={events.workshops}
          loading={loading.workshops}
          type="workshop"
          icon=""
        />

        <EventSection
          title="Conferences"
          events={events.conferences}
          loading={loading.conferences}
          type="conference"
          icon=""
        />

        <EventSection
          title="Bazaars"
          events={events.bazaars}
          loading={loading.bazaars}
          type="bazaar"
          icon=""
        />

        <EventSection
          title="Trips"
          events={events.trips}
          loading={loading.trips}
          type="trip"
          icon=""
        />
      </main>

    </div>
  );
};

export default EventsManagement;
