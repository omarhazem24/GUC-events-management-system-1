const GymSessionsDetailsReadOnly = ({ gymSession, onJoinLeave, isRegistered, buttonDisabled, userRole }) => {
  const showButtons = userRole !== 'Events Office';
  const showAllowedRoles = userRole === 'Events Office';
  
  return (
    <div className="trip-details" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div>
        <h4>{gymSession.type} @ {gymSession.location}</h4>
        <p><strong>Date & Time:</strong> {gymSession.dateTime}</p>
        <p><strong>Duration (min):</strong> {gymSession.Duration}</p>
        <p><strong>Max Participants:</strong> {gymSession.maxParticipants}</p>
        {showAllowedRoles && gymSession.allowedRoles && gymSession.allowedRoles.length > 0 && (
          <p><strong>Allowed Roles:</strong> 
            <span style={{ 
              marginLeft: '8px',
              padding: '4px 8px',
              background: 'var(--accent)',
              color: 'white',
              borderRadius: '6px',
              fontSize: '0.85em',
              fontWeight: '500'
            }}>
              {gymSession.allowedRoles.join(', ')}
            </span>
          </p>
        )}
      </div>
      {showButtons && typeof onJoinLeave === 'function' && (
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
