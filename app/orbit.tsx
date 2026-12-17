import {useState} from 'react';
import {Compass,Wallet,Users,ArrowUpRight,Sparkles,Pause,Play} from 'lucide-react';
import Brand from './brand';
import AtlasParticles from './atlas-particles';
const paths=[
 {name:'Planning',icon:Compass,links:[['Life planner','planner'],['Tasks','task'],['Goals','goal'],['Journal','note']]},
 {name:'Finance',icon:Wallet,links:[['Overview','transaction'],['Cards & activity','transaction','ledger'],['Wealth','wealth'],['Guardian','guardian']]},
 {name:'Personal',icon:Users,links:[['Connections','person'],['Linked records','links'],['Memory','memory'],['Documents','document']]}
];
export default function Orbit({navigate}:{navigate:(p:string,tab?:string)=>void}){
 const [active,pick]=useState(1),[still,stop]=useState(false);
 const links=paths[active].links;
 const y=20+active*30;
 return <section className={'orbit-map '+(still?'still':'')} aria-label="Explore Atlas">
 <header><span>Life map</span><button aria-label={still?'Resume motion':'Pause motion'} onClick={()=>stop(!still)}>{still?<Play size={14}/>:<Pause size={14}/>}</button></header>
 <div className="orbit-field">
 <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
 {paths.map((p,i)=><path key={p.name} className={active===i?'lit':''} d={'M16 50 C30 50 26 '+(20+i*30)+' 39 '+(20+i*30)}/>)}
 {links.map(([label],i)=>{const line='M59 '+y+' C68 '+y+' 67 '+(14+i*24)+' 76 '+(14+i*24);
 return <g key={label}><path className="lit" d={line}/><path className="pulse" pathLength={100} style={{animationDelay:i*-.8+'s'}} d={line}/></g>})}
 </svg>
 <div className="orbit-core">{!still&&<AtlasParticles/>}<Brand/></div>
 <div className="orbit-modes">{paths.map(({name,icon:Icon},i)=><button key={name} aria-pressed={active===i} onClick={()=>pick(i)}><Icon size={16}/>{name}</button>)}</div>
 <div className="orbit-links" key={active}>{links.map(([label,page,tab])=><button key={label} onClick={()=>navigate(page,tab)}>{label}<ArrowUpRight size={13}/></button>)}</div>
 </div>
 <button className="ask-orbit" onClick={()=>navigate('assistant')}><Sparkles size={15}/> Open Assistant <ArrowUpRight size={14}/></button>
 </section>
}