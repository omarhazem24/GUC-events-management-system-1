import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  addToFav,
  archiveEvent,
  attendWorkshop,
  getAllEvents,
  getGymSessions,
  getSalesReport,
  logoutUser,
  participateTrip,
  setRestriction,
} from "../api.js";
import FeedbackModal from "../components/Feedback.jsx";
import RegisterModal from "../components/RegisterModal";
import RestrictAccessModal from "../components/RestrictAccessModal";

import "../css/EventsPage.css";
import "../css/Trips.css";
import "../css/Users.css";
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

  const [showAccessModal, setShowAccessModal] = useState(false);
  const [AccessModalEvent, setAccessModalEvent] = useState(null);

  // UI state
  const [expandedId, setExpandedId] = useState(null);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [RegisterModalEvent, setRegisterModalEvent] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState("");
  // archived toggle (Events Office only)
  const [showArchived, setShowArchived] = useState(false);
  const [gymSessions, setGymSessions] = useState([]);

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
    switch (user.role) {
      case "Admin":
        navigate("/admin");
        break;
      case "Events Office":
        navigate("/event-office-dashboard");
        break;
      case "Student":
        navigate("/student-dashboard");
        break;
      case "Professor":
        navigate("/professor");
        break;
      case "TA":
        navigate("/TADashboard");
        break;
      case "Staff":
        navigate("/StaffDashboard");
        break;
      default:
        navigate("/");
        break;
    }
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
      const sessions = await getGymSessions();
      setGymSessions(sessions.data || []);
      const grouped = res.data || {};
      setRawGroupedEvents(grouped);
      const flattened_events = flattenGroupedEvents(grouped);
      if (!["Admin", "Events Office"].includes(user.role)) {
        const filteredEvents = flattened_events.filter((event) =>
          event.allowedRoles?.includes(user.role)
        );
        setEvents(filteredEvents);
      } else {
        setEvents(flattened_events);
      }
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
    const cap =
      ev.capacity ||
      ev.max_participants ||
      ev.maxParticipants ||
      ev.max ||
      null;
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
    if (
      RegisterModalEvent.allowedRoles &&
      RegisterModalEvent.allowedRoles.length > 0
    ) {
      if (!RegisterModalEvent.allowedRoles.includes(user.role)) {
        setMessage(
          `This event is restricted to: ${RegisterModalEvent.allowedRoles.join(
            ", "
          )}`
        );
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

    const professorNames = (ev.professors || [])
      .map((p) => `${p.first_name} ${p.last_name || ""}`)
      .join(" ")
      .toLowerCase();

    const matchesSearch =
      !searchText ||
      name.includes(searchText.toLowerCase()) ||
      professorNames.includes(searchText.toLowerCase());

    const matchesType = filters.length === 0 || filters.includes(ev.event_type);

    const isUpcoming = (() => {
      const start = ev.start_date || ev.startDate || ev.startTime || null;

      if (!start) return false;
      return new Date(start) > new Date();
    })();

    const matchesUpcoming = !upcomingOnly || isUpcoming;

    const isArchived = ev.archived === true;
    const matchesArchived =
      user?.role === "Events Office"
        ? showArchived
          ? isArchived
          : !isArchived
        : !isArchived;

    return matchesSearch && matchesType && matchesUpcoming && matchesArchived;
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
        <section className="events">
          <input
            className="search-input"
            placeholder="Search events by name or professor name..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />

          <div className="filters-row">
            {EVENT_TYPE_KEYS.map((t) => (
              <button
                className={`trips-btn ${
                  filters.includes(t.slice(0, -1)) ? "primary" : ""
                }`}
                onClick={() => handleToggleFilter(t)}
              >
                <span className="filter-label">{t}</span>
              </button>
            ))}
            <button
              className={`trips-btn ${upcomingOnly ? "primary" : ""}`}
              onClick={() => setUpcomingOnly((v) => !v)}
            >
              <span className="filter-label">Upcoming only</span>
            </button>
            {user?.role === "Events Office" && (
              <button
                className={`trips-btn ${showArchived ? "primary" : ""}`}
                onClick={() => setShowArchived((v) => !v)}
              >
                <span className="filter-label">Show Archived</span>
              </button>
            )}
            <button
              className={"trips-btn primary"}
              style={{ marginTop: "10px" }}
              onClick={() => setSortAscending((v) => !v)}
            >
              Sorting by Date: {sortAscending ? "Ascending" : "Descending"}
            </button>
          </div>
        </section>

        {/* Attendees summary (totals only) */}
        {(user.role === "Events Office" || user.role === "Admin") && (
          <EventsAttendees events={events.concat(gymSessions)} />
        )}

        {/* Sales summary */}
        {(user.role === "Events Office" || user.role === "Admin") && (
          <SalesReport />
        )}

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
                          showFeedbackButton={false}
                        />
                      </div>

                      <div className="trip-actions">
                        <button
                          className="trips-btn primary"
                          onClick={() => {
                            setShowFeedback(true);
                            setSelectedEvent(ev);
                          }}
                        >
                          View Feedback
                        </button>

                        {user.role === "Events Office" && (
                          <>
                            {/* Button that opens the modal */}
                            <button
                              className="trips-btn"
                              onClick={() => {
                                setAccessModalEvent(ev);
                                setShowAccessModal(true);
                              }}
                            >
                              Restrict Access
                            </button>

                            {/* The modal */}
                            <RestrictAccessModal
                              show={showAccessModal}
                              event={AccessModalEvent}
                              onClose={() => setShowAccessModal(false)}
                              onConfirm={(roles) => {
                                console.log(AccessModalEvent.event_type);
                                console.log(AccessModalEvent._id);
                                console.log(roles);
                                setRestriction({
                                  event_type: AccessModalEvent.event_type,
                                  id: AccessModalEvent._id,
                                  roles: roles,
                                });
                                setShowAccessModal(false);
                              }}
                            />
                          </>
                        )}

                        {user.role === "Events Office" &&
                          (() => {
                            const eventType = (
                              ev.event_type ||
                              ev.type ||
                              ""
                            ).toLowerCase();
                            let endDate = null;

                            if (eventType.includes("trip"))
                              endDate = ev.endTime;
                            else if (
                              eventType.includes("workshop") ||
                              eventType.includes("conference")
                            )
                              endDate = ev.endDate;
                            else if (
                              eventType.includes("bazaar") ||
                              eventType.includes("booth")
                            )
                              endDate = ev.end_date;
                            else if (eventType.includes("gym"))
                              endDate = ev.dateTime;

                            if (
                              endDate &&
                              new Date() > new Date(endDate) &&
                              !ev.archived
                            ) {
                              const typeMap = {
                                trip: "trip",
                                workshop: "workshop",
                                bazaar: "bazaar",
                                conference: "conference",
                                booth: "platform booth",
                                platform: "platform booth",
                                gym: "gym session",
                              };

                              const archiveType = Object.keys(typeMap).find(
                                (key) => eventType.includes(key)
                              );

                              return (
                                <button
                                  className="trips-btn"
                                  onClick={() => {
                                    archiveEvent({
                                      id: ev._id,
                                      type: typeMap[archiveType] || eventType,
                                    });
                                    loadAllEvents();
                                  }}
                                >
                                  Archive
                                </button>
                              );
                            }
                            return null;
                          })()}

                        {showRegisterUI && !registered && (
                          <>
                            <button
                              className={`trips-btn ${
                                full ? "disabled" : "primary"
                              }`}
                              disabled={full}
                              onClick={() => {
                                setRegisterModalEvent(ev);
                                setShowRegisterModal(true);
                              }}
                            >
                              Register
                            </button>
                            {full && (
                              <span className="full-note">Event is full</span>
                            )}
                          </>
                        )}

                        {!["Events Office", "Vendor", "Admin"].includes(
                          user.role
                        ) && (
                          <button
                            className="trips-btn secondary"
                            onClick={() => handleAddToFav(ev)}
                            disabled={actionLoading}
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
function EventDetails({
  event,
  user,
  setShowFeedback,
  setSelectedEvent,
  loadAllEvents,
  showFeedbackButton = true,
}) {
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
      </>
    );
  }

  return <p>No additional details available.</p>;
}

function EventsAttendees({ events }) {
  const [filters, setFilters] = useState({
    from: "",
    to: "",
    type: "All",
    query: "",
  });
  const [applied, setApplied] = useState(false);
  const [showTable, setShowTable] = useState(false);

  function getEventType(event) {
    return event.event_type || "";
  }

  function getStartDate(event) {
    switch (event.event_type) {
      case "Bazaar":
      case "Platform Booth":
        return event.start_date;
      case "Conference":
      case "Workshop":
        return event.startDate;
      case "Trip":
        return event.startTime;
      case "Gym Session":
        return event.dateTime;
      default:
        return null;
    }
  }

  function getEndDate(event) {
    if (event.event_type === "Gym Session") {
      return event.dateTime;
    }

    switch (event.event_type) {
      case "Bazaar":
      case "Platform Booth":
        return event.end_date;
      case "Conference":
      case "Workshop":
        return event.endDate;
      case "Trip":
        return event.endTime;
      default:
        return null;
    }
  }

  function displayValue(value) {
    if (value === null || value === undefined || value === "") {
      return "-";
    }
    return value;
  }

  function displayDate(value) {
    if (!value) return "-";

    const d = new Date(value);
    if (isNaN(d.getTime())) {
      return "-";
    }

    return d.toLocaleString();
  }

  function getEventDisplayName(event) {
    if (event.event_type === "Gym Session") {
      return event.type ?? "-";
    }

    return event.name ?? "-";
  }

  function getAttendeeCount(event) {
    switch (event.event_type) {
      case "Bazaar":
        return event.attendee_count ?? 0;
      case "Conference":
        return event.attendees ?? 0;
      case "Gym Session":
        return event.participants?.length ?? 0;
      case "Platform Booth":
        return event.names?.length ?? 0;
      case "Trip":
      case "Workshop":
        return event.confirmed_participants?.length ?? 0;
      default:
        return 0;
    }
  }

  function applyFilters() {
    setApplied(true);
  }

  const filtered = applied
    ? events.filter((event) => {
        const type = getEventType(event);
        if (filters.type !== "All" && type !== filters.type) {
          return false;
        }

        if (
          filters.query &&
          !event.name?.toLowerCase().includes(filters.query.toLowerCase())
        ) {
          return false;
        }

        const start = new Date(getStartDate(event));
        const end = new Date(getEndDate(event));

        if (filters.from) {
          const fromDate = new Date(filters.from);
          if (start < fromDate) {
            return false;
          }
        }

        if (filters.to) {
          const toDate = new Date(filters.to);
          if (end > toDate) {
            return false;
          }
        }

        return true;
      })
    : [];

  const totalAttendees = filtered.reduce((sum, event) => {
    return sum + getAttendeeCount(event);
  }, 0);

  return (
    <div className="events">
      <div
        className="filters-row"
        style={{
          alignItems: "center",
          display: "flex",
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        <label
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "6px",
            margin: "0",
            width: "200px",
          }}
        >
          <span className="filter-label">Type</span>
          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
          >
            <option>All</option>
            <option>Bazaar</option>
            <option>Conference</option>
            <option>Gym Session</option>
            <option>Platform Booth</option>
            <option>Trip</option>
            <option>Workshop</option>
          </select>
        </label>

        <label
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "6px",
            margin: "0",
            width: "200px",
          }}
        >
          <span className="filter-label">Event Name</span>
          <input
            type="text"
            placeholder="Search name"
            value={filters.query}
            onChange={(e) => setFilters({ ...filters, query: e.target.value })}
          />
        </label>

        <label
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "6px",
            margin: "0",
            width: "200px",
          }}
        >
          <span className="filter-label">From</span>
          <input
            type="date"
            value={filters.from}
            onChange={(e) => setFilters({ ...filters, from: e.target.value })}
          />
        </label>

        <label
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "6px",
            margin: "0",
            width: "200px",
          }}
        >
          <span className="filter-label">To</span>
          <input
            type="date"
            value={filters.to}
            onChange={(e) => setFilters({ ...filters, to: e.target.value })}
          />
        </label>

        <button
          className="trips-btn primary"
          onClick={() => {
            applyFilters();
            setShowTable(true);
          }}
        >
          Apply
        </button>
        <button
          className="trips-btn ghost"
          onClick={() => {
            setFilters({ from: "", to: "", type: "All", query: "" });
            setShowTable(false);
          }}
        >
          Reset
        </button>
      </div>

      {showTable && (
        <table className="users-table">
          <thead>
            <tr>
              <th>Name</th>
              {filters.type === "All" && <th>Type</th>}
              <th>Start</th>
              <th>End</th>
              <th>Attendees</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5}>No results found</td>
              </tr>
            ) : (
              filtered.map((event, idx) => (
                <tr key={idx}>
                  <td>{getEventDisplayName(event)}</td>
                  {filters.type === "All" && <td>{getEventType(event)}</td>}
                  <td>{displayDate(getStartDate(event))}</td>
                  <td>{displayDate(getEndDate(event))}</td>
                  <td>{displayValue(getAttendeeCount(event))}</td>
                </tr>
              ))
            )}
            {filtered.length > 0 && (
              <tr>
                <td>Total</td>
                {filters.type === "All" && <td></td>}
                <td></td>
                <td></td>
                <td>{totalAttendees}</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

function SalesReport() {
  const [rawData, setRawData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [showTable, setShowTable] = useState(false);

  // filters
  const [type, setType] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // sorting
  const [sortDesc, setSortDesc] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  // 🔹 Re-run filtering automatically when anything changes
  useEffect(() => {
    if (showTable) {
      applyFilters();
    }
  }, [type, fromDate, toDate, sortDesc]);

  const fetchData = async () => {
    try {
      const res = await getSalesReport();
      const data = res.data;

      const unified = [
        ...(data.Trips || []),
        ...(data.Workshops || []),
        ...(data.Bazaars || []),
        ...(data.Booths || []),
        ...(data.Gyms || []),
        ...(data.Conferences || []),
      ];

      setRawData(unified);
    } catch (err) {
      console.error("Failed to fetch sales data", err);
    }
  };

  const formatType = (val) => {
    const map = {
      trip: "Trip",
      workshop: "Workshop",
      bazaar: "Bazaar",
      booth: "Platform Booth",
      gym: "Gym Session",
      conference: "Conference",
    };
    return map[val] || val;
  };

  const formatDate = (d) => {
    if (!d) return "-";
    return new Date(d).toLocaleDateString();
  };

  const applyFilters = () => {
    let result = [...rawData];

    // date filters
    if (fromDate) {
      const from = new Date(fromDate);
      result = result.filter((e) => new Date(e.start) >= from);
    }

    if (toDate) {
      const to = new Date(toDate);
      result = result.filter((e) => new Date(e.end) <= to);
    }

    // ---- SPECIAL CASE: type = all → aggregate by type
    if (type === "all") {
      const grouped = {};

      for (const e of result) {
        const key = e.type || "Unknown";

        if (!grouped[key]) {
          grouped[key] = {
            type: key,
            name: "-",
            start: null,
            end: null,
            attendees: "-",
            revenue: 0,
          };
        }

        grouped[key].revenue += Number(e.revenue) || 0;
      }

      result = Object.values(grouped);
    } else {
      // type filter for specific type
      result = result.filter((e) => e.type === formatType(type));
    }

    // sort
    result.sort((a, b) => {
      const revA = Number(a.revenue) || 0;
      const revB = Number(b.revenue) || 0;
      return sortDesc ? revB - revA : revA - revB;
    });

    setFilteredData(result);
    setShowTable(true);
  };

  const resetFilters = () => {
    setType("all");
    setFromDate("");
    setToDate("");
    setFilteredData([]);
    setShowTable(false);
  };

  const totalRevenue = filteredData.reduce(
    (sum, item) => sum + (Number(item.revenue) || 0),
    0
  );

  return (
    <div className="events">
      <div
        className="filters-row"
        style={{
          alignItems: "center",
          display: "flex",
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        <label
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "6px",
            width: "200px",
          }}
        >
          <span className="filter-label">Type</span>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">All</option>
            <option value="trip">Trips</option>
            <option value="workshop">Workshops</option>
            <option value="bazaar">Bazaars</option>
            <option value="booth">Platform Booths</option>
            <option value="gym">Gym Sessions</option>
            <option value="conference">Conferences</option>
          </select>
        </label>

        <label
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "6px",
            width: "200px",
          }}
        >
          <span className="filter-label">From</span>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
        </label>

        <label
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "6px",
            width: "200px",
          }}
        >
          <span className="filter-label">To</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
        </label>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "6px",
            width: "200px",
          }}
        >
          <button onClick={() => setSortDesc(!sortDesc)}>
            Sort by revenue: {sortDesc ? "High → Low" : "Low → High"}
          </button>
        </div>

        <button className="trips-btn primary" onClick={applyFilters}>
          Apply
        </button>
        <button className="trips-btn ghost" onClick={resetFilters}>
          Reset
        </button>
      </div>

      {showTable && (
        <>
          {filteredData.length === 0 ? (
            <p>No results found</p>
          ) : (
            <table className="users-table">
              <thead>
                <tr>
                  {type === "all" && <th>Type</th>}
                  {type !== "all" && <th>Name</th>}
                  {type !== "all" && <th>Start Date</th>}
                  {type !== "all" && <th>End Date</th>}
                  {type !== "all" && <th>Attendees</th>}
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((e, i) => (
                  <tr key={i}>
                    {type === "all" && <td>{e.type}</td>}
                    {type !== "all" && <td>{e.name}</td>}
                    {type !== "all" && <td>{formatDate(e.start)}</td>}
                    {type !== "all" && <td>{formatDate(e.end)}</td>}
                    {type !== "all" && (
                      <td>
                        {Array.isArray(e.attendees)
                          ? e.attendees.length
                          : e.attendees ?? "-"}
                      </td>
                    )}
                    <td>{Number(e.revenue) || 0}</td>
                  </tr>
                ))}

                {/* ✅ Total row */}
                <tr style={{ fontWeight: "bold", borderTop: "2px solid #ccc" }}>
                  <td colSpan={type === "all" ? 1 : 4}>Total</td>
                  <td>{totalRevenue}</td>
                </tr>
              </tbody>
            </table>
          )}
        </>
      )}
    </div>
  );
}
