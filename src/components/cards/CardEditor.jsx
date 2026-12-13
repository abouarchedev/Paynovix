import { useState } from 'react'
import { cardAppearance, cardThemes, cardTypes, finishes, networks, supports } from '../../data/cards.js'
import { validCard } from '../../utils/validators.js'
import { Field } from '../common/Field.jsx'
import { Modal } from '../common/Modal.jsx'
import { VirtualCard } from './VirtualCard.jsx'

export function CardEditor({card,onClose,onSave}){
 const [draft,setDraft]=useState(card)
 const [error,setError]=useState('')
 const set=(key,value)=>{setDraft(current=>({...current,[key]:value}));setError('')}
 const fields=[['network','Réseau',networks],['type','Type de carte',cardTypes],['support','Support',supports],['theme','Thème',Object.entries(cardThemes)],['finish','Finition',finishes]]
 return <Modal title={card.name?'Modifier la carte':'Ajouter une carte fictive'} onClose={onClose} className="card-editor">
  <VirtualCard card={draft}/>
  <form onSubmit={event=>{
   event.preventDefault()
   const value={...draft,name:draft.name.trim(),holder:draft.holder.trim()}
   if(!validCard(value)){setError('Vérifiez le nom de la carte et les quatre chiffres fictifs.');return}
   if(onSave(value))onClose()
  }}>
   <div className="form-grid">
    <Field label="Nom de la carte"><input required maxLength={50} value={draft.name} onChange={e=>set('name',e.target.value)}/></Field>
    <Field label="Titulaire personnalisé"><input maxLength={70} value={draft.holder} onChange={e=>set('holder',e.target.value)} placeholder="Nom du profil par défaut"/></Field>
    <Field label="Quatre chiffres fictifs"><input required inputMode="numeric" pattern="[0-9]{4}" maxLength={4} value={draft.digits} onChange={e=>set('digits',e.target.value.replace(/[^0-9]/g,''))}/></Field>
    {fields.map(([key,label,options])=><Field key={key} label={label}><select value={draft[key]} onChange={e=>set(key,e.target.value)}>{options.map(option=>{
     const [value,name]=Array.isArray(option)?option:[option,option]
     return <option key={value} value={value}>{name}</option>
    })}</select></Field>)}
    <Field label="Couleur personnalisée"><input type="color" value={draft.color||'#173666'} onChange={e=>set('color',e.target.value)}/></Field>
    <label className="check"><input type="checkbox" checked={draft.hidden} onChange={e=>set('hidden',e.target.checked)}/> Masquer le solde partagé</label>
   </div>
   {error&&<p className="form-error" role="alert">{error}</p>}
   <div className="modal-actions"><button type="button" className="button secondary" onClick={()=>setDraft(current=>({...current,...cardAppearance}))}>Réinitialiser l’apparence</button><button className="button primary">Enregistrer</button></div>
  </form>
 </Modal>
}
