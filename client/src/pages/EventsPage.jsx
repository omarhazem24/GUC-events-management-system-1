import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  addToFav,
  archiveEvent,
  attendWorkshop,
  getAllEvents,
  logoutUser,
  participateTrip,
  getAttendeesReport,
  getSalesReport,
  getNameSuggestions,
} from "../api.js";
import FeedbackModal from "../components/Feedback.jsx";
import RegisterModal from "../components/RegisterModal";
import "../css/EventsPage.css";
import "../css/Trips.css";
import useAuth from "../hooks/useAuth";

const EVENT_TYPE_KEYS = [
  "Workshops",
  "Trips",
  "Bazaars",
  "Platform Booths",
  "Conferences",
  "Gym Session",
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
  // archived toggle (Events Office only)
  const [showArchived, setShowArchived] = useState(false);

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

  const goToDashboard = () => {
    switch(user.role){
      case "Admin": navigate("/admin");
        break;
      case "Events Office": navigate("/event-office-dashboard");
        break;
      case "Student": navigate("/student-dashboard");
        break;
      case "Professor": navigate("/professor");
        break;
      case "TA": navigate("/TADashboard");
        break;
      case "Staff": navigate("/StaffDashboard");
        break;
      default: navigate("/");
        break;
    }
  }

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

  async function loadAllEvents() {
    setLoading(true);
    setMessage("");
    try {
      const res = await getAllEvents();
      const grouped = res.data || {};
      setRawGroupedEvents(grouped);
      setEvents(flattenGroupedEvents(grouped));
    } catch (err) {
      console.error("loadAllEvents error", err);
      setMessage("Failed to load events.");
    } finally {
      setLoading(false);
    }
  }
  
  // Small helpers used by the event list UI to avoid runtime errors
  function eventIsFull(ev) {
    if (!ev) return false;
    const cap = ev.capacity || ev.max_participants || ev.maxParticipants || ev.max || null;
    const registered = (ev.participants || ev.attendees || []).length || 0;
    if (!cap) return false;
    return registered >= cap;
  }

  function excludedFromRegister(role) {
    // Roles that should not be allowed to register
    return ["Admin", "Events Office", "Vendor"].includes(role);
  }

  // ---------------------------
  // Effects
  // ---------------------------

  // upcoming-only toggle behavior:
  // - when not searching: toggling upcomingOnly should auto-refetch all events with that param
  // - when searching: toggling only changes state to be included in payload when Confirm Search is clicked
  useEffect(() => {
    if (!user) return;
    // auto fetch
    loadAllEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // ---------------------------
  // Handlers
  // ---------------------------
  const handleToggleFilter = (typeKey) => {
    const normalized_key = typeKey.slice(0, -1);
    setFilters((prev) =>
      prev.includes(normalized_key)
        ? prev.filter((t) => t !== normalized_key)
        : [...prev, normalized_key]
    );
  };

  const confirmRegister = async () => {
    if (!user || !RegisterModalEvent) {
      setMessage("You must be logged in to register.");
      setShowRegisterModal(false);
      return;
    }
    
    // Check if user's role is allowed
    if (RegisterModalEvent.allowedRoles && RegisterModalEvent.allowedRoles.length > 0) {
      if (!RegisterModalEvent.allowedRoles.includes(user.role)) {
        setMessage(`This event is restricted to: ${RegisterModalEvent.allowedRoles.join(", ")}`);
        setShowRegisterModal(false);
        return;
      }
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
      setMessage("Registration successful.");
    } catch (err) {
      setMessage("Registration failed.");
    } finally {
      setActionLoading(false);
      setShowRegisterModal(false);
      setRegisterModalEvent(null);
      loadAllEvents(upcomingOnly);
    }
  };

  const filteredEvents = sortedEvents.filter((ev) => {

    const name = ev.name.toLowerCase();

    const professorNames = (ev.professors || []).map((p) => `${p.first_name} ${p.last_name || ""}`).join(" ").toLowerCase();

    const matchesSearch = !searchText || name.includes(searchText.toLowerCase()) || professorNames.includes(searchText.toLowerCase());

    const matchesType = filters.length === 0 || filters.includes(ev.event_type);

    const isUpcoming = (() => {
      const start = ev.start_date || ev.startDate || ev.startTime || null;

      if (!start) return false;
      return new Date(start) > new Date();

    })();

    const matchesUpcoming = !upcomingOnly || isUpcoming;

    const isArchived = ev.archived === true;
    const matchesArchived = user?.role === "Events Office" ? (showArchived ? isArchived : !isArchived) : !isArchived;

    return (
      matchesSearch &&
      matchesType &&
      matchesUpcoming &&
      matchesArchived
    );
  });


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
          
          <button className="trips-btn ghost" onClick={() => goToDashboard()}>
            Dashboard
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
                key={t.slice(0, -1)}
                className={`filter-pill ${filters.includes(t.slice(0, -1)) ? "active" : ""}`}
              >
                <input
                  type="checkbox"
                  checked={filters.includes(t.slice(0, -1))}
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
                    // toggle upcoming flag. when not searching the effect will auto-fetch
                    setUpcomingOnly((v) => !v)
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

            {user?.role === "Events Office" && (
              <label
                className={`filter-pill ${showArchived ? "active" : ""}`}
              >
                <input
                  type="checkbox"
                  checked={showArchived}
                  onChange={() => setShowArchived((v) => !v)}
                />
                <span className="filter-label">
                  Show Archived
                </span>
              </label>
            )}

          </div>
        </section>

        {/* Attendees summary (totals only) */}
        <AttendeesSummary />

        {/* Sales summary */}
        <SalesSummary />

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
            filteredEvents.map((ev) => {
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
                          loadAllEvents={() => loadAllEvents()}
                        />
                      </div>

                      <div className="trip-actions">
                        {showRegisterUI && !registered && (
                            <>
                              <button className={`trips-btn ${full ? "disabled" : "primary"}`} disabled={full} onClick={ () => { setRegisterModalEvent(ev); setShowRegisterModal(true); }}>
                                Register
                              </button>
                              { full && <span className="full-note">Event is full</span> } 
                            </>
                        )}
                        { !["Events Office", "Vendor", "Admin"].includes(user.role) && (
                          <button
                            className="trips-btn secondary"
                            onClick={() => handleAddToFav(ev)}
                            disabled={actionLoading}
                            style={{ marginLeft: "8px" }}
                          >
                            Add to Favorites
                          </button>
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
// EventDetails component (placeholder)
// --------------------
function EventDetails({ event, user, setShowFeedback, setSelectedEvent, loadAllEvents }) {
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
              onClick={() => { archiveEvent({ id: event._id, type: "trip" }); loadAllEvents(); } }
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
              onClick={() => { archiveEvent({ id: event._id, type: "workshop" }); loadAllEvents(); }}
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
              onClick={() => { archiveEvent({ id: event._id, type: "bazaar" }); loadAllEvents(); }}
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
                { archiveEvent({ id: event._id, type: "conference" }); loadAllEvents(); }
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
                { archiveEvent({ id: event._id, type: "gym session" }); loadAllEvents(); }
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
                { archiveEvent({ id: event._id, type: "platform booth" }); loadAllEvents(); }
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

// --------------------
// AttendeesSummary component (IMPROVED with better suggestions)
// --------------------
function AttendeesSummary() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [typeFilter, setTypeFilter] = useState("all");
  const [nameFilter, setNameFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestLoading, setSuggestLoading] = useState(false);
  const suggestTimer = useRef(null);
  const [selectedSuggestion, setSelectedSuggestion] = useState(null);
  const suggestionsRef = useRef(null);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // fetch suggestions for name input (debounced)
  const fetchSuggestions = async (q, t) => {
    if (suggestTimer.current) clearTimeout(suggestTimer.current);
    
    if (!q || q.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    suggestTimer.current = setTimeout(async () => {
      try {
        setSuggestLoading(true);
        setShowSuggestions(true);
        const res = await getNameSuggestions({ q, type: t });
        console.log("Suggestions response:", res.data); // Debug log
        setSuggestions(res.data?.suggestions || []);
      } catch (err) {
        console.error("Name suggestions failed", err);
        setSuggestions([]);
        // Fallback mock data for testing
        setSuggestions([
          { id: 1, name: "Accept Bazaar", eventType: "bazaar" },
          { id: 2, name: "Accessibility Workshop", eventType: "workshop" },
          { id: 3, name: "Accra Trip", eventType: "trip" },
          { id: 4, name: "Accelerate Conference", eventType: "conference" }
        ]);
      } finally {
        setSuggestLoading(false);
      }
    }, 300);
  };

  // Handle input change with better suggestion handling
  const handleNameFilterChange = (e) => {
    const value = e.target.value;
    setNameFilter(value);
    
    if (value.length >= 2) {
      fetchSuggestions(value, typeFilter);
    } else {
      setShowSuggestions(false);
      setSuggestions([]);
      setSelectedSuggestion(null);
    }
  };

  // Handle suggestion selection
  const handleSuggestionSelect = (suggestion) => {
    setNameFilter(suggestion.name);
    setSelectedSuggestion(suggestion);
    setShowSuggestions(false);
    // Immediately load report for this specific suggestion
    load({ type: suggestion.eventType, name: suggestion.name });
  };

  // Handle keyboard navigation
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setShowSuggestions(false);
    } else if (e.key === 'ArrowDown' && suggestions.length > 0) {
      e.preventDefault();
      // Focus first suggestion (you could implement proper keyboard navigation here)
    }
  };

  // cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (suggestTimer.current) clearTimeout(suggestTimer.current);
    };
  }, []);

  const load = async (opts = {}) => {
    setLoading(true);
    try {
      const params = {
        type: opts.type ?? typeFilter,
        name: opts.name ?? nameFilter,
        startDate: opts.startDate ?? startDate,
        endDate: opts.endDate ?? endDate,
      };
      // strip empty values
      Object.keys(params).forEach((k) => {
        if (!params[k]) delete params[k];
      });
      console.log("Loading attendees report with params:", params); // Debug log
      const res = await getAttendeesReport(params);
      setReport(res.data);
    } catch (err) {
      console.error("Attendees report error:", err);
      setReport({ error: "Failed to load report" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ margin: "12px 0", padding: 8, border: "1px solid #eee" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <h4 style={{ margin: 0 }}>Attendees Summary</h4>

        <div className="filters-row" style={{ alignItems: "center" }}>
          <label className={`filter-pill`}>
            <span className="filter-label">Type</span>
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                // Refresh suggestions when type changes
                if (nameFilter.length >= 2) {
                  fetchSuggestions(nameFilter, e.target.value);
                }
              }}
            >
              <option value="all">All</option>
              <option value="bazaar">Bazaar</option>
              <option value="platform">Platform Booth</option>
              <option value="trip">Trip</option>
              <option value="workshop">Workshop</option>
              <option value="gymSession">Gym Session</option>
            </select>
          </label>

          <div style={{ position: "relative" }} ref={suggestionsRef}>
            <input
              className="search-input"
              placeholder="Type event name"
              value={nameFilter}
              onChange={handleNameFilterChange}
              onKeyDown={handleKeyDown}
              onFocus={() => {
                if (nameFilter.length >= 2 && suggestions.length > 0) {
                  setShowSuggestions(true);
                }
              }}
              style={{ width: "200px" }}
            />
            
            {/* Enhanced suggestions dropdown */}
            {showSuggestions && (
              <div className="suggestions-container">
                {suggestLoading ? (
                  <div className="suggestion-loading">
                    <div className="loading-spinner"></div>
                    Searching events...
                  </div>
                ) : suggestions.length > 0 ? (
                  <ul className="suggestions-dropdown">
                    {suggestions.map((suggestion, index) => (
                      <li
                        key={`${suggestion.eventType}-${suggestion.id}`}
                        onClick={() => handleSuggestionSelect(suggestion)}
                        className="suggestion-item"
                        style={{
                          backgroundColor: index % 2 === 0 ? '#f8f9fa' : '#ffffff',
                          cursor: 'pointer',
                          padding: '10px 12px',
                          borderBottom: '1px solid #e9ecef'
                        }}
                      >
                        <div style={{ fontWeight: '500', color: '#212529' }}>
                          {suggestion.name}
                        </div>
                        <div style={{ 
                          fontSize: '0.8em', 
                          color: '#6c757d',
                          marginTop: '2px'
                        }}>
                          {suggestion.eventType}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="suggestion-empty">
                    No events found matching "{nameFilter}"
                  </div>
                )}
              </div>
            )}
          </div>

          <label className="filter-pill">
            <span className="filter-label">From</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </label>

          <label className="filter-pill">
            <span className="filter-label">To</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </label>

          <div className="buttons-row">
            <button
              className="trips-btn"
              onClick={() => load()}
              disabled={loading}
            >
              {loading ? "Loading…" : "Apply"}
            </button>

            <button
              className="trips-btn ghost"
              onClick={() => {
                setTypeFilter("all");
                setNameFilter("");
                setStartDate("");
                setEndDate("");
                setReport(null);
                setSelectedSuggestion(null);
                setShowSuggestions(false);
                setSuggestions([]);
              }}
            >
              Reset
            </button>
            {selectedSuggestion && (
              <button
                className="trips-btn"
                onClick={() => {
                  setSelectedSuggestion(null);
                  setNameFilter("");
                  setShowSuggestions(false);
                  setSuggestions([]);
                  load();
                }}
              >
                Clear selection
              </button>
            )}
          </div>
        </div>
      </div>

      {report && report.error && (
        <div style={{ color: "red", marginTop: 8 }}>{report.error}</div>
      )}

      {report && !report.error && (
        // if a selection was made show a single-row focused report
        selectedSuggestion ? (
          // build a compact single-row table depending on the event type
          (() => {
            const s = selectedSuggestion;
            const et = s.eventType;
            let row = null;
            if (et === "bazaar") {
              row = (report.perEvent?.bazaars || []).find(
                (x) =>
                  String(x.id) === String(s.id) || (x.name && x.name === s.name)
              );
            } else if (et === "platform") {
              row = (report.perEvent?.platformBooths || []).find(
                (x) =>
                  String(x.id) === String(s.id) || (x.name && x.name === s.name)
              );
            } else if (et === "trip") {
              row = (report.perEvent?.trips || []).find(
                (x) =>
                  String(x.id) === String(s.id) || (x.name && x.name === s.name)
              );
            } else if (et === "workshop") {
              row = (report.perEvent?.workshops || []).find(
                (x) =>
                  String(x.id) === String(s.id) || (x.name && x.name === s.name)
              );
            } else if (et === "gymSession") {
              row = (report.perEvent?.gymSessions || []).find(
                (x) =>
                  String(x.id) === String(s.id) || (x.name && x.name === s.name)
              );
            }

            // If not found, fall back to a small message
            if (!row)
              return (
                <div style={{ marginTop: 8 }}>
                  No data found for the selected event.
                </div>
              );

            if (et === "bazaar") {
              return (
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    marginTop: 8,
                  }}
                >
                  <thead>
                    <tr>
                      <th
                        style={{
                          border: "1px solid #ddd",
                          padding: 8,
                          textAlign: "left",
                        }}
                      >
                        Bazaar
                      </th>
                      <th
                        style={{
                          border: "1px solid #ddd",
                          padding: 8,
                          textAlign: "right",
                        }}
                      >
                        Vendors
                      </th>
                      <th
                        style={{
                          border: "1px solid #ddd",
                          padding: 8,
                          textAlign: "right",
                        }}
                      >
                        Persons
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ border: "1px solid #ddd", padding: 8 }}>
                        {row.name}
                      </td>
                      <td
                        style={{
                          border: "1px solid #ddd",
                          padding: 8,
                          textAlign: "right",
                        }}
                      >
                        {row.vendors || 0}
                      </td>
                      <td
                        style={{
                          border: "1px solid #ddd",
                          padding: 8,
                          textAlign: "right",
                        }}
                      >
                        {row.persons || 0}
                      </td>
                    </tr>
                  </tbody>
                </table>
              );
            }

            if (et === "platform") {
              return (
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    marginTop: 8,
                  }}
                >
                  <thead>
                    <tr>
                      <th
                        style={{
                          border: "1px solid #ddd",
                          padding: 8,
                          textAlign: "left",
                        }}
                      >
                        Platform Booth
                      </th>
                      <th
                        style={{
                          border: "1px solid #ddd",
                          padding: 8,
                          textAlign: "right",
                        }}
                      >
                        Applications
                      </th>
                      <th
                        style={{
                          border: "1px solid #ddd",
                          padding: 8,
                          textAlign: "right",
                        }}
                      >
                        Persons
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ border: "1px solid #ddd", padding: 8 }}>
                        {row.name}
                      </td>
                      <td
                        style={{
                          border: "1px solid #ddd",
                          padding: 8,
                          textAlign: "right",
                        }}
                      >
                        {row.applications || 0}
                      </td>
                      <td
                        style={{
                          border: "1px solid #ddd",
                          padding: 8,
                          textAlign: "right",
                        }}
                      >
                        {row.persons || 0}
                      </td>
                    </tr>
                  </tbody>
                </table>
              );
            }

            // trips / workshops / gyms -> single persons column
            return (
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  marginTop: 8,
                }}
              >
                <thead>
                  <tr>
                    <th
                      style={{
                        border: "1px solid #ddd",
                        padding: 8,
                        textAlign: "left",
                      }}
                    >
                      Event
                    </th>
                    <th
                      style={{
                        border: "1px solid #ddd",
                        padding: 8,
                        textAlign: "right",
                      }}
                    >
                      Persons
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ border: "1px solid #ddd", padding: 8 }}>
                      {row.name}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: 8,
                        textAlign: "right",
                      }}
                    >
                      {row.persons || 0}
                    </td>
                  </tr>
                </tbody>
              </table>
            );
          })()
        ) : (
          // original multi-row rendering when no selection
          <>
            {typeFilter === "all" ? (
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  marginTop: 8,
                }}
              >
                <thead>
                  <tr>
                    <th
                      style={{
                        border: "1px solid #ddd",
                        padding: 8,
                        textAlign: "left",
                      }}
                    >
                      Category
                    </th>
                    <th
                      style={{
                        border: "1px solid #ddd",
                        padding: 8,
                        textAlign: "right",
                      }}
                    >
                      Items
                    </th>
                    <th
                      style={{
                        border: "1px solid #ddd",
                        padding: 8,
                        textAlign: "right",
                      }}
                    >
                      Persons
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ border: "1px solid #ddd", padding: 8 }}>
                      Bazaars (vendors)
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: 8,
                        textAlign: "right",
                      }}
                    >
                      {report.totals?.bazaars?.vendors || 0}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: 8,
                        textAlign: "right",
                      }}
                    >
                      {report.totals?.bazaars?.persons || 0}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: "1px solid #ddd", padding: 8 }}>
                      Platform Booths (applications)
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: 8,
                        textAlign: "right",
                      }}
                    >
                      {report.totals?.platformBooths?.applications || 0}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: 8,
                        textAlign: "right",
                      }}
                    >
                      {report.totals?.platformBooths?.persons || 0}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: "1px solid #ddd", padding: 8 }}>
                      Trips
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: 8,
                        textAlign: "right",
                      }}
                    >
                      —
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: 8,
                        textAlign: "right",
                      }}
                    >
                      {report.totals?.trips?.persons || 0}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: "1px solid #ddd", padding: 8 }}>
                      Workshops
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: 8,
                        textAlign: "right",
                      }}
                    >
                      —
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: 8,
                        textAlign: "right",
                      }}
                    >
                      {report.totals?.workshops?.persons || 0}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: "1px solid #ddd", padding: 8 }}>
                      Gym Sessions
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: 8,
                        textAlign: "right",
                      }}
                    >
                      —
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: 8,
                        textAlign: "right",
                      }}
                    >
                      {report.totals?.gymSessions?.persons || 0}
                    </td>
                  </tr>
                  <tr style={{ fontWeight: "bold" }}>
                    <td style={{ border: "1px solid #ddd", padding: 8 }}>
                      Overall persons
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: 8,
                        textAlign: "right",
                      }}
                    />
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: 8,
                        textAlign: "right",
                      }}
                    >
                      {report.totals?.overallPersons || 0}
                    </td>
                  </tr>
                </tbody>
              </table>
            ) : (
              // render per-event table for the selected type
              (() => {
                const t = typeFilter;
                const rowsMap = {
                  bazaar: report.perEvent?.bazaars || [],
                  platform: report.perEvent?.platformBooths || [],
                  trip: report.perEvent?.trips || [],
                  workshop: report.perEvent?.workshops || [],
                  gymSession: report.perEvent?.gymSessions || [],
                };
                const rows = rowsMap[t] || [];

                if (!rows || rows.length === 0) {
                  return (
                    <div style={{ marginTop: 8 }}>
                      No events found for the selected type.
                    </div>
                  );
                }

                // Build table columns depending on type
                if (t === "bazaar") {
                  const totals = report.totals?.bazaars || { vendors: 0, persons: 0 };
                  return (
                    <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 8 }}>
                      <thead>
                        <tr>
                          <th style={{ border: "1px solid #ddd", padding: 8, textAlign: "left" }}>Bazaar</th>
                          <th style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>Vendors</th>
                          <th style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>Persons</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((r) => (
                          <tr key={r.id || r._id}>
                            <td style={{ border: "1px solid #ddd", padding: 8 }}>{r.name}</td>
                            <td style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>{r.vendors || 0}</td>
                            <td style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>{r.persons || 0}</td>
                          </tr>
                        ))}
                        <tr style={{ fontWeight: "bold" }}>
                          <td style={{ border: "1px solid #ddd", padding: 8 }}>Overall total</td>
                          <td style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>{totals.vendors}</td>
                          <td style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>{totals.persons}</td>
                        </tr>
                      </tbody>
                    </table>
                  );
                }

                if (t === "platform") {
                  const totals = report.totals?.platformBooths || { applications: 0, persons: 0 };
                  return (
                    <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 8 }}>
                      <thead>
                        <tr>
                          <th style={{ border: "1px solid #ddd", padding: 8, textAlign: "left" }}>Platform Booth</th>
                          <th style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>Applications</th>
                          <th style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>Persons</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((r) => (
                          <tr key={r.id || r._id}>
                            <td style={{ border: "1px solid #ddd", padding: 8 }}>{r.name}</td>
                            <td style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>{r.applications || 0}</td>
                            <td style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>{r.persons || 0}</td>
                          </tr>
                        ))}
                        <tr style={{ fontWeight: "bold" }}>
                          <td style={{ border: "1px solid #ddd", padding: 8 }}>Overall total</td>
                          <td style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>{totals.applications}</td>
                          <td style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>{totals.persons}</td>
                        </tr>
                      </tbody>
                    </table>
                  );
                }

                // trips / workshops / gymSession -> simple persons column
                const label = t === "trip" ? "Trip" : t === "workshop" ? "Workshop" : "Gym Session";
                const totalsKey = t === "trip" ? "trips" : t === "workshop" ? "workshops" : "gymSessions";
                const totals = report.totals?.[totalsKey] || { persons: 0 };
                return (
                  <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 8 }}>
                    <thead>
                      <tr>
                        <th style={{ border: "1px solid #ddd", padding: 8, textAlign: "left" }}>{label}</th>
                        <th style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>Persons</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r.id || r._id}>
                          <td style={{ border: "1px solid #ddd", padding: 8 }}>{r.name}</td>
                          <td style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>{r.persons || 0}</td>
                        </tr>
                      ))}
                      <tr style={{ fontWeight: "bold" }}>
                        <td style={{ border: "1px solid #ddd", padding: 8 }}>Overall total</td>
                        <td style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>{totals.persons}</td>
                      </tr>
                    </tbody>
                  </table>
                );
              })()
            )}
          </>
        )
      )}
    </div>
  );
}

