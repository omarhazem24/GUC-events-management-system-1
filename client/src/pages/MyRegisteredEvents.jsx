import React, { useEffect, useState } from "react";
import "../css/Trips.css";
import { myEvents, participateTrip, attendWorkshop, logoutUser } from "../api";
import useAuth from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";

export default function MyRegisteredEvents() {
  const { user, setUser, setToken } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState({ trips: [], workshops: [] });
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    if (!user) return;
    if(!["Staff", "TA", "Professor", "Student"].includes(user.role)){
      navigate("/");
      return;
    }
    async function fetchRegisteredEvents() {
      try {
        const response = await myEvents({ user_id: user.id });
        setEvents(response.data);
      } catch (err) {
        console.error("Error fetching registered events:", err);
      }
    }
    fetchRegisteredEvents();
  }, [user]);

  const handleUnregister = async (type, id) => {
    try {
      if (type === "Trip") {
        await participateTrip({ trip_id: id, action: "leave", user_id: user.id });
      } else {
        await attendWorkshop({ workshop_id: id, action: "leave", user_id: user.id });
      }
      // Remove from UI
      setEvents((prev) => ({
        ...prev,
        [type === "Trip" ? "trips" : "workshops"]: prev[
          type === "Trip" ? "trips" : "workshops"
        ].filter((e) => e._id !== id),
      }));
    } catch (err) {
      console.error("Error unregistering:", err);
    }
  };

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleLogout = async () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    await logoutUser({ email: user.email });
    setToken(null);
    setUser(null);
    navigate("/");
  };

  return (
    <div className="trips">
      <header className="trips-header">
        <h1>My Registered Events</h1>
        <nav>
          <button onClick={() => navigate("/")} className="trips-btn">Home</button>
          <button onClick={() => navigate("/events")} className="trips-btn">All Events</button>
          <button onClick={handleLogout} className="trips-btn danger">Logout</button>
        </nav>
      </header>

      {events.trips.length === 0 && events.workshops.length === 0 ? (
        <div className="trips-empty"><h3>You have not registered for any events</h3></div>
      ) : (
        <section className="trips-list">
          {Object.entries(events).map(([type, list]) =>
            list.length ? (
              <React.Fragment key={type}>
                {list.map((event) => (
                  <article key={event._id} className="trip-details">
                    <h4 style={{ margin: 0 }}>{event.name}</h4>
                    <p className="event-type">{event.event_type}</p>
                    <p>Start: {event.startTime ? new Date(event.startTime).toLocaleString() : event.startDate ? new Date(event.startDate).toLocaleString() : "-"}</p>
                    <p>End: {event.endTime ? new Date(event.endTime).toLocaleString() : event.endDate ? new Date(event.endDate).toLocaleString() : "-"}</p>
                    {expandedId === event._id && (
                      <div className="bzr-desc">
                        <p>Location: {event.location}</p>
                        {event.event_type === "Workshop" ? <p>Faculty: {event.faculty}</p> : null}
                        {event.event_type === "Workshop" ? (
                          <p>Description: {event.Description}</p>
                        ) : (
                          <p>Description: {event.shortDesc}</p>
                        )}
                        {event.event_type === "Workshop" ? <p>Agenda: {event.agenda}</p> : null}
                        {event.event_type === "Workshop" ? (
                          <div>
                            <p>Professors:</p>
                            {event.professors.map((prof) => (
                              <p key={prof.email}>{prof.first_name} {prof.last_name} {prof.email}</p>
                            ))}
                          </div>
                        ) : null}
                        {event.event_type === "Trip" ? <p>Price: {event.price}</p> : null}
                        {event.event_type === "Trip" ? (
                          <p>Capacity: {event.participants.length}/{event.capacity}</p>
                        ) : (
                          <p>Capacity: {event.attendees.length}/{event.capacity}</p>
                        )}
                      </div>
                    )}
                    <div className="trip-actions">
                      <button className="trips-btn" onClick={() => toggleExpand(event._id)}>
                        {expandedId === event._id ? "Hide Details" : "View Details"}
                      </button>
                      <button className="trips-btn danger" onClick={() => handleUnregister(event.event_type, event._id)}>
                        Unregister
                      </button>
                    </div>
                  </article>
                ))}
              </React.Fragment>
            ) : null
          )}
        </section>
      )}
    </div>
  );
}