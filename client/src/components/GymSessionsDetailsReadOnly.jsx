const GymSessionsDetailsReadOnly = ({ gymSession, onJoinLeave, isRegistered, buttonDisabled }) => {
  return (
    <div className="trip-details" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div>
        <h4>{gymSession.type} @ {gymSession.location}</h4>
        <p><strong>Date & Time:</strong> {gymSession.dateTime}</p>
        <p><strong>Duration (min):</strong> {gymSession.Duration}</p>
        <p><strong>Max Participants:</strong> {gymSession.maxParticipants}</p>
      </div>
      {typeof onJoinLeave === 'function' && (
        <div style={{ marginTop: 8 }}>
          <button
            className="trips-btn"
            onClick={() => onJoinLeave(gymSession)}
            disabled={buttonDisabled}
          >
            {isRegistered ? 'Unregister' : 'Register'}
          </button>
        </div>
      )}
    </div>
  );
};

export default GymSessionsDetailsReadOnly;
