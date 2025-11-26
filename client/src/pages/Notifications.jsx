import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getUserNotifications, createNotification, getAllEvents, getGymSessions } from "../api.js";
import "../css/Notification.css";
import useAuth from "../hooks/useAuth.js";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [recipientMode, setRecipientMode] = useState("self"); // self | emails | role | all
  const [recipientEmails, setRecipientEmails] = useState("");
  const [recipientRole, setRecipientRole] = useState("Student");
  const { user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        if (!user) return;
        const data = await getUserNotifications({ email: user.email });
        // Keep only event-related notifications (new events, reminders)
        const items = data.data || [];
        const eventRegex = /\b(Reminder:|Reminder|starts at|New |Bazaar|Trip|Workshop|Gym Session|Platform Booth|Conference)\b/i;
        const filtered = items.filter((n) => {
          const text = (n.title || "") + " " + (n.message || "");
          return eventRegex.test(text);
        });
        setNotifications(filtered);
        // load events (all old and new)
        try {
          setEventsLoading(true);
          const evRes = await getAllEvents({ upcoming: false });
          const grouped = evRes.data || {};
          const flat = [];
          Object.keys(grouped).forEach((k) => {
            const arr = grouped[k] || [];
            if (Array.isArray(arr)) {
              arr.forEach((it) => flat.push({ ...it, __group: k }));
            }
          });
          // fetch gym sessions separately (they were omitted from getAllEvents)
          try {
            const gs = await getGymSessions();
            const gymArr = Array.isArray(gs.data) ? gs.data : [];
            gymArr.forEach((g) => flat.push({ ...g, __group: "gymSessions" }));
          } catch (gerr) {
            console.error("Failed to load gym sessions:", gerr);
          }
          setEvents(flat);
        } catch (err) {
          console.error("Failed to load events for notifications page:", err);
          setEvents([]);
        } finally {
          setEventsLoading(false);
        }
      } catch (error) {
        console.error("Error fetching notifications:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [user]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newTitle || !newMessage) return;
    setCreating(true);
    try {
      const payload = { title: newTitle, message: newMessage };
      // include requester for server-side authorization
      payload.requesterEmail = user?.email;
      if (recipientMode === "self") payload.emails = [user.email];
      else if (recipientMode === "emails") {
        const list = recipientEmails
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        payload.emails = list;
      } else if (recipientMode === "role") {
        payload.roles = [recipientRole];
      } else if (recipientMode === "all") {
        payload.sendToAll = true;
      }

      await createNotification(payload);
      // refresh list (for the current user)
      const data = await getUserNotifications({ email: user.email });
      const items = data.data || [];
      const eventRegex = /\b(Reminder:|Reminder|starts at|New |Bazaar|Trip|Workshop|Gym Session|Platform Booth|Conference)\b/i;
      setNotifications(items.filter((n) => eventRegex.test((n.title || "") + " " + (n.message || ""))));
      setNewTitle("");
      setNewMessage("");
      setRecipientEmails("");
    } catch (err) {
      console.error("Failed to create notification:", err);
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="loader-container">
        <Loader2 className="loader-icon" />
        Loading notifications...
      </div>
    );
  }

  return (
    <div className="trips">
      <header className="trips-header">
        <div className="trips-title">
          <h1>Notifications</h1>
          <p className="trips-sub">All event notifications and event list</p>
        </div>
        <div className="trips-actions">
          <button className="trips-btn ghost" onClick={() => navigate(-1)}>← Back</button>
        </div>
      </header>

      {/* Create form only visible to Admins */}
      {user?.role === "Admin" && (
        <div className="create">
          <h3>Create Notification</h3>
          <form onSubmit={handleCreate} className="notification-form">
            <label>Title</label>
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
            />

            <label>Message</label>
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              required
            />

            <label>Recipients</label>
            <select value={recipientMode} onChange={(e) => setRecipientMode(e.target.value)}>
              <option value="self">Only me</option>
              <option value="emails">Specific emails (comma separated)</option>
              <option value="role">By role</option>
              <option value="all">All users</option>
            </select>

            {recipientMode === "emails" && (
              <>
                <label>Emails</label>
                <input value={recipientEmails} onChange={(e) => setRecipientEmails(e.target.value)} placeholder="a@b.com, c@d.com" />
              </>
            )}

            {recipientMode === "role" && (
              <>
                <label>Role</label>
                <select value={recipientRole} onChange={(e) => setRecipientRole(e.target.value)}>
                  <option>Student</option>
                  <option>Staff</option>
                  <option>Professor</option>
                  <option>TA</option>
                  <option>Vendor</option>
                  <option>Events Office</option>
                  <option>Admin</option>
                </select>
              </>
            )}

            <div style={{ marginTop: 8 }}>
              <button type="submit" disabled={creating}>{creating ? "Sending..." : "Send"}</button>
            </div>
          </form>
        </div>
      )}

      {notifications.length === 0 ? (
        <div className="no-notifications">No notifications found.</div>
      ) : (
        <div className="trips-list" style={{ marginTop: 8 }}>
          {notifications.map((notif, index) => (
            <article key={index} className="trip-details">
              <h4 style={{ marginBottom: 6 }}>{notif.title}</h4>
              <p style={{ margin: 0, color: 'var(--muted)' }}>{notif.message}</p>
            </article>
          ))}
        </div>
      )}

      <div style={{ marginTop: 20 }}>
        <h3 style={{ color: "var(--text)" }}>Events (old & new)</h3>
        {eventsLoading ? (
          <div style={{ color: "var(--muted)" }}>Loading events…</div>
        ) : events.length === 0 ? (
          <div style={{ color: "var(--muted)" }}>No events found.</div>
        ) : (
          (() => {
            const now = new Date();
            const byEnd = (ev) => {
              // prefer end_date / endDate / endTime / dateTime / date
              const d = ev.end_date || ev.endDate || ev.endTime || ev.dateTime || ev.date || ev.startDate || ev.start_date || ev.startTime || null;
              if (!d) return null;
              try {
                return new Date(d);
              } catch (err) {
                return null;
              }
            };

            const upcoming = events.filter((e) => {
              const dt = byEnd(e);
              if (!dt) return true; // unknown -> show as upcoming
              return dt >= now;
            });
            const past = events.filter((e) => {
              const dt = byEnd(e);
              if (!dt) return false;
              return dt < now;
            });

            return (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <h4 style={{ color: "var(--text)" }}>Upcoming / Ongoing</h4>
                  <ul style={{ color: "var(--text)" }}>
                    {upcoming.map((e) => (
                      <li key={e._id || e.id} style={{ marginBottom: 8 }}>
                        <strong>{e.name || e.title || "Unnamed"}</strong>
                        <div style={{ fontSize: 12, color: "var(--muted)" }}>{e.__group}</div>
                        <div style={{ fontSize: 12, color: "var(--text)" }}>
                          {String(byEnd(e) || "")}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 style={{ color: "var(--text)" }}>Past</h4>
                  <ul style={{ color: "var(--text)" }}>
                    {past.map((e) => (
                      <li key={e._id || e.id} style={{ marginBottom: 8 }}>
                        <strong>{e.name || e.title || "Unnamed"}</strong>
                        <div style={{ fontSize: 12, color: "var(--muted)" }}>{e.__group}</div>
                        <div style={{ fontSize: 12, color: "var(--text)" }}>
                          {String(byEnd(e) || "")}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })()
        )}
      </div>
    </div>
  );
};

export default Notifications;
