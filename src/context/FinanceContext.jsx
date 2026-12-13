import { useState, useEffect, useRef, createContext, useContext } from 'react'
import { toast } from 'react-toastify'
import { useAuth } from './AuthContext.jsx'
import { useExchangeRates } from '../hooks/useExchangeRates.js'
import { demoData } from '../data/demoData.js'
import { initialData } from '../data/initialData.js'
import { financeKey, read, write } from '../services/storageService.js'
import { validateBackup } from '../utils/validators.js'
import { accountBalance, balanceFits, budgetUsage } from '../utils/calculations.js'
import { money } from '../utils/amounts.js'
import { useTheme } from '../hooks/useTheme.js'

const Finance=createContext(null)
export const useFinance=()=>useContext(Finance)

export function FinanceProvider({children}){
 const {user}=useAuth()
 const {rates}=useExchangeRates()
 const key=financeKey(user.id)
 const open=()=>{
  const stored=read(key,null)
  if(stored){
   try{return validateBackup({version:1,data:stored},user.id)}catch{return initialData()}
  }
  return user.demo?demoData(user.id):initialData()
 }
 const [data,setData]=useState(open)
 const current=useRef(data)
 const [notices,setNotices]=useState([])
 const [transaction,setTransaction]=useState(null)
 const settings=data.settings
 const currency=rates[settings.currency]?settings.currency:'MAD'
 const format=amount=>money(amount/100*rates[currency],currency)
 useTheme(settings.theme)
 useEffect(()=>{
  const sync=event=>{
   if(event.key===key||event.key===null){
    const next=open()
    current.current=next
    setData(next)
    setNotices([])
   }
  }
  window.addEventListener('storage',sync)
  return ()=>window.removeEventListener('storage',sync)
  // The provider is remounted whenever the account changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[key])
 function save(change,message){
  try{
   const old=current.current
   const next=typeof change==='function'?change(old):change
   if(!balanceFits(next.openingBalance,next.transactions))throw new Error('Le solde initial et les transactions dépassent la limite de calcul.')
   const before=budgetUsage(old)
   const level=percent=>percent>100?2:percent>=80?1:0
   const after=budgetUsage(next)
   write(key,next)
   current.current=next
   setData(next)
   if(message)toast.success(message)
   if(old.transactions!==next.transactions&&message){
    const stamp=new Date().toISOString()
    const alerts=after.filter(b=>level(b.percent)>level(before.find(a=>a.id===b.id)?.percent??0))
    const alertNotices=alerts.map(b=>({id:crypto.randomUUID(),stamp,text:b.name+' · '+(b.percent>100?'Budget dépassé':'Au moins 80 % du budget utilisé')}))
    alertNotices.forEach(n=>toast.warning(n.text))
    setNotices(list=>[...alertNotices,{id:crypto.randomUUID(),stamp,text:message},...list].slice(0,20))
   }
   return true
  }catch(error){toast.error(error.message);return false}
 }
 const settingsChange=part=>save(d=>({...d,settings:{...d.settings,...part}}))
 return <Finance.Provider value={{data,balance:accountBalance(data),save,settingsChange,format,currency,notices,transaction,setTransaction}}>{children}</Finance.Provider>
}
