import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { fetchByToken, attendGymSession, getGymSessions } from "../api";
import { useGymSessionsContext } from "../hooks/useGymSessionsContext";
import GymSessionsDetailsReadOnly from "../components/GymSessionsDetailsReadOnly";
import "../css/Trips.css";
import useAuth from "../hooks/useAuth.js";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export default function ViewGymSessions() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState("");
  const { gymSessions, dispatch } = useGymSessionsContext();
  const [selectedMonth, setSelectedMonth] = useState("");
  const [filteredSessions, setFilteredSessions] = useState([]);
  const [notification, setNotification] = useState(null); // { message, type }


  useEffect(() => {
    if(!user) return;

    const fetchGymSessions = async () => {
      const response = await fetch("http://localhost:5000/gymSessions");
      const json = await response.json();
      if (response.ok) {
        dispatch({ type: "SET_GYMSESSIONS", payload: json });
      }
    };
    fetchGymSessions();
  }, [dispatch, user]);

  async function handleJoinLeave(session) {
    if (!user) {
      navigate('/login');
      return;
    }

    const isRegistered = (session.participants || []).some(p => (p._id && String(p._id) === String(user.id)) || (p.id && String(p.id) === String(user.id)));
    const action = isRegistered ? 'remove' : 'add';

    // Check if user's role is allowed (only when registering, not when leaving)
    if (action === 'add' && session.allowedRoles && session.allowedRoles.length > 0) {
      if (!session.allowedRoles.includes(user.role)) {
        showNotification(`This gym session is restricted to: ${session.allowedRoles.join(", ")}`, 'error');
        return;
      }
    }

    try {
      const res = await attendGymSession({ gym_session_id: session._id, action, user_id: user.id });
      if (res?.data?.message) {
        showNotification(res.data.message, 'success');
      }
      // refresh sessions from server
      const updated = await getGymSessions();
      if (updated?.data) {
        dispatch({ type: "SET_GYMSESSIONS", payload: updated.data });
        // if a month is selected, update filtered view
        if (selectedMonth) {
          const monthIndex = MONTHS.indexOf(selectedMonth);
          const filtered = (updated.data || []).filter((gs) => {
            if (!gs.dateTime) return false;
            const date = new Date(gs.dateTime);
            return date.getMonth() === monthIndex;
          });
          setFilteredSessions(filtered);
        }
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
      const errorMsg = err.response?.data?.error || 'An error occurred while updating registration';
      showNotification(errorMsg, 'error');
    }
  }

  function showNotification(message, type = 'info') {
    setNotification({ message, type });
    // auto-hide after 4s
    setTimeout(() => setNotification(null), 4000);
  }

  useEffect(() => {
    const fetchRole = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        const record = await fetchByToken(token);
        setRole(record.data.user.role);
      } catch (e) {}
    };
    fetchRole();
  }, []);

  useEffect(() => {
    if (!selectedMonth) {
      setFilteredSessions([]);
      return;
    }
    const monthIndex = MONTHS.indexOf(selectedMonth);
    const filtered = (gymSessions || []).filter((gs) => {
      if (!gs.dateTime) return false;
      const date = new Date(gs.dateTime);
      return date.getMonth() === monthIndex;
    });
    setFilteredSessions(filtered);
  }, [selectedMonth, gymSessions]);

  return (
    <div className="trips">
      <div className="trips-header">
        <div className="trips-title">
          <h1>View Gym Sessions</h1>
        </div>
        <div>
          <select
            value={selectedMonth}
            onChange={e => setSelectedMonth(e.target.value)}
            className="bzr-field"
          >
            <option value="">Select Month</option>
            {MONTHS.map((month) => (
              <option key={month} value={month}>{month}</option>
            ))}
          </select>
        </div>
      </div>
      <button
        className="trips-btn ghost"
        style={{ marginBottom: 16, marginLeft: 8 }}
        onClick={() => {navigate(-1)}}
      >
        Back to Dashboard
      </button>
      {/* notification */}
      {notification && (
        <div
          role="status"
          style={{
            marginTop: 12,
            marginBottom: 12,
            padding: '10px 14px',
            borderRadius: 6,
            color: '#fff',
            backgroundColor: notification.type === 'success' ? '#28a745' : notification.type === 'error' ? '#dc3545' : '#007bff',
            maxWidth: 640
          }}
        >
          {notification.message}
        </div>
      )}
      <div className="trips-list">
        {selectedMonth && filteredSessions.length > 0 ? (
          filteredSessions.map(gs => {
            const isRegistered = (gs.participants || []).some(p => (p._id && String(p._id) === String(user?.id)) || (p.id && String(p.id) === String(user?.id)));
            return (
              <GymSessionsDetailsReadOnly
                gymSession={gs}
                key={gs._id}
                onJoinLeave={handleJoinLeave}
                isRegistered={isRegistered}
                buttonDisabled={!user}
                userRole={user?.role}
              />
            )
          })
        ) : selectedMonth ? (
          <div className="trips-empty">
            <h3>No gym sessions for {selectedMonth}</h3>
          </div>
        ) : (
          <div className="trips-empty">
            <h3>Please select a month to view gym sessions.</h3>
          </div>
        )}
      </div>
    </div>
  );
}
