import { useGymSessionsContext } from "../hooks/useGymSessionsContext"
import { useState } from "react"


const GymSessionsForm = () =>{
    const { dispatch } = useGymSessionsContext()
    const [location, setLocation] = useState('')
    const [dateTime, setDateTime] = useState('')
    const [Duration, setDuration] = useState('')
    const [type, setType] = useState('')
    const [maxParticipants, setMaxParticipants] = useState('')
    const [allowedRoles, setAllowedRoles] = useState(['Student', 'Staff', 'Professor', 'TA'])
    const [error, setError] = useState(null)
    const [emptyFields, setEmptyFields] = useState([])


    const handleSubmit = async (e) =>{
        e.preventDefault()

        const missingFields = []
        if(!location) missingFields.push('location')
        if(!dateTime) missingFields.push('dateTime')
        if(!Duration) missingFields.push('Duration')
        if(!type) missingFields.push('type')
        if(!maxParticipants) missingFields.push('maxParticipants')

        if(missingFields.length > 0){
            setEmptyFields(missingFields)
            setError('Please fill in all required fields')
            return
        }

        // Validation: Duration and maxParticipants must be greater than 0
        if (Number(Duration) < 1) {
            setError('Duration must be at least 1 minute');
            setEmptyFields(['Duration']);
            return;
        }
        if (Number(maxParticipants) < 1) {
            setError('Max participants must be at least 1');
            setEmptyFields(['maxParticipants']);
            return;
        }

        const gymSession = {
            location,
            dateTime,
            Duration: Number(Duration),
            type,
            maxParticipants: Number(maxParticipants),
            allowedRoles
        }

        const response = await fetch('http://localhost:5000/gymSessions', {
            method:'POST',
            body: JSON.stringify(gymSession),
            headers:{
                'Content-Type':'application/json'
            }
        })
        const json = await response.json()
        if(!response.ok){
            setError(json.error)
            setEmptyFields(json.emptyFields || [])
        }
        if(response.ok){
            setLocation('')
            setDateTime('')
            setDuration('')
            setType('')
            setMaxParticipants('')
            setError(null)
            setEmptyFields([])
            console.log('New gym session added',json)
            dispatch({type: 'CREATE_GYMSESSION',payload: json})
        }
    }


    return(
        <form className="create" onSubmit={handleSubmit}>
            <h3>Add a New Gym Session</h3>

            <label>Location:</label>
            <input
                type="text"
                onChange={(e)=> setLocation(e.target.value)}
                value={location}
                className={emptyFields.includes('location')? 'error' : ''}
            />
            <label>Date & Time:</label>
            <input
                type="datetime-local"
                onChange={(e)=> setDateTime(e.target.value)}
                value={dateTime}
                className={emptyFields.includes('dateTime')? 'error' : ''}
            />
            <label>Duration (minutes):</label>
            <input
                type="number"
                onChange={(e)=> setDuration(e.target.value)}
                value={Duration}
                className={emptyFields.includes('Duration')? 'error' : ''}
            />
            <label>Type:</label>
            <select
                onChange={(e)=> setType(e.target.value)}
                value={type}
                className={emptyFields.includes('type')? 'error' : ''}
            >
                <option value="" disabled>Select a type</option>
                <option value="Yoga">Yoga</option>
                <option value="Pilates">Pilates</option>
                <option value="Aerobics">Aerobics</option>
                <option value="Zumba">Zumba</option>
                <option value="Cross-circuit">Cross-circuit</option>
                <option value="Kick-Boxing">Kick-Boxing</option>
            </select>
            <label>Max Participants:</label>
            <input
                type="number"
                onChange={(e)=> setMaxParticipants(e.target.value)}
                value={maxParticipants}
                className={emptyFields.includes('maxParticipants')? 'error' : ''}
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
            
            <button>Add Gym Session</button>
            {error && <div className="error"> {error} </div>}
        </form>
    )
}

export default GymSessionsForm