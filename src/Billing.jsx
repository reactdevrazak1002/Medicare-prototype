import {useState} from 'react';import {useSelector,useDispatch} from 'react-redux';
import {allocate,completeSale,rs,stock} from './store';
const uid=()=>Date.now()+'-'+Math.random();
export default function Billing(){
 const s=useSelector(x=>x),go=useDispatch();
 const[q,setQ]=useState(''),[cart,setCart]=useState([]),[disc,setDisc]=useState(0),[cust,setCust]=useState(''),[pay,setPay]=useState('Cash'),[ok,setOk]=useState(false),[id,setId]=useState(uid),[msg,setMsg]=useState('');
 const lines=allocate(s,cart,disc)||[],total=lines.reduce((a,l)=>a+l.total,0),tax=lines.reduce((a,l)=>a+l.tax,0);
 const rx=cart.some(c=>s.meds.find(m=>m.id===c.med).rx);
 const set=(med,qty)=>{setMsg('');setOk(false);if(qty>stock(s,med))return setMsg('Not enough saleable stock.');
  setCart(qty<1?cart.filter(c=>c.med!==med):cart.some(c=>c.med===med)?cart.map(c=>c.med===med?{med,qty}:c):[...cart,{med,qty}]);};
 const done=()=>{go(completeSale({id,items:cart,disc,customer:cust.trim()||'Walk-in customer',pay}));setCart([]);setDisc(0);setCust('');setOk(false);setId(uid());setMsg('Sale completed. Open Sales to print the invoice.');};
 return <div className="grid lg:grid-cols-[3fr_2fr] gap-4 items-start">
  <section className="card"><input className="w-full mb-3" autoFocus placeholder="Search medicine or generic name" value={q} onChange={e=>setQ(e.target.value)}/>
   <div className="max-h-[65vh] overflow-auto grid sm:grid-cols-2 xl:grid-cols-3 gap-3 p-1">{s.meds.filter(m=>(m.name+m.generic).toLowerCase().includes(q.toLowerCase())).map(m=>{const n=stock(s,m.id),c=cart.find(c=>c.med===m.id);
    return <button key={m.id} disabled={!n} onClick={()=>set(m.id,(c?.qty||0)+1)} className={'text-left border rounded-2xl p-3 cursor-pointer hover:border-blue-500 disabled:opacity-50 '+(c?'border-blue-600 bg-blue-50':'border-slate-200')}>
     <b className="block text-slate-900">{m.name}</b><span className="block text-xs text-slate-500 truncate">{m.generic}</span><span className="block text-lg font-extrabold text-blue-700 mt-2">{rs(m.price)}</span>
     <span className={'text-xs font-semibold '+(!n?'text-red-600':n<m.min?'text-amber-600':'text-emerald-600')}>{n?n+' in stock':'Unavailable'}{m.rx&&', Rx'}</span></button>})}</div></section>
  <section className="card space-y-3"><h2>Current bill</h2>{!cart.length&&<p className="text-center text-slate-400 py-8 border-2 border-dashed rounded-xl">Tap a medicine to add it</p>}
   {cart.map(c=><div key={c.med} className="border-b pb-2"><div className="flex justify-between gap-2"><b>{s.meds.find(m=>m.id===c.med).name}</b>
     <span><button className="btn" aria-label="Less" onClick={()=>set(c.med,c.qty-1)}>−</button> {c.qty} <button className="btn" aria-label="More" onClick={()=>set(c.med,c.qty+1)}>+</button></span></div>
     {lines.filter(l=>l.med===c.med).map(l=><div key={l.batch} className="text-sm text-slate-500">Batch {l.batch}, expires {l.exp}: {l.qty} × {rs(l.price)}</div>)}</div>)}
   <div className="grid grid-cols-2 gap-2"><input placeholder="Customer name" value={cust} onChange={e=>setCust(e.target.value)}/>
    <select value={pay} onChange={e=>setPay(e.target.value)}>{['Cash','UPI','Card','Bank Transfer'].map(p=><option key={p}>{p}</option>)}</select>
    <label className="col-span-2">Bill discount % <input type="number" min="0" max="20" value={disc} onChange={e=>setDisc(Math.min(20,Math.max(0,+e.target.value)))}/></label></div>
   {rx&&<label className="block text-orange-700"><input type="checkbox" checked={ok} onChange={e=>setOk(e.target.checked)}/> Pharmacist has checked the prescription (demo)</label>}
   <p>GST included: {rs(tax)}</p><p className="text-3xl font-extrabold text-white bg-[#0b1f4b] rounded-2xl p-4">Total {rs(total)}</p>
   <button className="btn w-full py-3 !bg-emerald-600" disabled={!cart.length||(rx&&!ok)} onClick={done}>Complete sale</button>
   {cart.length>0&&<button onClick={()=>setCart([])}>Clear bill</button>}<p role="status" className="text-blue-900">{msg}</p></section></div>;
}
