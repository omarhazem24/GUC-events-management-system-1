import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useGymSessionsContext } from "../hooks/useGymSessionsContext"
import "../css/Trips.css"
import useAuth from "../hooks/useAuth.js";

import GymSessionsDetails from "../components/GymSessionsDetails"
import GymSessionsForm from "../components/GymSessionsForm"

const initialForm = {
  location: "",
  dateTime: "",
  Duration: "",
  type: "",
  maxParticipants: "",
}

const GymSessions = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { gymSessions, dispatch } = useGymSessionsContext()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if(!user) return;
    if(!["Events Office"].includes(user.role)){
      navigate("/");
      return;
    }
    const fetchGymSessions = async () => {
      const response = await fetch('http://localhost:5000/gymSessions')
      const json = await response.json()

      if (response.ok) {
        dispatch({type: 'SET_GYMSESSIONS', payload: json})
      }
    }

    fetchGymSessions()
  }, [dispatch, user])

  const openEdit = (gymSession) => {
    setEditId(gymSession._id)
    setForm({
      location: gymSession.location || "",
      dateTime: gymSession.dateTime ? gymSession.dateTime.slice(0, 16) : "",
      Duration: gymSession.Duration || "",
      type: gymSession.type || "",
      maxParticipants: gymSession.maxParticipants || "",
    })
    setIsModalOpen(true)
  }

  const handleUpdate = async () => {
    if (!editId) return
    setSaving(true)
    setError(null)
    try {
      const payload = {
        ...form,
        Duration: Number(form.Duration),
        maxParticipants: Number(form.maxParticipants),
      }
      const response = await fetch(`http://localhost:5000/gymSessions/${editId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
        headers: {
          'Content-Type': 'application/json'
        }
      })
      const json = await response.json()
      if (response.ok) {
        dispatch({type: 'UPDATE_GYMSESSION', payload: json})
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
          <h1>Gym Sessions</h1>
        </div>
      </div>
  <button className="trips-btn ghost" style={{marginBottom: 16}} onClick={() => navigate("/event-office-dashboard")}>Back to Events Dashboard</button>
      {user?.role == 'Events Office' && <GymSessionsForm />} 
      <div className="trips-list">
        {gymSessions && gymSessions.length > 0 ? (
          gymSessions.map(gs => (
            <GymSessionsDetails gymSession={gs} key={gs._id} onEdit={openEdit} />
          ))
        ) : (
          <div className="trips-empty">
            <h3>No gym sessions available</h3>
            <p>Create your first session to get started!</p>
          </div>
        )}
      </div>
      {isModalOpen && (
        <div className="bzr-modal-overlay" role="dialog" aria-modal="true">
          <div className="bzr-modal">
            <div className="bzr-modal-header">
              <h3>Edit Gym Session</h3>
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
                <label>Location</label>
                <input
                  value={form.location}
                  onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                  placeholder="e.g., Main Hall"
                />
              </div>
              <div className="bzr-row">
                <div className="bzr-field">
                  <label>Date & Time</label>
                  <input
                    type="datetime-local"
                    value={form.dateTime}
                    onChange={(e) => setForm((f) => ({ ...f, dateTime: e.target.value }))}
                  />
                </div>
                <div className="bzr-field">
                  <label>Duration (minutes)</label>
                  <input
                    type="number"
                    value={form.Duration}
                    onChange={(e) => setForm((f) => ({ ...f, Duration: e.target.value }))}
                  />
                </div>
              </div>
              <div className="bzr-row">
                <div className="bzr-field">
                  <label>Type</label>
                  <input
                    value={form.type}
                    onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                    placeholder="e.g., Yoga"
                  />
                </div>
                <div className="bzr-field">
                  <label>Max Participants</label>
                  <input
                    type="number"
                    value={form.maxParticipants}
                    onChange={(e) => setForm((f) => ({ ...f, maxParticipants: e.target.value }))}
                  />
                </div>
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

export default GymSessions


