import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  addToFav,
  archiveEvent,
  attendWorkshop,
  getAllEvents,
  logoutUser,
  participateTrip,
  searchEvents,
} from "../api.js";
import FeedbackModal from "../components/Feedback.jsx";
import RegisterModal from "../components/RegisterModal"; // RegisterModal.jsx provided below
import "../css/EventsPage.css";
import "../css/Trips.css";
import useAuth from "../hooks/useAuth";

const EVENT_TYPE_KEYS = [
  "Workshops",
  "Trips",
  "Bazaars",
  "Platform Booths",
  "Conferences",
  //"Gym Session",
];

export default function EventsPage() {
  const navigate = useNavigate();
  const { user, setUser, setToken } = useAuth();
  const [events, setEvents] = useState([]); // flattened array of events
  const [rawGroupedEvents, setRawGroupedEvents] = useState({}); // backend returned grouping
  const [loading, setLoading] = useState(false);
  const [sortAscending, setSortAscending] = useState(true);
  const [showFeedback, setShowFeedback] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  // search / filter state
  const [searchText, setSearchText] = useState("");
  const [filters, setFilters] = useState([]); // values like "Workshop", "Trip", ...
  const [upcomingOnly, setUpcomingOnly] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  // UI state
  const [expandedId, setExpandedId] = useState(null);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [RegisterModalEvent, setRegisterModalEvent] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Sort events by start date (or date fallback)
  const sortedEvents = [...events].sort((a, b) => {
    const dateA = new Date(
      a.start_date || a.startDate || a.startTime || 0
    ).getTime();
    const dateB = new Date(
      b.start_date || b.startDate || b.startTime || 0
    ).getTime();
    return sortAscending ? dateA - dateB : dateB - dateA;
  });

  // ---------------------------
  // Utilities
  // ---------------------------

  const handleLogout = async () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    await logoutUser({ email: user.email });
    setToken(null);
    setUser(null);
    navigate("/");
  };

  function flattenGroupedEvents(grouped) {
    // grouped is an object: { Workshop: [...], Trip: [...], ... }
    const result = [];
    for (const key of Object.keys(grouped || {})) {
      const arr = grouped[key] || [];
      for (const item of arr) {
        // ensure event has type set (backend may or may not set it)
        if (!item.type) item.type = key;
        result.push(item);
      }
    }
    return result;
  }

  function userIsRegistered(event) {
    if (!user) return false;
    // participants may contain user objects or emails or userSchema objects
    const arr = event.participants || event.attendees || [];
    return arr.some((p) => {
      if (!p) return false;
      if (p.email) return p.email === user.email;
      if (p._id) return p._id === user.id;
      return false;
    });
  }

  const handleAddToFav = async (event) => {
    if (!user) {
      setMessage("You must be logged in to add favorites.");
      return;
    }

    try {
      setActionLoading(true);
      await addToFav({
        email: user.email,
        event_type: event.event_type,
        event_id: event._id,
      });
      setMessage("Event added to favorites!");
    } catch (err) {
      console.error("Error adding to favorites:", err);
      setMessage("Failed to add to favorites.");
    } finally {
      setActionLoading(false);
    }
  };

  function eventIsFull(event) {
    const capacity =
      event.capacity ?? event.maxParticipants ?? event.attendee_count ?? 0;
    const count =
      (event.participants && event.participants.length) ||
      (event.attendees && event.attendees.length) ||
      (event.attendee_count ? event.attendee_count : 0) ||
      0;
    return capacity > 0 && count >= capacity;
  }

  function excludedFromRegister(role) {
    if (!role) return true;
    // const normalized = String(role).toLowerCase();
    if (role === "Admin" || role === "Events Office" || role === "Vendor")
      return true;
  }

  // ---------------------------
  // Fetching functions (use your API wrapper)
  // ---------------------------

  async function loadAllEvents(upcoming) {
    setLoading(true);
    setMessage("");
    try {
      const res = await getAllEvents({ upcoming: upcoming });
      console.log(res.data);
      const grouped = res.data || {};
      setRawGroupedEvents(grouped);
      setEvents(flattenGroupedEvents(grouped));
      setIsSearching(false);
    } catch (err) {
      console.error("loadAllEvents error", err);
      setMessage("Failed to load events.");
    } finally {
      setLoading(false);
    }
  }

  async function performSearch(name, types, upcoming) {
    setLoading(true);
    setMessage("");
    try {
      const res = await searchEvents({
        name: name,
        types: types,
        upcoming: upcoming,
      });
      const grouped = res.data || {};
      setRawGroupedEvents(grouped);
      setEvents(flattenGroupedEvents(grouped));
      setIsSearching(true);
    } catch (err) {
      console.error("performSearch error", err);
      setMessage("Search failed.");
    } finally {
      setLoading(false);
    }
  }

  // ---------------------------
  // Effects
  // ---------------------------

  // upcoming-only toggle behavior:
  // - when not searching: toggling upcomingOnly should auto-refetch all events with that param
  // - when searching: toggling only changes state to be included in payload when Confirm Search is clicked
  useEffect(() => {
    if (!user) return;
    if (isSearching) return;
    // auto fetch
    loadAllEvents(upcomingOnly);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [upcomingOnly, isSearching, user]);

  // ---------------------------
  // Handlers
  // ---------------------------
  const handleToggleFilter = (typeKey) => {
    setFilters((prev) =>
      prev.includes(typeKey)
        ? prev.filter((t) => t !== typeKey)
        : [...prev, typeKey]
    );
  };

  const handleConfirmSearch = () => {
    performSearch(searchText || "", filters, upcomingOnly);
  };

  const handleStopSearch = () => {
    setSearchText("");
    setFilters([]);
    setUpcomingOnly(false);
    loadAllEvents({ upcoming: false });
  };

  const openRegisterModal = (event) => {
    setRegisterModalEvent(event);
    setShowRegisterModal(true);
  };

  const confirmRegister = async () => {
    if (!user || !RegisterModalEvent) {
      setMessage("You must be logged in to register.");
      setShowRegisterModal(false);
      return;
    }
    setActionLoading(true);
    setMessage("");
    try {
      // choose endpoint depending on type
      if (RegisterModalEvent.event_type === "Trip") {
        await participateTrip({
          trip_id: RegisterModalEvent._id,
          action: "add",
          user_id: user.id,
        });
      } else {
        // assume Workshop
        await attendWorkshop({
          workshop_id: RegisterModalEvent._id,
          action: "add",
          user_id: user.id,
        });
      }
      // refresh the current view: if searching, re-run search, else reload all with current upcoming flag
      if (isSearching) {
        await performSearch(searchText, filters, upcomingOnly);
      } else {
        await loadAllEvents(upcomingOnly);
      }
      setMessage("Registration successful.");
    } catch (err) {
      console.error("confirmRegister error", err);
      setMessage("Registration failed.");
    } finally {
      setActionLoading(false);
      setShowRegisterModal(false);
      setRegisterModalEvent(null);
      loadAllEvents(upcomingOnly);
    }
  };

  const confirmUnregister = async (event) => {
    if (!user) {
      setMessage("You must be logged in to unregister.");
      return;
    }
    setActionLoading(true);
    setMessage("");
    try {
      if (event.event_type === "Trip") {
        await participateTrip({
          trip_id: event._id,
          action: "leave",
          user_id: user.id,
        });
      } else {
        await attendWorkshop({
          workshop_id: event._id,
          action: "leave",
          user_id: user.id,
        });
      }
      if (isSearching) {
        await performSearch({
          name: searchText,
          types: filters,
          upcoming: upcomingOnly,
        });
      } else {
        await loadAllEvents({ upcoming: upcomingOnly });
      }
      setMessage("Successfully unregistered.");
    } catch (err) {
      console.error("confirmUnregister error", err);
      setMessage("Unregister failed.");
    } finally {
      setActionLoading(false);
      loadAllEvents(upcomingOnly);
    }
  };

  // ---------------------------
  // Render
  // ---------------------------
  return (
    <div className="trips">
      <header className="trips-header">
        <h1>Events</h1>
        <nav>
          {!["Admin", "Events Office", "Vendor"].includes(user?.role) && (
            <button
              className="trips-btn"
              onClick={() => navigate("/my-registered-events")}
            >
              My Registered Events
            </button>
          )}
          <button className="trips-btn ghost" onClick={() => navigate(-1)}>
            Back
          </button>
          <button onClick={() => navigate("/")} className="trips-btn">
            Home
          </button>
          <button onClick={handleLogout} className="trips-btn danger">
            Logout
          </button>
        </nav>
      </header>

      <main>
        {/* Search & Filters */}
        <section className="create">
          <input
            className="search-input"
            placeholder="Search events by name or professor name..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />

          <div className="filters-row">
            {EVENT_TYPE_KEYS.map((t) => (
              <label
                key={t}
                className={`filter-pill ${filters.includes(t) ? "active" : ""}`}
              >
                <input
                  type="checkbox"
                  checked={filters.includes(t)}
                  onChange={() => handleToggleFilter(t)}
                />
                <span className="filter-label">{t}</span>
              </label>
            ))}
          </div>
          <div className="search-actions">
            <div className="filters-row">
              <label className={`filter-pill ${upcomingOnly ? "active" : ""}`}>
                <input
                  type="checkbox"
                  checked={upcomingOnly}
                  onChange={() =>
                    setUpcomingOnly((v) => {
                      const nv = !v;
                      // when not searching, effect will auto-fetch; when searching, it just changes state
                      setUpcomingOnly(nv);
                      return nv;
                    })
                  }
                />
                <span className="filter-label">Upcoming only</span>
              </label>
              <button
                className="trips-btn"
                onClick={() => setSortAscending((v) => !v)}
              >
                Sorting by Date: {sortAscending ? "Ascending" : "Descending"}
              </button>
            </div>

            <div className="buttons-row">
              <button className="trips-btn" onClick={handleConfirmSearch}>
                Confirm Search
              </button>
              {isSearching && (
                <button className="trips-btn ghost" onClick={handleStopSearch}>
                  Stop Searching
                </button>
              )}
            </div>
          </div>
        </section>

        {message && <div className="trips-alert">{message}</div>}

        {/* Events grid */}
        <section className="trips-list">
          {loading ? (
            <div className="trips-alert">Loading events…</div>
          ) : events.length === 0 ? (
            <div className="trips-empty">
              <h3>No events found.</h3>
            </div>
          ) : (
            sortedEvents.map((ev) => {
              const expanded = expandedId === ev._id;
              const full = eventIsFull(ev);
              const registered = userIsRegistered(ev);
              const showRegisterUI =
                ["Trip", "Workshop"].includes(ev.event_type) &&
                user &&
                !excludedFromRegister(user.role);

              return (
                <article
                  key={ev._id}
                  className={`trip-details ${expanded ? "expanded" : ""}`}
                >
                  <div
                    className="bzr-card-head"
                    onClick={() =>
                      setExpandedId((id) => (id === ev._id ? null : ev._id))
                    }
                  >
                    <div className="title-type">
                      <h3>{ev.name || ev.title}</h3>
                      <span className="bzr-badge">{ev.event_type}</span>
                    </div>
                    <div className="date-loc">
                      <div className="date">
                        {ev.startDate
                          ? new Date(ev.startDate).toLocaleDateString()
                          : ev.date || ""}
                      </div>
                      <div className="location">
                        {ev.location || ev.setup_location || ""}
                      </div>
                    </div>
                  </div>

                  {expanded && (
                    <div className="tile-body">
                      <div className="bzr-desc">
                        <EventDetails
                          event={ev}
                          user={user}
                          setShowFeedback={setShowFeedback}
                          setSelectedEvent={setSelectedEvent}
                        />
                      </div>

                      <div className="trip-actions">
                        {showRegisterUI && (
                          <>
                            {registered ? (
                              <button
                                className="trips-btn"
                                onClick={() => confirmUnregister(ev)}
                                disabled={actionLoading}
                              >
                                Unregister
                              </button>
                            ) : full ? (
                              <>
                                <button className="trips-btn disabled" disabled>
                                  Register
                                </button>
                                <span className="full-note">Event is full</span>
                              </>
                            ) : (
                              <button
                                className="trips-btn primary"
                                onClick={() => {
                                  setRegisterModalEvent(ev);
                                  setShowRegisterModal(true);
                                }}
                                disabled={actionLoading}
                              >
                                Register
                              </button>
                            )}
                            <button
                              className="trips-btn secondary"
                              onClick={() => handleAddToFav(ev)}
                              disabled={actionLoading}
                              style={{ marginLeft: "8px" }}
                            >
                              Add to Favorites
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </section>
      </main>

      {showFeedback && selectedEvent && (
        <FeedbackModal
          event={selectedEvent}
          onClose={() => {
            setShowFeedback(false);
            setSelectedEvent(null);
          }}
        />
      )}

      {/* Registration RegisterModal */}
      <RegisterModal
        show={showRegisterModal}
        title={
          RegisterModalEvent
            ? `Register for ${
                RegisterModalEvent.name || RegisterModalEvent.title
              }` + ` ${RegisterModalEvent.event_type}`
            : "Register"
        }
        onClose={() => {
          setShowRegisterModal(false);
          setRegisterModalEvent(null);
        }}
        onConfirm={confirmRegister}
        confirmText={actionLoading ? "Processing..." : "Confirm Registration"}
      >
        {RegisterModalEvent && (
          <div className="reg-confirm">
            <p>Please confirm your details:</p>
            <div className="reg-user">
              <div>
                <strong>Name:</strong> {user?.first_name || user?.name || "-"}
              </div>
              <div>
                <strong>Email:</strong> {user?.email || "-"}
              </div>
              <div>
                <strong>Role:</strong> {user?.role || "-"}
              </div>
            </div>
            <p className="reg-event">
              <strong>Event:</strong>{" "}
              {RegisterModalEvent.name || RegisterModalEvent.title} —{" "}
              {RegisterModalEvent.location || "-"}
            </p>
          </div>
        )}
      </RegisterModal>
    </div>
  );
}

// --------------------
// EventDetails component (varies by type)
// --------------------
function EventDetails({ event, user, setShowFeedback, setSelectedEvent }) {
  const t = (event.event_type || event.type || "").toLowerCase();
  if (t.includes("trip")) {
    return (
      <>
        <p>
          <strong>Location:</strong> {event.location}
        </p>
        <p>
          <strong>Price:</strong> {event.price ?? "-"}
        </p>
        <p>
          <strong>Start:</strong>{" "}
          {event.startTime ? new Date(event.startTime).toLocaleString() : "-"}
        </p>
        <p>
          <strong>End:</strong>{" "}
          {event.endTime ? new Date(event.endTime).toLocaleString() : "-"}
        </p>
        <p>
          <strong>Short Description:</strong>{" "}
          {event.shortDesc || event.Description || event.description}
        </p>
        <p>
          <strong>Capacity:</strong> {event.participants?.length ?? 0} /{" "}
          {event.capacity ?? "-"}
        </p>
        <p>
          <strong>Registration Deadline:</strong>{" "}
          {event.registrationDeadline
            ? new Date(event.registrationDeadline).toLocaleDateString()
            : event.regestirationDeadline
            ? new Date(event.regestirationDeadline).toLocaleDateString()
            : "-"}
        </p>
        <button
          className="trips-btn primary"
          onClick={() => {
            setShowFeedback(true);
            setSelectedEvent(event);
          }}
        >
          View Feedback
        </button>
        {user.role === "Events Office" &&
          new Date() > new Date(event.endTime) && (
            <button
              className="trips-btn"
              onClick={() => archiveEvent({ id: event._id, type: "trip" })}
            >
              Archive
            </button>
          )}
      </>
    );
  } else if (t.includes("workshop")) {
    return (
      <>
        <p>
          <strong>Location:</strong> {event.location}
        </p>
        <p>
          <strong>Dates:</strong>{" "}
          {event.startDate
            ? new Date(event.startDate).toLocaleDateString()
            : "-"}{" "}
          → {event.endDate ? new Date(event.endDate).toLocaleDateString() : "-"}
        </p>
        <p>
          <strong>Faculty:</strong> {event.faculty || "-"}
        </p>
        <p>
          <strong>Description:</strong>{" "}
          {event.Description || event.shortDescription || "-"}
        </p>
        <p>
          <strong>Agenda:</strong> {event.agenda || "-"}
        </p>
        <p>
          <strong>Professors:</strong>{" "}
          {(event.professors || [])
            .map((p) =>
              p.first_name ? `${p.first_name} ${p.last_name || ""}` : p.name
            )
            .join(", ") || "-"}
        </p>
        <p>
          <strong>Capacity:</strong> {event.attendees?.length ?? 0} /{" "}
          {event.capacity ?? "-"}
        </p>
        <button
          className="trips-btn primary"
          onClick={() => {
            setShowFeedback(true);
            setSelectedEvent(event);
          }}
        >
          View Feedback
        </button>
        {user.role === "Events Office" &&
          new Date() > new Date(event.endDate) && (
            <button
              className="trips-btn"
              onClick={() => archiveEvent({ id: event._id, type: "workshop" })}
            >
              Archive
            </button>
          )}
      </>
    );
  } else if (t.includes("bazaar")) {
    return (
      <>
        <p>
          <strong>Dates:</strong>{" "}
          {event.start_date
            ? new Date(event.start_date).toLocaleDateString()
            : "-"}{" "}
          →{" "}
          {event.end_date ? new Date(event.end_date).toLocaleDateString() : "-"}
        </p>
        <p>
          <strong>Location:</strong> {event.location}
        </p>
        <p>
          <strong>Description:</strong> {event.description || "-"}
        </p>
        <p>
          <strong>Vendors:</strong>{" "}
          {(event.attendees || []).map((p) => p.company_name + ", ")}
        </p>
        <button
          className="trips-btn primary"
          onClick={() => {
            setShowFeedback(true);
            setSelectedEvent(event);
          }}
        >
          View Feedback
        </button>
        {user.role === "Events Office" &&
          new Date() > new Date(event.end_date) && (
            <button
              className="trips-btn"
              onClick={() => archiveEvent({ id: event._id, type: "bazaar" })}
            >
              Archive
            </button>
          )}
      </>
    );
  } else if (t.includes("conference")) {
    return (
      <>
        <p>
          <strong>Dates:</strong>{" "}
          {event.startDate
            ? new Date(event.startDate).toLocaleDateString()
            : "-"}{" "}
          → {event.endDate ? new Date(event.endDate).toLocaleDateString() : "-"}
        </p>
        <p>
          <strong>Time:</strong> {event.startTime} → {event.endTime}
        </p>
        <p>
          <strong>Short Description:</strong> {event.shortDescription || "-"}
        </p>
        <p>
          <strong>Full Agenda:</strong> {event.fullAgenda || "-"}
        </p>
        <p>
          <strong>Website:</strong>{" "}
          {event.websiteLink ? (
            <a
              href={event.websiteLink}
              target="_blank"
              rel="noreferrer"
              className="link"
            >
              {event.websiteLink}
            </a>
          ) : (
            "-"
          )}
        </p>
        <button
          className="trips-btn primary"
          onClick={() => {
            setShowFeedback(true);
            setSelectedEvent(event);
          }}
        >
          View Feedback
        </button>
        {user.role === "Events Office" &&
          new Date() > new Date(event.endDate) && (
            <button
              className="trips-btn"
              onClick={() =>
                archiveEvent({ id: event._id, type: "conference" })
              }
            >
              Archive
            </button>
          )}
      </>
    );
  } else if (t.includes("gym")) {
    return (
      <>
        <p>
          <strong>Location:</strong> {event.location}
        </p>
        <p>
          <strong>Date/Time:</strong>{" "}
          {event.dateTime ? new Date(event.dateTime).toLocaleString() : "-"}
        </p>
        <p>
          <strong>Duration:</strong>{" "}
          {event.Duration ? `${event.Duration} mins` : "-"}
        </p>
        <p>
          <strong>Type:</strong> {event.type || "-"}
        </p>
        <p>
          <strong>Max Participants:</strong> {event.maxParticipants ?? "-"}
        </p>
        <button
          className="trips-btn primary"
          onClick={() => {
            setShowFeedback(true);
            setSelectedEvent(event);
          }}
        >
          View Feedback
        </button>
        {user.role === "Events Office" &&
          new Date() > new Date(event.dateTime) && (
            <button
              className="trips-btn"
              onClick={() =>
                archiveEvent({ id: event._id, type: "gym session" })
              }
            >
              Archive
            </button>
          )}
      </>
    );
  } else if (t.includes("platform") || t.includes("booth")) {
    return (
      <>
        <p>
          <strong>Vendor Name:</strong> {event.company_name}
        </p>
        <p>
          <strong>Booth size:</strong> {event.booth_size}
        </p>
        <p>
          <strong>Start:</strong>{" "}
          {event.start_date
            ? new Date(event.start_date).toLocaleDateString()
            : "-"}
        </p>
        <p>
          <strong>End:</strong>{" "}
          {event.end_date ? new Date(event.end_date).toLocaleDateString() : "-"}
        </p>
        <p>
          <strong>Status:</strong> {event.status}
        </p>
        <button
          className="trips-btn primary"
          onClick={() => {
            setShowFeedback(true);
            setSelectedEvent(event);
          }}
        >
          View Feedback
        </button>
        {user.role === "Events Office" &&
          new Date() > new Date(event.end_date) && (
            <button
              className="trips-btn"
              onClick={() =>
                archiveEvent({ id: event._id, type: "platform booth" })
              }
            >
              Archive
            </button>
          )}
      </>
    );
  }

  return <p>No additional details available.</p>;
}
