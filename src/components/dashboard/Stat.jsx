import { useEffect, useRef, useState } from 'react'
import { number } from '../../utils/amounts.js'
import { Sparkline } from '../charts/Sparkline.jsx'
import { useReducedMotion } from '../../hooks/useReducedMotion.js'

export function Stat({ icon: Icon, title, amount, format, detail, style, change=null, trend=[], trendLabel, action }) {
 const reducedMotion = useReducedMotion()
 const [shown, setShown] = useState(amount)
 const visualAmount = useRef(amount)
 useEffect(() => {
  if (reducedMotion) {
   visualAmount.current = amount
   setShown(amount)
   return
  }
  if (visualAmount.current === amount) return
  const initial = visualAmount.current
  const start = performance.now()
  let frame
  function update(now) {
   const progress = Math.min(1, (now - start) / 420)
   visualAmount.current = Math.round(initial + (amount - initial) * (1 - (1 - progress) ** 3))
   setShown(visualAmount.current)
   if (progress < 1) frame = requestAnimationFrame(update)
  }
  frame = requestAnimationFrame(update)
  return () => cancelAnimationFrame(frame)
 }, [amount, reducedMotion])
 const changeTone=change===0?'neutral':(style==='rose'?change<0:change>0)?'positive':'negative'
 return <article className={'panel stat stat-' + style}>
  <div className="stat-heading"><span className="stat-label">{title}</span>{action??<span className={'stat-icon ' + style}><Icon size={18} strokeWidth={1.75} aria-hidden="true"/></span>}</div>
  <strong className="stat-amount"><span className="visually-hidden">{format(amount)}</span><span aria-hidden="true">{format(reducedMotion ? amount : shown)}</span></strong>
  <div className="stat-detail">{change===null?<small>{detail}</small>:<small className="stat-comparison"><span className={'stat-change '+changeTone}>{change>0?'+':''}{number(change,1)} %</span><span>vs le mois dernier</span></small>}<Sparkline values={trend} label={trendLabel}/></div>
 </article>
}
