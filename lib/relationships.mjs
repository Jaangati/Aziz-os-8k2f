// Input must be a single authenticated owner's snapshot. Never join on names or card digits.
export function relationships(entries){
  const index=new Map(entries.map(e=>[e.id,e]));
  const edges=new Map(), unresolved=[];
  function link(from,to,kind,targets){
    if(!to)return;
    if(from===to||!targets.includes(index.get(to)?.kind)){
      unresolved.push({from,to,kind});return;
    }
    const ends=kind==='receipt'?[from,to].sort():[from,to];
    edges.set(JSON.stringify([kind,...ends]),{from:ends[0],to:ends[1],kind});
  }
  for(const {kind,id,data} of entries){
    if(kind==='receipt')link(id,data.transaction_id,'receipt',['transaction']);
    if(kind==='transaction')link(id,data.receipt_id,'receipt',['receipt']);
    if(kind==='person'&&Array.isArray(data.introduced_by))
      for(const other of data.introduced_by)link(id,other,'introduction',['person']);
  }
  return {edges:[...edges.values()],unresolved};
}