'use client';
import {useEffect,useRef,useState,type FormEvent} from 'react';
import type {Artwork} from '@amal/shared';
import {money,useLanguage} from '@/lib/i18n';
import { useTranslation } from 'react-i18next';
import { storefrontPreview } from '@/lib/storefront-mode';
async function call(path:string,body?:unknown){
 const res=await fetch('/api/v1/customer/'+path,{method:body===undefined?'GET':'POST',cache:'no-store',headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
 const data=await res.json();if(!res.ok)throw new Error(data.message||'');return data;
}
export function CustomerEnquiry({art,preview=false}:{art:Artwork;preview?:boolean}){
 const {t}=useTranslation('visitor');const {lang}=useLanguage();
 const options=[{dimensions:art.dimensions,price:art.price},...(art.sizeOptions??[])];
 const [size,setSize]=useState(0),[open,setOpen]=useState(false),[email,setEmail]=useState(''),[code,setCode]=useState(''),[verified,setVerified]=useState(''),[sent,setSent]=useState(false),[message,setMessage]=useState(''),[done,setDone]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const token=useRef('');const selected=options[size]??options[0];
 useEffect(()=>{if(!open)return;let live=true;call('session').then(v=>{if(live)setVerified(v.email||'')}).catch(()=>{});return()=>{live=false}},[open]);
 async function submit(e:FormEvent){e.preventDefault();if(busy)return;setBusy(true);setError('');
 try{if(verified){token.current ||= crypto.randomUUID();await call('enquiries',{artworkId:art.id,dimensions:selected.dimensions,price:selected.price,currency:art.currency,message,requestId:token.current});setDone(true);}
 else if(sent){const v=await call('verify',{email,code});setVerified(v.email);setCode('');}
 else{await call('code',{email});setSent(true);}}
 catch(e){setError((e instanceof Error&&e.message)||t('collector.failed'));}finally{setBusy(false)}}
 return <section className="collector-enquiry enquiry-block">{options.length>1&&<label>{t('collector.size')}<select disabled={busy||done} value={size} onChange={e=>{setSize(Number(e.target.value));token.current=''}}>{options.map((v,i)=><option key={v.dimensions} value={i}>{v.dimensions||t('collector.originalSize')}</option>)}</select></label>}
 <strong className="quote-price"><bdi>{money(selected.price,art.currency,lang)}</bdi></strong>
 {storefrontPreview ? null : done?<p role="status">{t('collector.received',{email:verified})}</p>:!open?<button className="quote-action" disabled={preview} onClick={()=>setOpen(true)}>{t('collector.ask')}</button>:<form onSubmit={submit}>
 {verified?<><p>{t('collector.signedInAs',{email:verified})}</p><label>{t('collector.message')}<textarea required maxLength={2000} value={message} onChange={e=>{setMessage(e.target.value);token.current=''}}/></label></>:sent?<><p>{t('collector.codeSent',{email})}</p><label>{t('collector.code')}<input autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" required value={code} onChange={e=>setCode(e.target.value)}/></label></>:<label>{t('collector.email')}<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></label>}
 {error&&<p role="alert">{error}</p>}<button className="quote-action" disabled={busy}>{busy?t('collector.wait'):verified?t('collector.send'):sent?t('collector.verify'):t('collector.requestCode')}</button>
 {sent&&!verified&&<button type="button" disabled={busy} onClick={()=>{setSent(false);setCode('');setError('')}}>{t('collector.restart')}</button>}
 {verified&&<button type="button" disabled={busy} onClick={async()=>{setBusy(true);try{await call('logout',{});setVerified('');setSent(false)}catch{setError(t('collector.signOutFailed'))}finally{setBusy(false)}}}>{t('collector.signOut')}</button>}</form>}</section>
}
