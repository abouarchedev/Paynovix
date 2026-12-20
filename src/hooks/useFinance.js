import { createContext, useContext } from 'react'

export const Finance = createContext(null)
export const useFinance = () => useContext(Finance)
