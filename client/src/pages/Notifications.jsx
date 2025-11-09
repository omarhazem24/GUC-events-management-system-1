import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getUserNotifications } from "../api.js";
import "../css/Notification.css";
import useAuth from "../hooks/useAuth.js";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        if (!user) return;
        const data = await getUserNotifications({ email: user.email });
        setNotifications(data.data || []);
      } catch (error) {
        console.error("Error fetching notifications:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [user]);

  if (loading) {
    return (
      <div className="loader-container">
        <Loader2 className="loader-icon" />
        Loading notifications...
      </div>
    );
  }

  return (
    <div className="notifications-page">
      <div className="notifications-header">
        <h1 className="notifications-title">Notifications</h1>
        <button className="back-button" onClick={() => navigate(-1)}>
          ← Back
        </button>
      </div>

      {notifications.length === 0 ? (
        <div className="no-notifications">No notifications found.</div>
      ) : (
        <div className="notifications-list">
          {notifications.map((notif, index) => (
            <div key={index} className="notification-card">
              <h2 className="notification-title">{notif.title}</h2>
              <p className="notification-message">{notif.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
