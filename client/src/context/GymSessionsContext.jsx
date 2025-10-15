import { createContext, useReducer } from 'react'

export const GymSessionsContext = createContext()

export const gymSessionsReducer = (state, action) => {
  switch (action.type) {
    case 'SET_GYMSESSIONS':
      return {
        gymSessions: action.payload
      }
    case 'CREATE_GYMSESSION':
      return {
        gymSessions: [action.payload, ...(state.gymSessions || [])]
      }
    case 'UPDATE_GYMSESSION':
      return {
        gymSessions: (state.gymSessions || []).map((g) => g._id === action.payload._id ? action.payload : g)
      }
    case 'DELETE_GYMSESSION':
      return {
        gymSessions: (state.gymSessions || []).filter((g) => g._id !== action.payload._id)
      }
    default:
      return state
  }
}

export const GymSessionsContextProvider = ({ children }) => {
  const [state, dispatch] = useReducer(gymSessionsReducer, {
    gymSessions: null
  })

  return (
    <GymSessionsContext.Provider value={{ ...state, dispatch }}>
      { children }
    </GymSessionsContext.Provider>
  )
}


