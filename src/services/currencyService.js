import { currencies } from '../data/catalogs.js'
import { read, write } from './storageService.js'
import { positive } from '../utils/amounts.js'

export const endpoint='https://open.er-api.com/v6/latest/MAD'
const cacheKey='paynovix.rates'
export const baseRates={MAD:1}
let active,nextAllowed=0
export function parseRates(body){
 const updated=body?.time_last_update_unix*1000
 const expires=body?.time_next_update_unix*1000
 const rates=Object.fromEntries(Object.keys(currencies).map(c=>[c,body?.rates?.[c]]))
 if(body?.result!=='success'||body.base_code!=='MAD'||rates.MAD!==1||!Object.values(rates).every(positive)||!positive(updated)||!positive(expires)||expires<=updated)throw new Error('Le fournisseur a renvoyé des taux invalides.')
 return {rates,updated,expires}
}
export function cachedRates(){
 const d=read(cacheKey,null)
 return d&&positive(d.updated)&&d.expires>d.updated&&d.rates?.MAD===1&&Object.keys(currencies).every(c=>positive(d.rates[c]))?d:null
}
export async function getRates(){
 if(active)return active
 if(Date.now()<nextAllowed)throw new Error('Actualisation temporairement limitée. Réessayez plus tard.')
 nextAllowed=Date.now()+60_000
 active=(async()=>{
  let response
  try{response=await fetch(endpoint,{signal:AbortSignal.timeout(8000),credentials:'omit',referrerPolicy:'no-referrer'})}
  catch(error){throw new Error(error.name==='TimeoutError'?'Le fournisseur met trop de temps à répondre.':'Impossible de joindre le fournisseur de taux.')}
  if(response.status===429){
   nextAllowed=Date.now()+(Number(response.headers.get('Retry-After'))||1200)*1000
   throw new Error('Le fournisseur a limité les requêtes. Réessayez plus tard.')
  }
  if(!response.ok)throw new Error('Le fournisseur est momentanément indisponible.')
  let body
  try{body=await response.json()}catch{throw new Error('Réponse du fournisseur illisible.')}
  const d=parseRates(body)
  try{write(cacheKey,d)}catch{return {...d,cacheError:true}}
  return d
 })()
 try{return await active}finally{active=null}
}

export const rateBetween=(rates,from,to)=>from===to?1:positive(rates?.[from])&&positive(rates?.[to])?rates[to]/rates[from]:null
