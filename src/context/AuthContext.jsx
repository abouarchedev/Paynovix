import { useState, createContext, useContext } from 'react'
import { toast } from 'react-toastify'
import { currentUser, logout } from '../services/authService.js'

const Auth=createContext(null)
export const useAuth=()=>useContext(Auth)

export function AuthProvider({children}){
 const [user,setUser]=useState(currentUser)
 return <Auth.Provider value={{user,setUser,signOut:()=>{try{logout();setUser(null)}catch(error){toast.error(error.message)}}}}>
  {children}
 </Auth.Provider>
}
