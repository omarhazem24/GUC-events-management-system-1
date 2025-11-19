
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../css/Courts.css";
import useAuth from "../hooks/useAuth.js";
import { getAllCourts, getCourtsByType, bookCourt } from "../api";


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
    setLoading(true);
    getAllCourts()
      .then((res) => {
        const data = res.data || [];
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
    getCourtsByType(selectedType)
      .then((res) => {
        const data = res.data || [];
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
    getCourtsByType(selectedType)
      .then((res) => {
        const data = res.data || [];
        const filtered = data.filter((c) => c.courtNumber === selectedNumber);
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
    getCourtsByType(selectedType)
      .then((res) => {
        const data = res.data || [];
        const filtered = data.filter((c) =>
          c.courtNumber === selectedNumber &&
          new Date(c.availability).toISOString().slice(0, 10) === selectedDate
        );
        // keep full court objects so we can book by id
        setTimes(filtered);
      })
      .catch(() => setError("Failed to fetch times."))
      .finally(() => setLoading(false));
  }, [selectedType, selectedNumber, selectedDate]);

  async function handleBook(court) {
    if (!user) {
      setError('You must be logged in to book a court');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        reg_id: user?.reg_id,
        first_name: user?.first_name,
        last_name: user?.last_name,
      };
      const res = await bookCourt(court._id, payload);
      // refresh available times (remove booked slot)
      const refreshed = await getCourtsByType(selectedType);
      const data = refreshed.data || [];
      const filtered = data.filter((c) =>
        c.courtNumber === selectedNumber &&
        new Date(c.availability).toISOString().slice(0, 10) === selectedDate
      );
      setTimes(filtered);
      setError(res.data?.message || 'Court booked');
    } catch (err) {
      console.error(err);
      // Prefer server-provided error message (and booked details) when available
      const serverMsg = err?.response?.data?.error || err?.response?.data?.message;
      const booked = err?.response?.data?.booked;
      if (serverMsg && booked) {
        const bookedInfo = typeof booked === 'object' ? `${booked.name || ''} (${booked.reg_id || booked})` : String(booked);
        setError(`${serverMsg}: ${bookedInfo}`);
      } else if (serverMsg) {
        setError(serverMsg);
      } else {
        setError('Failed to book court');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="courts">
      <header className="courts-header" style={{ display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'center', gap: '12px' }}>
        <h1>Courts Booking</h1>
        <button className="courts-back-btn" onClick={() => navigate("/student-dashboard")}>
          Back to Student Dashboard
        </button>
      </header>
      {error && (
        <div style={{ background: '#fdecea', color: '#611a15', padding: '10px 14px', borderRadius: 6, margin: '12px 0' }}>
          {error}
        </div>
      )}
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
                    {times.map((courtObj, idx) => {
                      const time = new Date(courtObj.availability).toISOString().slice(11, 16);
                        // support legacy booked string or new booked object {name, reg_id, bookedAt}
                        const isBooked = (() => {
                          const b = courtObj.booked;
                          if (!b) return false;
                          if (typeof b === 'object') return Boolean(b.reg_id);
                          if (typeof b === 'string') return b.trim() !== '';
                          return Boolean(b);
                        })();
                      return (
                        <li key={courtObj._id || (time + idx)} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <span>{time}</span>
                          {isBooked ? (
                            <span style={{ color: '#888' }}>Booked</span>
                          ) : (
                            <button onClick={() => handleBook(courtObj)} disabled={!user || loading}>Book</button>
                          )}
                        </li>
                      )
                    })}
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