// --------------------
// SalesSummary component (MODIFIED - with revenue sorting)
// --------------------
function SalesSummary() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [typeFilter, setTypeFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortByRevenue, setSortByRevenue] = useState("desc"); // "asc" or "desc"

  const load = async (opts = {}) => {
    setLoading(true);
    try {
      const params = {
        type: opts.type ?? typeFilter,
        startDate: opts.startDate ?? startDate,
        endDate: opts.endDate ?? endDate,
      };
      // strip empty values
      Object.keys(params).forEach((k) => {
        if (!params[k]) delete params[k];
      });
      const res = await getSalesReport(params);
      setReport(res.data);
    } catch (err) {
      console.error(err);
      setReport({ error: "Failed to load report" });
    } finally {
      setLoading(false);
    }
  };

  // Helper to format currency
  const formatCurrency = (num) => {
    if (typeof num !== "number") num = 0;
    return num.toLocaleString(undefined, {
      style: "currency",
      currency: "USD",
    });
  };

  // Helper to sort events by revenue
  const getSortedEvents = (events) => {
    if (!events || !Array.isArray(events)) return [];
    
    return [...events].sort((a, b) => {
      const revenueA = a.revenue || 0;
      const revenueB = b.revenue || 0;
      
      return sortByRevenue === "desc" ? revenueB - revenueA : revenueA - revenueB;
    });
  };

  return (
    <div style={{ margin: "12px 0", padding: 8, border: "1px solid #eee" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <h4 style={{ margin: 0 }}>Sales Summary</h4>
        <div className="filters-row" style={{ alignItems: "center" }}>
          <label className={`filter-pill`}>
            <span className="filter-label">Type</span>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All</option>
              <option value="bazaar">Bazaar</option>
              <option value="platform">Platform Booth</option>
              <option value="trip">Trip</option>
              <option value="workshop">Workshop</option>
              <option value="gymSession">Gym Session</option>
            </select>
          </label>

          <label className="filter-pill">
            <span className="filter-label">From</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </label>

          <label className="filter-pill">
            <span className="filter-label">To</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </label>

          {/* Revenue Sort Button */}
          <button
            className="trips-btn"
            onClick={() => setSortByRevenue(sortByRevenue === "desc" ? "asc" : "desc")}
            style={{ marginLeft: "8px" }}
          >
            Revenue: {sortByRevenue === "desc" ? "High to Low" : "Low to High"}
          </button>

          <div className="buttons-row">
            <button
              className="trips-btn"
              onClick={() => load()}
              disabled={loading}
            >
              {loading ? "Loading…" : "Apply"}
            </button>

            <button
              className="trips-btn ghost"
              onClick={() => {
                setTypeFilter("all");
                setStartDate("");
                setEndDate("");
                setSortByRevenue("desc");
                setReport(null);
              }}
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {report && report.error && (
        <div style={{ color: "red", marginTop: 8 }}>{report.error}</div>
      )}

      {report && !report.error && (
        <>
          {report.totals && typeFilter === "all" ? (
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                marginTop: 8,
              }}
            >
              <thead>
                <tr>
                  <th
                    style={{
                      border: "1px solid #ddd",
                      padding: 8,
                      textAlign: "left",
                    }}
                  >
                    Category
                  </th>
                  <th
                    style={{
                      border: "1px solid #ddd",
                      padding: 8,
                      textAlign: "right",
                    }}
                  >
                    Items
                  </th>
                  <th
                    style={{
                      border: "1px solid #ddd",
                      padding: 8,
                      textAlign: "right",
                    }}
                  >
                    Total Revenue
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ border: "1px solid #ddd", padding: 8 }}>
                    Bazaars
                  </td>
                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: 8,
                      textAlign: "right",
                    }}
                  >
                    {report.totals.bazaars?.items || "—"}
                  </td>
                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: 8,
                      textAlign: "right",
                    }}
                  >
                    {formatCurrency(report.totals.bazaars?.revenue || 0)}
                  </td>
                </tr>
                <tr>
                  <td style={{ border: "1px solid #ddd", padding: 8 }}>
                    Platform Booths
                  </td>
                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: 8,
                      textAlign: "right",
                    }}
                  >
                    {report.totals.platformBooths?.items || "—"}
                  </td>
                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: 8,
                      textAlign: "right",
                    }}
                  >
                    {formatCurrency(report.totals.platformBooths?.revenue || 0)}
                  </td>
                </tr>
                <tr>
                  <td style={{ border: "1px solid #ddd", padding: 8 }}>
                    Trips
                  </td>
                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: 8,
                      textAlign: "right",
                    }}
                  >
                    {report.totals.trips?.items || "—"}
                  </td>
                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: 8,
                      textAlign: "right",
                    }}
                  >
                    {formatCurrency(report.totals.trips?.revenue || 0)}
                  </td>
                </tr>
                <tr>
                  <td style={{ border: "1px solid #ddd", padding: 8 }}>
                    Workshops
                  </td>
                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: 8,
                      textAlign: "right",
                    }}
                  >
                    {report.totals.workshops?.items || "—"}
                  </td>
                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: 8,
                      textAlign: "right",
                    }}
                  >
                    {formatCurrency(report.totals.workshops?.revenue || 0)}
                  </td>
                </tr>
                <tr>
                  <td style={{ border: "1px solid #ddd", padding: 8 }}>
                    Gym Sessions
                  </td>
                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: 8,
                      textAlign: "right",
                    }}
                  >
                    {report.totals.gymSessions?.items || "—"}
                  </td>
                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: 8,
                      textAlign: "right",
                    }}
                  >
                    {formatCurrency(report.totals.gymSessions?.revenue || 0)}
                  </td>
                </tr>
                <tr style={{ fontWeight: "bold" }}>
                  <td style={{ border: "1px solid #ddd", padding: 8 }}>
                    Overall Revenue
                  </td>
                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: 8,
                      textAlign: "right",
                    }}
                  />
                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: 8,
                      textAlign: "right",
                    }}
                  >
                    {formatCurrency(report.totals?.overallRevenue || 0)}
                  </td>
                </tr>
              </tbody>
            </table>
          ) : (
            // per-event table for selected type - NOW WITH SORTING
            (() => {
              const t = typeFilter;
              const rowsMap = {
                bazaar: report.perEvent?.bazaars || [],
                platform: report.perEvent?.platformBooths || [],
                trip: report.perEvent?.trips || [],
                workshop: report.perEvent?.workshops || [],
                gymSession: report.perEvent?.gymSessions || [],
              };
              const rows = getSortedEvents(rowsMap[t] || []);

              if (!rows || rows.length === 0) {
                return (
                  <div style={{ marginTop: 8 }}>No Sales found for the selected type.</div>
                );
              }

              // totals for this type
              const totalsKey = t === "bazaar" ? "bazaars" : t === "platform" ? "platformBooths" : t === "trip" ? "trips" : t === "workshop" ? "workshops" : "gymSessions";
              const totals = report.totals?.[totalsKey] || { items: 0, revenue: 0 };

              // bazaars/platform -> tickets + revenue
              if (t === "bazaar" || t === "platform") {
                return (
                  <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 8 }}>
                    <thead>
                      <tr>
                        <th style={{ border: "1px solid #ddd", padding: 8, textAlign: "left" }}>{t === "bazaar" ? "Bazaar" : "Platform Booth"}</th>
                        <th style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>Items</th>
                        <th style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>
                          Revenue
                          {sortByRevenue === "desc" ? " ▼" : " ▲"}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r.id || r._id}>
                          <td style={{ border: "1px solid #ddd", padding: 8 }}>{r.name}</td>
                          <td style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>{r.tickets || r.items || r.itemsSold || 0}</td>
                          <td style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>{formatCurrency(r.revenue || 0)}</td>
                        </tr>
                      ))}
                      <tr style={{ fontWeight: "bold" }}>
                        <td style={{ border: "1px solid #ddd", padding: 8 }}>Overall total</td>
                        <td style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>{totals.items}</td>
                        <td style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>{formatCurrency(totals.revenue || 0)}</td>
                      </tr>
                    </tbody>
                  </table>
                );
              }

              // trips/workshops/gyms -> show revenue (or items if provided)
              return (
                <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 8 }}>
                  <thead>
                    <tr>
                      <th style={{ border: "1px solid #ddd", padding: 8, textAlign: "left" }}>Event</th>
                      <th style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>
                        Revenue
                        {sortByRevenue === "desc" ? " ▼" : " ▲"}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.id || r._id}>
                        <td style={{ border: "1px solid #ddd", padding: 8 }}>{r.name}</td>
                        <td style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>{formatCurrency(r.revenue || 0)}</td>
                      </tr>
                    ))}
                    <tr style={{ fontWeight: "bold" }}>
                      <td style={{ border: "1px solid #ddd", padding: 8 }}>Overall total</td>
                      <td style={{ border: "1px solid #ddd", padding: 8, textAlign: "right" }}>{formatCurrency(totals.revenue || 0)}</td>
                    </tr>
                  </tbody>
                </table>
              );
            })()
          )}
        </>
      )}
    </div>
  );
}