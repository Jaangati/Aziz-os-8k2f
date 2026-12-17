import {useState,useEffect,type ReactNode} from 'react';
import {supabase} from './client';
function Code({id,done}:{id:string;done:()=>void}){
 const [error,set]=useState(''),[busy,wait]=useState(false);
 return <form onSubmit={async e=>{
  e.preventDefault();const code=String(new FormData(e.currentTarget).get('code'));wait(true);
  try{const result=await supabase.auth.mfa.challengeAndVerify({factorId:id,code});
   if(result.error)throw result.error;done();
  }catch{set('Check your authenticator and try the next code.')}finally{wait(false)}
 }}>
 <label className="field">Authenticator code<input name="code" autoComplete="one-time-code" inputMode="numeric" required pattern="[0-9]{6}" maxLength={6}/></label>
 {error&&<p role="alert">{error}</p>}<button className="button" disabled={busy}>Verify</button></form>;
}
export function Gate({children}:{children:ReactNode}){
 const [status,set]=useState('checking');
 useEffect(()=>{let active=true;
 async function check(){
 const {data,error}=await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
 if(error)throw error;
 if(data.nextLevel==='aal2'&&data.currentLevel!=='aal2'){
 const factors=await supabase.auth.mfa.listFactors();
 if(active)set(factors.data?.totp[0]?.id||'error');
 }else if(active)set('ready');
 }
 check().catch(()=>{if(active)set('error')});return()=>{active=false};
 },[]);
 if(status==='ready')return <>{children}</>;
 return <main className="atlas-login"><section className="panel"><h1>Verify access</h1>
 {status==='checking'?<p>Checking sign-in…</p>:status==='error'?<button className="button" onClick={()=>location.reload()}>Retry verification</button>:<Code id={status} done={()=>set('ready')}/>}
 <button className="text-button" onClick={()=>supabase.auth.signOut({scope:'local'})}>Sign out</button></section></main>;
}
export function FactorPanel(){
 const [qr,set]=useState<{id:string;image:string}|null>(null),[msg,show]=useState(''),[busy,wait]=useState(false);
 async function enroll(){
 wait(true);show('');
 try{
 const list=await supabase.auth.mfa.listFactors();if(list.error)throw list.error;
 if(list.data.totp.length>=2){show('Two authenticators are already enrolled.');return}
 const result=await supabase.auth.mfa.enroll({factorType:'totp',friendlyName:'Atlas '+crypto.randomUUID().slice(0,8)});
 if(result.error)throw result.error;
 set({id:result.data.id,image:result.data.totp.qr_code});
 }catch{show('Could not start enrollment. Check your session.')}finally{wait(false)}
 }
 return <section className="panel"><div className="panel-header"><h2>Two-step sign-in</h2></div><div className="panel-body">
 <p className="quiet">Keep a secure recovery copy of your authenticator. A password reset alone won’t replace a lost device.</p>
 {qr?<><img width="180" alt="Scan privately using your authenticator" src={qr.image}/><Code id={qr.id} done={()=>{set(null);show('Authenticator verified.')}}/>
 <button className="text-button" onClick={async()=>{const r=await supabase.auth.mfa.unenroll({factorId:qr.id});set(null);if(r.error)show('Could not clear pending enrollment.')}}>Cancel setup</button></>:<button className="button secondary" disabled={busy} onClick={enroll}>Add authenticator</button>}
 <p role="status">{msg}</p></div></section>;
}