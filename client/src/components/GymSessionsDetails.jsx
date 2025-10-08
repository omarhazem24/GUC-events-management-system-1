import { useGymSessionsContext } from "../hooks/useGymSessionsContext"

const GymSessionsDetails = ({ gymSession, onEdit }) => {
    const { dispatch } = useGymSessionsContext()

    const handleDelete = async () => {
        const response = await fetch('http://localhost:5000/gymSessions/' + gymSession._id, {
            method: 'DELETE'
        })
        const json = await response.json()
        if (response.ok) {
            dispatch({ type: 'DELETE_GYMSESSION', payload: json })
        }
    }

    return (
        <div className="trip-details">
            <h4>{gymSession.type} @ {gymSession.location}</h4>
            <p><strong>Date & Time:</strong>{gymSession.dateTime}</p>
            <p><strong>Duration (min):</strong>{gymSession.Duration}</p>
            <p><strong>Max Participants:</strong>{gymSession.maxParticipants}</p>
            <div className="trip-actions">
                <button onClick={() => onEdit(gymSession)} className="trips-btn primary">Edit</button>
                <button onClick={handleDelete} className="trips-btn danger">Delete</button>
            </div>
        </div>
    )
}

export default GymSessionsDetails

