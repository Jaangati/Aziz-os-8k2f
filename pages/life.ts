import {z} from 'zod';
import {supabase} from './client';
export const names={asset:'Asset',investment:'Investment',debt:'Debt',saving:'Savings goal',event:'Plan',renewal:'Renewal',health:'Health',link:'Relationship',card:'Card'};
const minor=z.number().int().min(0).max(999999999999);
const item=z.object({
 id:z.string().uuid(),kind:z.enum(['asset','investment','debt','saving','event','renewal','health','link','card']),
 title:z.string().trim().min(1).max(160),notes:z.string().max(2500),date:z.union([z.iso.date(),z.literal('')]),
 amount:minor,target:minor,currency:z.enum(['QAR','USD','EUR','TND']),
 refs:z.array(z.string().uuid()).max(100),done:z.boolean(),last4:z.string().regex(/^(\d{4})?$/),
 status:z.enum(['Active','Replaced','Expired','Cancelled']),channel:z.enum(['debit','credit'])
}).refine(x=>!x.refs.includes(x.id)&& (x.kind!=='card'||!!x.last4) && (x.kind!=='link'||x.refs.length>=2));
export const records=z.array(item).max(5000).refine(a=>new Set(a.map(x=>x.id)).size===a.length);
export type Item=z.infer<typeof item>;
export type Life={revision:number,records:Item[]};
export async function life(current?:Life,items?:Item[]):Promise<Life>{
 const {data,error}=await supabase.rpc('atlas_life',current?{expected:current.revision,items:records.parse(items)}:{});
 if(error)throw Error(error.code==='40001'?'Another device saved changes. Refresh and retry.':'Life records unavailable. Check your connection and sign-in.');
 return z.object({records,revision:z.number().int().nonnegative()}).parse(data);
}
export async function restoreLife(items:unknown){
 const incoming=records.parse(items), existing=await life();
 const ids=new Set(existing.records.map(i=>i.id));
 const missing=incoming.filter(i=>!ids.has(i.id));
 if(missing.length)await life(existing,[...existing.records,...missing]);
}