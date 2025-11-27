import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  attendWorkshop,
  logoutUser,
  myEvents,
  participateTrip,
  rateEvent,
  refundEventPayment,
  viewWallet,
} from "../api";
import ConfirmationModal from "../components/ConfirmationModal";
import FeedbackModal from "../components/Feedback";
import PaymentModal from "../components/PaymentModal";
import Wallet from "../components/Wallet";
import "../css/Trips.css";
import useAuth from "../hooks/useAuth";

export default function MyRegisteredEvents() {
  const { user, setUser, setToken } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState({ trips: [], workshops: [] });
  const [expandedId, setExpandedId] = useState(null);

  // ✅ New state for checkboxes
  const [showUpcoming, setShowUpcoming] = useState(false);
  const [showPast, setShowPast] = useState(false);

  // ✅ New states for rating
  const [showRating, setShowRating] = useState({});
  const [ratingValues, setRatingValues] = useState({});

  const [showFeedback, setShowFeedback] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);

  const [feedbackModal, setFeedbackModal] = useState(false);
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState("");

  const [showWallet, setShowWallet] = useState(false);
  const [balance, setBalance] = useState(null);
  const [transactions, setTransactions] = useState(null);

  async function fetchRegisteredEvents() {
    try {
      const response = await myEvents({ user_id: user.id });
      setEvents(response.data);
    } catch (err) {
      console.error("Error fetching registered events:", err);
    }
  }

  async function getWallet() {
    const response = await viewWallet({ email: user.email });
    setTransactions(response.data.wallet.transaction_history);
    setBalance(response.data.wallet.balance);
  }

  useEffect(() => {
    if (!user) return;

    fetchRegisteredEvents();

    getWallet();
  }, [user]);

  const handleRefund = async (event) => {
    const payload = {
      email: user.email,
      event_type: event.event_type,
      event_name: event.name,
      event_id: event._id,
      registration_price: event.price,
      start_date: event.startDate || event.startTime,
    };

    try {
      const res = await refundEventPayment(payload);

      if (res.status === 200) {
        setMessage("Successfully refunded the amount to your wallet");
        setFeedback("Success");
      }
    } catch (err) {
      if (err.response?.status === 409) {
        setMessage(err.response.data.message);
        setFeedback("Failure");
      } else {
        setMessage(
          "Something went wrong during the refund process, please contact an admin"
        );
        setFeedback("Error");
      }
    }
    setFeedbackModal(true);

    fetchRegisteredEvents();
  };

  const handleUnregister = async (type, id) => {
    try {
      if (type === "Trip") {
        await participateTrip({
          trip_id: id,
          action: "leave",
          user_id: user.id,
        });
      } else {
        await attendWorkshop({
          workshop_id: id,
          action: "leave",
          user_id: user.id,
        });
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

  // ✅ Helper: filter based on checkbox state
  const filterEvents = (list, type) => {
    const now = new Date();
    return list.filter((event) => {
      const end = new Date(event.endTime || event.endDate);
      if (showUpcoming && end > now) return true;
      if (showPast && end < now) return true;
      if (!showUpcoming && !showPast) return true;
      return false;
    });
  };

  // ✅ Placeholder for handling rating submission
  const handleRatingSubmit = async (event_id, event_type, rating) => {
    await rateEvent({
      email: user.first_name + " " + user.last_name,
      content: rating,
      event_type: event_type,
      event_id: event_id,
    });
  };

  return (
    <div className="trips">
      <header className="trips-header">
        <h1>My Registered Events</h1>
        <nav>
          <button onClick={() => navigate("/")} className="trips-btn">
            Home
          </button>
          <button onClick={() => setShowWallet(true)} className="trips-btn">
            Wallet
          </button>
          <button onClick={() => navigate("/events")} className="trips-btn">
            All Events
          </button>
          <button onClick={handleLogout} className="trips-btn danger">
            Logout
          </button>
        </nav>
      </header>

      {/* ✅ Checkbox filters */}
      <div className="filters-row">
        <label className={`filter-pill ${showUpcoming ? "active" : ""}`}>
          <input
            type="checkbox"
            checked={showUpcoming}
            onChange={(e) => setShowUpcoming(e.target.checked)}
          />
          <span className="filter-label">Upcoming</span>
        </label>
        <label className={`filter-pill ${showPast ? "active" : ""}`}>
          <input
            type="checkbox"
            checked={showPast}
            onChange={(e) => setShowPast(e.target.checked)}
          />
          <span className="filter-label">Past</span>
        </label>
      </div>

      {events.trips.length === 0 && events.workshops.length === 0 ? (
        <div className="trips-empty">
          <h3>You have not registered for any events</h3>
        </div>
      ) : (
        <section className="trips-list">
          {Object.entries(events).map(([type, list]) => {
            const filtered = filterEvents(list, type);
            return filtered.length ? (
              <React.Fragment key={type}>
                {filtered.map((event) => {
                  const now = new Date();
                  const end = new Date(event.endTime || event.endDate);
                  const isPast = end < now;
                  const hasRated = event.ratings?.some(
                    (r) => r.created_by === user.email
                  );
                  const start = new Date(event.startTime || event.startDate);
                  const started = start < now;
                  const paid = event.confirmed_participants.some(
                    (confirmed) => confirmed.email === user.email
                  );

                  return (
                    <article key={event._id} className="trip-details">
                      <h4 style={{ margin: 0 }}>{event.name}</h4>
                      <p className="event-type">{event.event_type}</p>
                      <p>
                        Start:{" "}
                        {event.startTime
                          ? new Date(event.startTime).toLocaleString()
                          : event.startDate
                          ? new Date(event.startDate).toLocaleString()
                          : "-"}
                      </p>
                      <p>
                        End:{" "}
                        {event.endTime
                          ? new Date(event.endTime).toLocaleString()
                          : event.endDate
                          ? new Date(event.endDate).toLocaleString()
                          : "-"}
                      </p>
                      {expandedId === event._id && (
                        <div className="bzr-desc">
                          <p>Location: {event.location}</p>
                          {event.event_type === "Workshop" ? (
                            <p>Faculty: {event.faculty}</p>
                          ) : null}
                          {event.event_type === "Workshop" ? (
                            <p>Description: {event.Description}</p>
                          ) : (
                            <p>Description: {event.shortDesc}</p>
                          )}
                          {event.event_type === "Workshop" ? (
                            <p>Agenda: {event.agenda}</p>
                          ) : null}
                          {event.event_type === "Workshop" ? (
                            <div>
                              <p>Professors:</p>
                              {event.professors.map((prof) => (
                                <p key={prof.email}>
                                  {prof.first_name} {prof.last_name}{" "}
                                  {prof.email}
                                </p>
                              ))}
                            </div>
                          ) : null}
                          {event.event_type === "Trip" ? (
                            <p>Price: {event.price}</p>
                          ) : null}
                          {event.event_type === "Trip" ? (
                            <p>
                              Capacity: {event.participants.length}/
                              {event.capacity}
                            </p>
                          ) : (
                            <p>
                              Capacity: {event.attendees.length}/
                              {event.capacity}
                            </p>
                          )}
                        </div>
                      )}
                      <div className="trip-actions">
                        <button
                          className="trips-btn"
                          onClick={() => toggleExpand(event._id)}
                        >
                          {expandedId === event._id
                            ? "Hide Details"
                            : "View Details"}
                        </button>
                        {!isPast && !paid && (
                          <button
                            className="trips-btn danger"
                            onClick={() =>
                              handleUnregister(event.event_type, event._id)
                            }
                          >
                            Unregister
                          </button>
                        )}
                        {!paid && !started && (
                          <button
                            className="trips-btn"
                            onClick={() => {
                              setSelectedEvent(event);
                              setShowPaymentModal(true);
                            }}
                          >
                            Pay
                          </button>
                        )}
                        {paid && !started && (
                          <button
                            className="trips-btn danger"
                            onClick={() => {
                              setShowConfirmationModal(true);
                              setSelectedEvent(event);
                            }}
                          >
                            Refund
                          </button>
                        )}

                        {/* ✅ Add Rating button for past events */}
                        {isPast && (
                          <div>
                            {/* Show Add Rating ONLY IF user did NOT rate before */}
                            {!hasRated && (
                              <button
                                className="trips-btn"
                                onClick={() =>
                                  setShowRating((prev) => ({
                                    ...prev,
                                    [event._id]: !prev[event._id],
                                  }))
                                }
                              >
                                Add Rating
                              </button>
                            )}
                            <button
                              className="trips-btn primary"
                              onClick={() => {
                                setShowFeedback(true);
                                setSelectedEvent(event);
                              }}
                            >
                              View Feedback
                            </button>
                          </div>
                        )}
                      </div>

                      {/* ✅ Rating form (only shown when toggled) */}
                      {showRating[event._id] && (
                        <div className="rating-section">
                          <p>Select Rating:</p>
                          <select
                            className="rating-select"
                            value={ratingValues[event._id] || ""}
                            onChange={(e) =>
                              setRatingValues((prev) => ({
                                ...prev,
                                [event._id]: e.target.value,
                              }))
                            }
                          >
                            <option value="">Select</option>
                            {[1, 2, 3, 4, 5].map((num) => (
                              <option key={num} value={num}>
                                {num}
                              </option>
                            ))}
                          </select>

                          <button
                            className="trips-btn"
                            style={{ marginLeft: "10px" }}
                            onClick={() => {
                              handleRatingSubmit(
                                event._id,
                                event.event_type,
                                ratingValues[event._id]
                              );
                              setShowRating((prev) => ({
                                ...prev,
                                [event._id]: !prev[event._id],
                              }));
                            }}
                          >
                            Submit Rating
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </React.Fragment>
            ) : null;
          })}
        </section>
      )}
      {showFeedback && selectedEvent && (
        <FeedbackModal
          event={selectedEvent}
          onClose={() => {
            setShowFeedback(false);
            setSelectedEvent(null);
          }}
          inRegistered={true}
        />
      )}
      {showPaymentModal && selectedEvent && (
        <PaymentModal
          onClose={() => {
            setShowPaymentModal(false);
            setSelectedEvent(null);
          }}
          event={selectedEvent}
          user={user}
        />
      )}
      {showConfirmationModal && selectedEvent && (
        <ConfirmationModal
          onClose={() => {
            setShowConfirmationModal(false);
            setSelectedEvent(null);
          }}
          onCancel={() => {
            setShowConfirmationModal(false);
            setSelectedEvent(null);
          }}
          onConfirm={() => {
            handleRefund(selectedEvent);
            setShowConfirmationModal(false);
          }}
          text={"You will not be able to attend the event"}
        />
      )}
      {feedbackModal && (
        <ConfirmationModal
          title={feedback}
          text={message}
          onCancel={() => setFeedbackModal(false)}
          onConfirm={() => setFeedbackModal(false)}
        />
      )}
      {showWallet && transactions && balance !== null && (
        <Wallet
          onClose={() => setShowWallet(false)}
          transactions={transactions}
          balance={balance}
        />
      )}
    </div>
  );
}
