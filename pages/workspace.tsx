import {useEffect,useState,useRef} from 'react';
import {Building2,ChartNoAxesCombined,Scale,Wallet,CalendarDays,ChevronLeft,ChevronRight,Plus,Link2,ArrowUpRight,X} from 'lucide-react';
import {names,life,type Item,type Life} from './life';
import {wealth,interval} from '../lib/life-math.mjs';
import type {Entry} from '../lib/contracts';
import './workspace.css';

const symbols={net:Scale,asset:Building2,investment:ChartNoAxesCombined,debt:Wallet};
const financial=['asset','investment','debt','saving'];
const groups:Record<string,string[]>={wealth:[...financial,'card'],planner:['event','renewal','health'],links:['link']};
const format=(n:number,c:string)=>new Intl.NumberFormat('en-GB',{style:'currency',currency:c}).format(n/(c==='TND'?1000:100));
const iso=(date:Date,zone:string)=>new Intl.DateTimeFormat('sv-SE',{timeZone:zone}).format(date);
const label=(s:string)=>new Date(s+'T12:00:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
type Props={initialDate?:string;page:string;entries:Entry[];zone:string;data:Life|null;changed:(v:Life)=>void;edit:(e:Entry)=>void;retry:()=>void};
export default function Workspace({initialDate,page,entries,zone,data,changed,edit,retry}:Props){
 const [currency,setCurrency]=useState('QAR'),[view,setView]=useState('Week'),[date,setDate]=useState(initialDate||iso(new Date(),zone));
 const [term,search]=useState(''),[query,find]=useState(''),[draft,set]=useState<Item|null>(null),[busy,wait]=useState(false),[error,warn]=useState('');
 const opened=useRef(0);const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{if(draft)ref.current?.showModal();else ref.current?.close()},[!!draft]);
 if(!data)return <section className="panel panel-body">Life records unavailable. <button className="text-button" onClick={retry}>Retry</button></section>;
 const rows=data.records,choices=groups[page],plan=page==='planner',cash=page==='wealth';
 const [start,end]=interval(date,view),totals=wealth(rows,currency);
 const catalog=[...entries.map(e=>({id:e.id,title:String(e.data.title||e.kind),kind:e.kind})),...rows];
 const title=(id:string)=>catalog.find(x=>x.id===id)?.title||'Outside loaded records';
 const open=(r?:Item)=>{opened.current=data.revision;warn('');find('');set(r??{id:crypto.randomUUID(),title:'',kind:choices[0] as Item['kind'],notes:'',date:plan?date:'',amount:0,target:0,currency:currency as Item['currency'],refs:[],last4:'',done:false,channel:'debit',status:'Active'})};
 const patch=(p:Partial<Item>)=>set(d=>d&&({...d,...p}));
 async function save(next:Item[]){
  if(!data||busy)return;
  if(opened.current!==data.revision)return warn('Records changed. Close and reopen this editor before saving.');
  wait(true);warn('');
  try{changed(await life(data,next));set(null)}
  catch(e){warn(e instanceof Error&&e.name!=='ZodError'?e.message:'Check the fields and links before saving.')}
  finally{wait(false)}
 }
 const agenda=entries.filter(e=>['task','goal','person'].includes(e.kind)).map(e=>{
 const stamp=e.kind==='person'?e.data.follow_up:e.data.due;
 return {id:e.id,kind:e.kind==='person'?'Follow-up':e.kind,title:e.data.title,date:stamp?iso(new Date(stamp),zone):'',e};
 }).filter(r=>r.date);
 const list=[...rows.filter(r=>choices.includes(r.kind)&&(!cash||r.kind==='card'||r.currency===currency)).map(r=>({id:r.id,title:r.title,kind:names[r.kind],date:r.date,r})),...(plan?agenda:[])].filter(x=>(!plan||!x.date||(x.date>=start&&x.date<end))&&x.title.toLowerCase().includes(term.toLowerCase())).sort((a,b)=>a.date.localeCompare(b.date));
 return <div className="life">
 <header className={cash?'life-tools currency-tools':'life-tools'}><input type="search" aria-label="Search view" placeholder="Search this view" value={term} onChange={e=>search(e.target.value)}/>
 {cash&&<select aria-label="Currency" value={currency} onChange={e=>setCurrency(e.target.value)}>{['QAR','USD','EUR','TND'].map(c=><option key={c}>{c}</option>)}</select>}
 <button className="primary" onClick={()=>open()}><Plus size={16}/> {plan?'Add plan':cash?'Add record':'Link records'}</button></header>
 {cash&&<><div className="life-totals">{Object.entries(totals).reverse().map(([k,v])=><article key={k}><small>{(()=>{const Icon=symbols[k as keyof typeof symbols];return <Icon size={18} strokeWidth={1.75} aria-hidden/>})()}{{net:'Tracked net worth',asset:'Assets',investment:'Investments',debt:'Outstanding debt'}[k]}</small><strong>{format(v,currency)}</strong></article>)}</div>
 <p>Only manually valued holdings and debts in {currency} count here. Savings goals and imported bank alerts are excluded.</p></>}
 {plan&&<><header className="period-tools">{['Year','Month','Week','Day'].map(v=><button key={v} aria-pressed={view===v} onClick={()=>setView(v)}>{v}</button>)}
 <div className="date-step"><button aria-label="Previous period" onClick={()=>setDate(interval(date,view,-1)[0])}><ChevronLeft size={16}/></button>
 <input aria-label="Planning date" type="date" value={date} onChange={e=>{if(e.target.value)setDate(e.target.value)}}/>
 <button aria-label="Next period" onClick={()=>setDate(end)}><ChevronRight size={16}/></button>
 <button onClick={()=>setDate(iso(new Date(),zone))}>Today</button></div></header><p>{label(start)}{view!=='Day'?' – '+label(interval(end,'Day',-1)[0]):''}</p>
 {view==='Week'&&<nav aria-label="Week dates" className="week-days">{Array.from({length:7},(_,i)=>{
 const day=interval(start,'Day',i)[0],count=list.filter(x=>x.date===day).length;
 return <button key={day} aria-label={label(day)+', '+count+' scheduled'} aria-current={day===iso(new Date(),zone)?'date':undefined} onClick={()=>{setDate(day);setView('Day')}}>
 <small>{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]}</small><strong>{Number(day.slice(-2))}</strong>
 <span aria-hidden>{count||''}</span></button>})}</nav>}</>}
 {page==='links'&&<p>Connect people, goals, documents, assets and payments. Give each connection a name you’ll recognize.</p>}
 <section>{list.length===0&&<article className="life-empty">{cash?<Wallet/>:plan?<CalendarDays/>:<Link2/>}<h2>{term?'No matches':plan?'Nothing scheduled for this period':cash?'Start with a holding or loan':'Create your first connection'}</h2>{!term&&<button onClick={()=>open()}><Plus size={16}/>{plan?'Schedule something':cash?'Add a holding':'Connect records'}</button>}</article>}
 {list.map(x=>{const r='r'in x?x.r:null;
 return <button key={x.id} className="life-row" onClick={()=>{'e'in x?edit(x.e):open(x.r)}}>
 <span><small>{x.kind} {x.date&&' · '+label(x.date)} {r?.done&&' · Completed'}</small><strong>{x.title}</strong>
 {r&&r.refs.length>0&&<small><Link2 size={13}/> {r.refs.map(title).join(' · ')}</small>}
 {r?.kind==='card'&&<small>{r.channel} •••• {r.last4} · {r.status}</small>}
 {r?.kind==='saving'&&r.target>0&&<progress value={r.amount} max={r.target}/>}</span>
 {r&&financial.includes(r.kind)&&<b>{format(r.amount,r.currency)}{r.target>0&&<small>of {format(r.target,r.currency)}</small>}</b>}
 <ArrowUpRight size={16}/></button>})}</section>
 <dialog ref={ref} onCancel={e=>{e.preventDefault();if(!busy)set(null)}} aria-label="Edit life record">
 {draft&&<form key={draft.id} onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);
 const read=(name:string)=>Math.round(Number(f.get(name))*(draft.currency==='TND'?1000:100));
 const item={...draft,amount:read('amount'),target:read('target')};
 if(item.kind==='link'&&item.refs.length<2)return warn('Choose at least two records.');
 if(item.kind==='card'&&rows.some(r=>r.kind==='card'&&r.id!==item.id&&r.last4===item.last4&&r.channel===item.channel))return warn('Update the existing card instead.');
 save([...rows.filter(r=>r.id!==draft.id),item])}}>
 <header><h2>{names[draft.kind]}</h2><button type="button" disabled={busy} aria-label="Close" onClick={()=>set(null)}><X size={17}/></button></header>
 <fieldset disabled={busy}>
 <label>Type<select disabled={rows.some(r=>r.id===draft.id)} value={draft.kind} onChange={e=>patch({kind:e.target.value as Item['kind']})}>{choices.map(c=><option value={c} key={c}>{names[c as Item['kind']]}</option>)}</select></label>
 <label>Name<input required autoFocus maxLength={160} value={draft.title} onChange={e=>patch({title:e.target.value})}/></label>
 <label>{plan?'Scheduled date':'As of'}<input required={plan} type="date" value={draft.date} onChange={e=>patch({date:e.target.value})}/></label>
 {plan&&<label><input type="checkbox" checked={draft.done} onChange={e=>patch({done:e.target.checked})}/> Completed</label>}
 {financial.includes(draft.kind)&&['amount',...(draft.kind==='asset'?[]:['target'])].map(k=><label key={k}>{k==='amount'?(draft.kind==='debt'?'Remaining principal':'Current value'):draft.kind==='saving'?'Savings target':draft.kind==='debt'?'Original loan':'Cost basis'} · {draft.currency}<input name={k} required type="number" min="0" step={draft.currency==='TND'?'.001':'.01'} defaultValue={(k==='amount'?draft.amount:draft.target)/(draft.currency==='TND'?1000:100)}/></label>)}
 {draft.kind==='card'&&<><label>Last four digits<input required inputMode="numeric" pattern="[0-9]{4}" maxLength={4} value={draft.last4} onChange={e=>patch({last4:e.target.value})}/></label>
 <label>Card type<select value={draft.channel} onChange={e=>patch({channel:e.target.value as Item['channel']})}><option value="debit">Debit</option><option value="credit">Credit</option></select></label>
 <label>Status<select value={draft.status} onChange={e=>patch({status:e.target.value as Item['status']})}>{['Active','Replaced','Expired','Cancelled'].map(s=><option key={s}>{s}</option>)}</select></label></>}
 <label>Notes<textarea maxLength={2500} value={draft.notes} onChange={e=>patch({notes:e.target.value})}/></label>
 <label>Related records<input type="search" placeholder="Find by name or type" value={query} onChange={e=>find(e.target.value)}/></label>
 {draft.refs.map(id=><button type="button" key={id} onClick={()=>patch({refs:draft.refs.filter(x=>x!==id)})}>{title(id)} ×</button>)}
 {query&&catalog.filter(x=>x.id!==draft.id&&!draft.refs.includes(x.id)&&(x.kind+' '+x.title).toLowerCase().includes(query.toLowerCase())).slice(0,8).map(x=><button type="button" key={x.id} onClick={()=>{patch({refs:[...draft.refs,x.id]});find('')}}>+ {x.kind} · {x.title}</button>)}
 </fieldset>
 {error&&<p role="alert">{error}</p>}
 <header><button className="primary" disabled={busy}>{busy?'Saving…':'Save record'}</button>
 {rows.some(r=>r.id===draft.id)&&<button type="button" disabled={busy} onClick={()=>{if(rows.some(r=>r.refs.includes(draft.id)))return warn('Remove incoming links first.');if(confirm('Delete this record?'))save(rows.filter(r=>r.id!==draft.id))}}>Delete</button>}</header>
 </form>}</dialog></div>
}
export function Upcoming({data,zone,go}:{data:Life;zone:string;go:(date:string)=>void}){
 const today=iso(new Date(),zone);
 const items=data.records.filter(r=>groups.planner.includes(r.kind)&&!r.done&&r.date).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
 if(!items.length)return null;
 return <div className="life"><section aria-label="Next plans">
 {items.map(r=><button key={r.id} className="life-row" onClick={()=>go(r.date)}>
 <span><small>{r.date<today?'Overdue':r.date===today?'Today':names[r.kind]} · {label(r.date)}</small>
 <strong>{r.title}</strong></span><ArrowUpRight size={16}/></button>)}</section></div>;
}