
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../css/Courts.css";
import useAuth from "../hooks/useAuth.js";


export default function Courts() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [courtTypes, setCourtTypes] = useState([]);
  const [selectedType, setSelectedType] = useState("");
  const [courtNumbers, setCourtNumbers] = useState([]);
  const [selectedNumber, setSelectedNumber] = useState("");
  const [dates, setDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [times, setTimes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch all courts on mount to get available types
  useEffect(() => {
    if(!user) return;
    if(!["Student"].includes(user.role)){
      navigate("/");
      return;
    }
    setLoading(true);
    fetch("http://localhost:5000/courts")
      .then((res) => res.json())
      .then((data) => {
        // Get unique types from courts
        const types = [...new Set(data.map((c) => c.type))];
        setCourtTypes(types);
      })
      .catch(() => setError("Failed to fetch court types."))
      .finally(() => setLoading(false));
  }, [user]);

  // Fetch court numbers for selected type
  useEffect(() => {
    if (!selectedType) {
      setCourtNumbers([]);
      setSelectedNumber("");
      setDates([]);
      setSelectedDate("");
      setTimes([]);
      return;
    }
    setLoading(true);
    fetch(`http://localhost:5000/courts/type/${selectedType}`)
      .then((res) => res.json())
      .then((data) => {
        // Get unique court numbers for this type
        const numbers = [...new Set(data.map((c) => c.courtNumber))];
        setCourtNumbers(numbers);
      })
      .catch(() => setError("Failed to fetch court numbers."))
      .finally(() => setLoading(false));
  }, [selectedType]);

  // Fetch available dates for selected type and number
  useEffect(() => {
    if (!selectedType || !selectedNumber) {
      setDates([]);
      setSelectedDate("");
      setTimes([]);
      return;
    }
    setLoading(true);
    fetch(`http://localhost:5000/courts/type/${selectedType}`)
      .then((res) => res.json())
      .then((data) => {
        // Filter by court number
        const filtered = data.filter((c) => c.courtNumber === selectedNumber);
        // Get unique dates (YYYY-MM-DD)
        const dateList = [...new Set(filtered.map((c) => new Date(c.availability).toISOString().slice(0, 10)))];
        setDates(dateList);
      })
      .catch(() => setError("Failed to fetch dates."))
      .finally(() => setLoading(false));
  }, [selectedType, selectedNumber]);

  // Fetch available times for selected type, number, and date
  useEffect(() => {
    if (!selectedType || !selectedNumber || !selectedDate) {
      setTimes([]);
      return;
    }
    setLoading(true);
    fetch(`http://localhost:5000/courts/type/${selectedType}`)
      .then((res) => res.json())
      .then((data) => {
        // Filter by court number and date
        const filtered = data.filter((c) =>
          c.courtNumber === selectedNumber &&
          new Date(c.availability).toISOString().slice(0, 10) === selectedDate
        );
        // Get available times (HH:mm)
        const timeList = filtered.map((c) => new Date(c.availability).toISOString().slice(11, 16));
        setTimes(timeList);
      })
      .catch(() => setError("Failed to fetch times."))
      .finally(() => setLoading(false));
  }, [selectedType, selectedNumber, selectedDate]);

  return (
    <div className="courts">
      <header className="courts-header" style={{ display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'center', gap: '12px' }}>
        <h1>Courts Booking</h1>
        <button className="courts-back-btn" onClick={() => navigate("/student-dashboard")}>
          Back to Student Dashboard
        </button>
      </header>
      <main>
        {!selectedType ? (
          <div className="courts-cards">
            {loading ? <p>Loading...</p> :
              courtTypes.length > 0 ? courtTypes.map((type) => (
                <button
                  key={type}
                  className="courts-card"
                  onClick={() => setSelectedType(type)}
                >
                  <h3>{type}</h3>
                </button>
              )) : <p>No courts available.</p>
            }
          </div>
        ) : !selectedNumber ? (
          <div>
            <h2>Select a court number for {selectedType}</h2>
            <div className="courts-cards">
              {loading ? <p>Loading...</p> :
                courtNumbers.length > 0 ? courtNumbers.map((num) => (
                  <button
                    key={num}
                    className="courts-card"
                    onClick={() => setSelectedNumber(num)}
                  >
                    <h3>Court {num}</h3>
                  </button>
                )) : <p>No courts available for this type.</p>
              }
            </div>
            <button onClick={() => setSelectedType("")} className="courts-back-btn">
              Back
            </button>
          </div>
        ) : !selectedDate ? (
          <div>
            <h2>Select a date for {selectedType} Court {selectedNumber}</h2>
            <div className="courts-calendar">
              {loading ? <p>Loading...</p> :
                dates.length > 0 ? dates.map((date) => (
                  <button
                    key={date}
                    onClick={() => setSelectedDate(date)}
                  >
                    {date}
                  </button>
                )) : <p>No available dates for this court.</p>
              }
            </div>
            <button onClick={() => setSelectedNumber("")} className="courts-back-btn">
              Back
            </button>
          </div>
        ) : (
          <div>
            <h2>Available Times for {selectedType} Court {selectedNumber} on {selectedDate}</h2>
            <div className="courts-times">
              {loading ? <p>Loading...</p> :
                times.length > 0 ? (
                  <ul>
                    {times.map((time, idx) => (
                      <li key={time + idx}>{time}</li>
                    ))}
                  </ul>
                ) : <p>No available times for this day.</p>
              }
            </div>
            <button
              onClick={() => setSelectedDate("")}
              className="courts-back-btn"
            >
              Back
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
