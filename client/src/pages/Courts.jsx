import React, { useState } from "react";
import "../css/Courts.css";

const COURTS = [
  { name: "Basketball", id: "basketball" },
  { name: "Tennis", id: "tennis" },
  { name: "Football", id: "football" },
];

// Dummy available times for demonstration
const DUMMY_TIMES = {
  basketball: {
    "2025-10-10": ["10:00", "12:00", "16:00"],
    "2025-10-11": ["09:00", "13:00"],
  },
  tennis: {
    "2025-10-10": ["11:00", "15:00"],
    "2025-10-12": ["10:00", "14:00"],
  },
  football: {
    "2025-10-11": ["08:00", "18:00"],
    "2025-10-12": ["12:00", "17:00"],
  },
};

export default function Courts() {
  const [selectedCourt, setSelectedCourt] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");

  // Generate next 7 days for calendar
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return d.toISOString().slice(0, 10);
  });

  const availableTimes =
    selectedCourt && selectedDate
      ? DUMMY_TIMES[selectedCourt]?.[selectedDate] || []
      : [];

  return (
    <div className="courts">
      <header className="courts-header">
        <h1>Courts Booking</h1>
      </header>
      <main>
        {!selectedCourt ? (
          <div className="courts-cards">
            {COURTS.map((court) => (
              <button
                key={court.id}
                className="courts-card"
                onClick={() => setSelectedCourt(court.id)}
              >
                <h3>{court.name}</h3>
              </button>
            ))}
          </div>
        ) : !selectedDate ? (
          <div>
            <h2>Select a date for {COURTS.find((c) => c.id === selectedCourt).name} Court</h2>
            <div className="courts-calendar">
              {days.map((date) => (
                <button
                  key={date}
                  onClick={() => setSelectedDate(date)}
                >
                  {date}
                </button>
              ))}
            </div>
            <button onClick={() => setSelectedCourt(null)} className="courts-back-btn">
              Back to Courts
            </button>
          </div>
        ) : (
          <div>
            <h2>Available Times for {COURTS.find((c) => c.id === selectedCourt).name} Court on {selectedDate}</h2>
            <div className="courts-times">
              {availableTimes.length > 0 ? (
                <ul>
                  {availableTimes.map((time) => (
                    <li key={time}>{time}</li>
                  ))}
                </ul>
              ) : (
                <p>No available times for this day.</p>
              )}
            </div>
            <button onClick={() => setSelectedDate("")} className="courts-back-btn" style={{ marginRight: 10 }}>
              Back to Calendar
            </button>
            <button onClick={() => setSelectedCourt(null)} className="courts-back-btn">
              Back to Courts
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
