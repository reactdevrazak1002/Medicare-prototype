export function Table({head,rows}){return rows.length?<table><thead><tr>{head.map(h=><th key={h}>{h}</th>)}</tr></thead>
<tbody>{rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j}>{c}</td>)}</tr>)}</tbody></table>:<p className="text-slate-500 py-4">No records found.</p>}
export function csv(name,rows){const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(v=>`"${String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')}"`).join(',')).join('\n')],{type:'text/csv'}));
 a.download=name;a.click();}
