import { useContext } from 'react'
import { GymSessionsContext } from '../context/GymSessionsContext'

export const useGymSessionsContext = () => {
  const context = useContext(GymSessionsContext)
  if(!context){
    throw Error('useGymSessionsContext must be used inside a GymSessionsContextProvider')
  }
  return context
}


