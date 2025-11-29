import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useTripsContext } from "../hooks/useTripsContext"
import "../css/Trips.css"
import useAuth from "../hooks/useAuth"
import TripDetails from "../components/TripDetails"
import TripForm from "../components/TripForm"

const initialForm = {
  name: "",
  location: "",
  price: "",
  startTime: "",
  endTime: "",
  shortDesc: "",
  capacity: "",
  registrationDeadline: "",
}

const Trips = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { trips, dispatch } = useTripsContext()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
      if(!user) return;

    const fetchTrips = async () => {
      const response = await fetch('http://localhost:5000/trips')
      const json = await response.json()

      if (response.ok) {
        dispatch({type: 'SET_TRIPS', payload: json})
      }
    }

    fetchTrips()
  }, [dispatch, user])

  const openEdit = (trip) => {
    setEditId(trip._id)
    setForm({
      name: trip.name || "",
      location: trip.location || "",
      price: trip.price || "",
      startTime: trip.startTime ? trip.startTime.slice(0, 16) : "",
      endTime: trip.endTime ? trip.endTime.slice(0, 16) : "",
      shortDesc: trip.shortDesc || "",
      capacity: trip.capacity || "",
      registrationDeadline: trip.registrationDeadline ? trip.registrationDeadline.slice(0, 16) : "",
    })
    setIsModalOpen(true)
  }

  const handleUpdate = async () => {
    if (!editId) return
    setSaving(true)
    setError(null)
    
    // Validation: price and capacity must be greater than 0
    if (Number(form.price) <= 0) {
      setError('Price must be greater than 0');
      setSaving(false);
      return;
    }
    if (Number(form.capacity) <= 0) {
      setError('Capacity must be greater than 0');
      setSaving(false);
      return;
    }

    // Validation: startTime must be before endTime
    if (form.startTime && form.endTime) {
      const start = new Date(form.startTime);
      const end = new Date(form.endTime);
      if (start >= end) {
        setError('Start time must be before end time.');
        setSaving(false);
        return;
      }
    }

    // Validation: registrationDeadline must be before startTime
    if (form.registrationDeadline && form.startTime) {
      const regDeadline = new Date(form.registrationDeadline);
      const start = new Date(form.startTime);
      if (regDeadline >= start) {
        setError('Registration deadline must be before start time.');
        setSaving(false);
        return;
      }
    }

    try {
      const payload = {
        ...form,
        price: Number(form.price),
        capacity: Number(form.capacity),
        startTime: form.startTime || undefined,
        endTime: form.endTime || undefined,
        registrationDeadline: form.registrationDeadline || undefined,
      }
      const response = await fetch(`http://localhost:5000/trips/${editId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
        headers: {
          'Content-Type': 'application/json'
        }
      })
      const json = await response.json()
      if (response.ok) {
        dispatch({type: 'UPDATE_TRIP', payload: json})
        setIsModalOpen(false)
      } else {
        setError(json.error)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="trips">
      <div className="trips-header">
        <div className="trips-title">
          <h1>Trips</h1>
        </div>
      </div>
  <button className="trips-btn ghost" style={{marginBottom: 16}} onClick={() => navigate("/event-office-dashboard")}>Back to Events Dashboard</button>
      <TripForm />
      <div className="trips-list">
        {trips && trips.length > 0 ? (
          trips.map(trip => (
            <TripDetails trip={trip} key={trip._id} onEdit={openEdit} />
          ))
        ) : (
          <div className="trips-empty">
            <h3>No trips available</h3>
            <p>Create your first trip to get started!</p>
          </div>
        )}
      </div>
      {isModalOpen && (
        <div className="bzr-modal-overlay" role="dialog" aria-modal="true">
          <div className="bzr-modal">
            <div className="bzr-modal-header">
              <h3>Edit Trip</h3>
              <button
                className="bzr-btn icon"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div className="bzr-modal-body">
              <div className="bzr-field">
                <label>Trip Name</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g., Mountain Adventure"
                />
              </div>
              <div className="bzr-field">
                <label>Location</label>
                <input
                  value={form.location}
                  onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                  placeholder="e.g., Mount Sinai"
                />
              </div>
              <div className="bzr-row">
                <div className="bzr-field">
                  <label>Price</label>
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    placeholder="e.g., 150"
                  />
                </div>
                <div className="bzr-field">
                  <label>Capacity</label>
                  <input
                    type="number"
                    value={form.capacity}
                    onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))}
                    placeholder="e.g., 20"
                  />
                </div>
              </div>
              <div className="bzr-field">
                <label>Short Description</label>
                <textarea
                  rows={3}
                  value={form.shortDesc}
                  onChange={(e) => setForm((f) => ({ ...f, shortDesc: e.target.value }))}
                  placeholder="What's this trip about?"
                />
              </div>
              <div className="bzr-row">
                <div className="bzr-field">
                  <label>Start Date & Time</label>
                  <input
                    type="datetime-local"
                    value={form.startTime}
                    onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
                  />
                </div>
                <div className="bzr-field">
                  <label>End Date & Time</label>
                  <input
                    type="datetime-local"
                    value={form.endTime}
                    onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))}
                  />
                </div>
              </div>
              <div className="bzr-field">
                <label>Registration Deadline</label>
                <input
                  type="datetime-local"
                  value={form.registrationDeadline}
                  onChange={(e) => setForm((f) => ({ ...f, registrationDeadline: e.target.value }))}
                />
              </div>
              {error && <div className="bzr-alert">{error}</div>}
            </div>
            <div className="bzr-modal-footer">
              <button className="bzr-btn ghost" onClick={() => setIsModalOpen(false)}>
                Cancel
              </button>
              <button
                className="bzr-btn primary"
                onClick={handleUpdate}
                disabled={saving}
              >
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Trips