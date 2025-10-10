import { useGymSessionsContext } from "../hooks/useGymSessionsContext";

const GymSessionsDetailsReadOnly = ({ gymSession }) => {
  return (
    <div className="trip-details">
      <h4>{gymSession.type} @ {gymSession.location}</h4>
      <p><strong>Date & Time:</strong> {gymSession.dateTime}</p>
      <p><strong>Duration (min):</strong> {gymSession.Duration}</p>
      <p><strong>Max Participants:</strong> {gymSession.maxParticipants}</p>
    </div>
  );
};

export default GymSessionsDetailsReadOnly;
