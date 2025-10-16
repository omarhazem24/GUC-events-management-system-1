import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { fetchByToken } from "../api";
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


  useEffect(() => {
    if(!user) return;
    if(["Vendor", "Admin"].includes(user.role)){
      navigate("/");
      return;
    }

    const fetchGymSessions = async () => {
      const response = await fetch("http://localhost:5000/gymSessions");
      const json = await response.json();
      if (response.ok) {
        dispatch({ type: "SET_GYMSESSIONS", payload: json });
      }
    };
    fetchGymSessions();
  }, [dispatch, user]);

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
        onClick={() => {
          if (role === "Student") navigate("/student-dashboard");
          else if (role === "TA") navigate("/TADashboard");
          else if (role === "Staff") navigate("/StaffDashboard");
          else if (role === "Professor") navigate("/professor");
          else navigate("/");
        }}
      >
        Back to Dashboard
      </button>
      <div className="trips-list">
        {selectedMonth && filteredSessions.length > 0 ? (
          filteredSessions.map(gs => (
            <GymSessionsDetailsReadOnly gymSession={gs} key={gs._id} />
          ))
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
