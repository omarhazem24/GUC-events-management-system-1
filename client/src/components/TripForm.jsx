import { useTripsContext } from "../hooks/useTripsContext"
import { useState } from "react"


const TripForm = () =>{
    const { dispatch } = useTripsContext()
    const [name, setName] = useState('')
    const [location, setLocation] = useState('')
    const [price, setPrice] = useState('')
    const [startTime, setStartTime] = useState('')
    const [endTime, setEndTime] = useState('')
    const [shortDesc, setShortDesc] = useState('')
    const [capacity, setCapacity] = useState('')
    const [registrationDeadline, setRegistrationDeadline] = useState('')
    const [allowedRoles, setAllowedRoles] = useState(['Student', 'Staff', 'Professor', 'TA'])
    const [error, setError] = useState(null)
    const [emptyFields, setEmptyFields] = useState([])



    const handleSubmit = async (e) => {
        e.preventDefault();

        const missingFields = [];
        if (!name) missingFields.push('name');
        if (!location) missingFields.push('location');
        if (!price) missingFields.push('price');
        if (!startTime) missingFields.push('startTime');
        if (!endTime) missingFields.push('endTime');
        if (!shortDesc) missingFields.push('shortDesc');
        if (!capacity) missingFields.push('capacity');
        if (!registrationDeadline) missingFields.push('registrationDeadline');

        if (missingFields.length > 0) {
            setEmptyFields(missingFields);
            setError('Please fill in all required fields');
            return;
        }

        // Validation: price and capacity must be greater than 0
        if (Number(price) <= 0) {
            setError('Price must be greater than 0');
            setEmptyFields(['price']);
            return;
        }
        if (Number(capacity) <= 0) {
            setError('Capacity must be greater than 0');
            setEmptyFields(['capacity']);
            return;
        }

        // Validation: startTime must be before endTime
        const start = new Date(startTime);
        const end = new Date(endTime);
        const regDeadline = new Date(registrationDeadline);
        if (start >= end) {
            setError('Start time must be before end time.');
            setEmptyFields(['startTime', 'endTime']);
            return;
        }
        // Validation: registrationDeadline must be before startTime
        if (regDeadline >= start) {
            setError('Registration deadline must be before start time.');
            setEmptyFields(['registrationDeadline', 'startTime']);
            return;
        }

        const trip = {
            name,
            location,
            price: Number(price),
            startTime,
            endTime,
            shortDesc,
            capacity: Number(capacity),
            registrationDeadline,
            allowedRoles,
            participants: []
        };

        const response = await fetch('http://localhost:5000/trips', {
            method: 'POST',
            body: JSON.stringify(trip),
            headers: {
                'Content-Type': 'application/json'
            }
        });
        const json = await response.json();
        if (!response.ok) {
            setError(json.error || 'Failed to create trip');
            setEmptyFields(json.emptyFields || []);
            console.error('Trip creation error:', json);
        }
        if (response.ok) {
            setName('');
            setLocation('');
            setPrice('');
            setStartTime('');
            setEndTime('');
            setShortDesc('');
            setCapacity('');
            setRegistrationDeadline('');
            setError(null);
            setEmptyFields([]);
            console.log('New trip added', json);
            dispatch({ type: 'CREATE_TRIP', payload: json });
        }
    }


    return(
        <form className="create" onSubmit={handleSubmit}>
            <h3>Add a New Trip</h3>

            <label>Trip Name:</label>
            <input
                type="text"
                onChange={(e)=> setName(e.target.value)}
                value={name}
                className={emptyFields?.includes('name')? 'error' : ''}
            />
            <label>Location:</label>
            <input
                type="text"
                onChange={(e)=> setLocation(e.target.value)}
                value={location}
                className={emptyFields?.includes('location')? 'error' : ''}
            />
            <label>Price:</label>
            <input
                type="number"
                step="0.01"
                onChange={(e)=> setPrice(e.target.value)}
                value={price}
                className={emptyFields?.includes('price')? 'error' : ''}
            />
            <label>Start Date and Time:</label>
            <input
                type="datetime-local"
                onChange={(e)=> setStartTime(e.target.value)}
                value={startTime}
                className={emptyFields?.includes('startTime')? 'error' : ''}
            />
            <label>End Date and Time:</label>
            <input
                type="datetime-local"
                onChange={(e)=> setEndTime(e.target.value)}
                value={endTime}
                className={emptyFields?.includes('endTime')? 'error' : ''}
            />
            <label>Short Description:</label>
            <input
                type="text"
                onChange={(e)=> setShortDesc(e.target.value)}
                value={shortDesc}
                className={emptyFields?.includes('shortDesc')? 'error' : ''}
            />
            <label>Capacity:</label>
            <input
                type="number"
                onChange={(e)=> setCapacity(e.target.value)}
                value={capacity}
                className={emptyFields?.includes('capacity')? 'error' : ''}
            />
            <label>Registration Deadline:</label>
            <input
                type="datetime-local"
                onChange={(e)=> setRegistrationDeadline(e.target.value)}
                value={registrationDeadline}
                className={emptyFields?.includes('registrationDeadline')? 'error' : ''}
            />
            
            <label>Allowed Roles (who can register):</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                {['Student', 'Staff', 'Professor', 'TA'].map(role => (
                    <label key={role} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                        <input
                            type="checkbox"
                            checked={allowedRoles.includes(role)}
                            onChange={(e) => {
                                if (e.target.checked) {
                                    setAllowedRoles([...allowedRoles, role])
                                } else {
                                    setAllowedRoles(allowedRoles.filter(r => r !== role))
                                }
                            }}
                            style={{ width: '18px', height: '18px', accentColor: 'var(--accent)' }}
                        />
                        <span>{role}</span>
                    </label>
                ))}
            </div>
            
            <button>Add Trip</button>
            {error && <div className="error"> {error} </div>}
        </form>
    )
}

export default TripForm