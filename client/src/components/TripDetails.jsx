import { useTripsContext } from "../hooks/useTripsContext"

const TripDetails = ({trip, onEdit}) =>{
    const { dispatch } = useTripsContext()
    const handleDelete = async () =>{
        const response = await fetch('http://localhost:5000/trips/'+trip._id, {
            method: 'DELETE'
        })
        const json = await response.json()
        if(response.ok){
            dispatch({type:'DELETE_TRIP',payload: json})
        }
    }
    const now = new Date();
    const tripStart = new Date(trip.startTime);
    
    // Format dates and times in a user-friendly way
    const formatDateTime = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };
    
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };
    
    return (
        <div className="trip-details">
            <h4>{trip.name}</h4>
            <p><strong>Location:</strong>{trip.location}</p>
            <p><strong>Price:</strong>{trip.price}</p>
            <p><strong>Start Time:</strong>{formatDateTime(trip.startTime)}</p>
            <p><strong>End Time:</strong>{formatDateTime(trip.endTime)}</p>
            <p><strong>Short Description:</strong>{trip.shortDesc}</p>
            <p><strong>Capacity:</strong>{trip.capacity}</p>
            <p><strong>Registration Deadline:</strong>{formatDate(trip.registrationDeadline)}</p>
            {trip.allowedRoles && trip.allowedRoles.length > 0 && (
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
                        {trip.allowedRoles.join(', ')}
                    </span>
                </p>
            )}
            <div className="trip-actions">
                {now < tripStart && (
                  <button onClick={() => onEdit(trip)} className="trips-btn primary">Edit</button>
                )}
                {(!trip.participants || trip.participants.length === 0) && (
                    <button onClick={handleDelete} className="trips-btn danger">Delete</button>)}
            </div>
        </div>
    )
}

export default TripDetails