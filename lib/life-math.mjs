export function wealth(rows,currency){
 const sum=kind=>rows.filter(r=>r.kind===kind&&r.currency===currency).reduce((n,r)=>n+r.amount,0);
 const asset=sum('asset'),investment=sum('investment'),debt=sum('debt');
 return {asset,investment,debt,net:asset+investment-debt};
}
export function interval(date,view,offset=0){
 const d=new Date(date+'T00:00:00Z');
 if(view==='Year')d.setUTCMonth(0,1);
 if(view==='Month')d.setUTCDate(1);
 if(view==='Week')d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
 function shift(n){
  if(view==='Year')d.setUTCFullYear(d.getUTCFullYear()+n);
  else if(view==='Month')d.setUTCMonth(d.getUTCMonth()+n);
  else d.setUTCDate(d.getUTCDate()+n*(view==='Week'?7:1));
  return d.toISOString().slice(0,10);
 }
 return [shift(offset),shift(1)];
}