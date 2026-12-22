import {useState} from 'react';import {useSelector,useDispatch} from 'react-redux';
import {AreaChart,Area,PieChart,Pie,Cell,CartesianGrid,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts';
import {Link} from 'react-router-dom';import {IndianRupee,TrendingUp,ReceiptText,Package} from 'lucide-react';
import {rs,days,stock,addMed,addPurchase,TODAY} from './store';import {Table,csv} from './ui';
const colors=['#1d4ed8','#10b981','#f59e0b','#8b5cf6'];
export function Overview(){
 const s=useSelector(x=>x),[range,setR]=useState(30);
 const sales=s.sales.filter(x=>-days(x.date)<range),sum=f=>sales.reduce((a,x)=>a+f(x),0);
 const group=(rows,key,val)=>Object.entries(rows.reduce((o,r)=>(o[key(r)]=(o[key(r)]||0)+val(r),o),{})).map(([d,v])=>({d,v}));
 const trend=group([...sales].reverse(),x=>x.date.slice(8)+' Dec',x=>x.total/100);
 const pay=group(sales,x=>x.pay,x=>x.total/100),top=group(sales.flatMap(x=>x.lines),l=>l.name,l=>l.qty).sort((a,b)=>b.v-a.v).slice(0,5);
 const low=s.meds.filter(m=>stock(s,m.id)<m.min),exp=s.batches.filter(b=>b.qty&&days(b.exp)<=90);
 const kpi=[['Sales',rs(sum(x=>x.total)),IndianRupee,'bg-blue-100 text-blue-700'],['Gross profit',rs(sum(x=>x.total-x.tax-x.cost)),TrendingUp,'bg-emerald-100 text-emerald-700'],['Bills made',sales.length,ReceiptText,'bg-violet-100 text-violet-700'],['Stock value at cost',rs(s.batches.reduce((a,b)=>a+(days(b.exp)>=0?b.qty*b.cost:0),0)),Package,'bg-amber-100 text-amber-700']];
 return <div className="space-y-5">
  <div className="rounded-2xl bg-[#0b1f4b] text-white p-6 flex flex-wrap justify-between items-center gap-4"><div><p className="text-xl font-bold">Vanakkam! Here is your shop today.</p><p className="text-blue-200 mt-1">{low.length} medicines are low on stock and {exp.length} batches need an expiry check.</p></div>
   <Link to="/billing" className="bg-emerald-500 rounded-xl px-5 py-3 font-bold">Start new bill</Link></div>
  <select aria-label="Date range" value={range} onChange={e=>setR(+e.target.value)}><option value="1">Today</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option></select>
  <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">{kpi.map(([k,v,I,c])=><div className="card flex items-center gap-4" key={k}><span className={'p-3 rounded-2xl '+c}><I/></span><div><p className="text-sm text-slate-500">{k}</p><p className="text-2xl font-extrabold text-slate-900">{v}</p></div></div>)}</div>
  <div className="grid xl:grid-cols-3 gap-4"><div className="card xl:col-span-2"><h2>Sales trend (₹)</h2><ResponsiveContainer height={240}><AreaChart data={trend}><CartesianGrid vertical={false} stroke="#eef2f7"/><XAxis dataKey="d"/><YAxis/><Tooltip/><Area dataKey="v" name="Sales" type="monotone" stroke="#1d4ed8" strokeWidth={3} fill="#dbeafe"/></AreaChart></ResponsiveContainer></div>
   <div className="card"><h2>How customers paid</h2><ResponsiveContainer height={200}><PieChart><Pie data={pay} dataKey="v" nameKey="d" innerRadius={55} outerRadius={85} paddingAngle={3}>{pay.map((p,i)=><Cell key={p.d} fill={colors[i%4]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer>
    <div className="flex flex-wrap gap-3 justify-center text-sm">{pay.map((p,i)=><span key={p.d}><i className="inline-block size-2.5 rounded-full mr-1" style={{background:colors[i%4]}}/>{p.d}</span>)}</div></div></div>
  <div className="grid xl:grid-cols-3 gap-4"><div className="card"><h2>Top sellers (units)</h2>{top.map(t=><div key={t.d} className="mb-3 text-sm"><div className="flex justify-between"><span>{t.d}</span><b>{t.v}</b></div><div className="h-2 bg-slate-100 rounded-full mt-1"><div className="h-2 bg-blue-600 rounded-full" style={{width:t.v/top[0].v*100+'%'}}/></div></div>)}</div>
   <div className="card"><h2>Low stock</h2><Table head={['Medicine','Left']} rows={low.map(m=>[m.name,<b className="text-amber-600">{stock(s,m.id)}</b>])}/></div>
   <div className="card"><h2>Expiry alerts</h2><Table head={['Medicine','Status']} rows={exp.map(b=>[s.meds[b.med-1].name,<span className={'text-xs font-bold rounded-full px-2.5 py-1 '+(days(b.exp)<0?'bg-red-100 text-red-700':'bg-amber-100 text-amber-700')}>{days(b.exp)<0?'Expired':days(b.exp)+' days'}</span>])}/></div></div></div>;
}
export function Medicines(){
 const s=useSelector(x=>x),go=useDispatch(),[q,setQ]=useState('');
 const list=s.meds.filter(m=>(m.name+m.generic+m.cat).toLowerCase().includes(q.toLowerCase()));
 const save=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));if(!f.name.trim()||!f.generic.trim())return;go(addMed({...f,price:Math.round(f.price*100),gst:+f.gst,min:+f.min,rx:!!f.rx}));e.target.reset();};
 return <div className="space-y-4"><form onSubmit={save} className="card grid sm:grid-cols-4 gap-2">{[['name','Medicine name'],['generic','Generic name'],['cat','Category'],['price','Selling price ₹','number'],['min','Minimum stock','number']].map(([n,p,t])=><input key={n} name={n} placeholder={p} type={t||'text'} min="0" step="0.01" required/>)}
   <select name="gst"><option value="5">GST 5%</option><option value="18">GST 18%</option><option value="0">GST 0%</option></select><label><input type="checkbox" name="rx"/> Prescription needed</label><button className="btn">Save medicine</button></form>
  <div className="flex gap-2"><input className="flex-1" placeholder="Search medicines" value={q} onChange={e=>setQ(e.target.value)}/><button className="btn" onClick={()=>csv('medicines.csv',[['Name','Generic','Category','Stock'],...list.map(m=>[m.name,m.generic,m.cat,stock(s,m.id)])])}>Export CSV</button></div>
  <div className="card"><Table head={['Medicine','Generic','Category','Price','Stock','Batches (expiry: qty)']} rows={list.map(m=>[m.name,m.generic,m.cat,rs(m.price),stock(s,m.id),s.batches.filter(b=>b.med===m.id).map(b=>`${b.no} (${b.exp}: ${b.qty})`).join(', ')||'None'])}/></div></div>;
}
export function Purchases(){
 const s=useSelector(x=>x),go=useDispatch(),[msg,setMsg]=useState('');
 const save=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));f.batch=f.batch.trim().toUpperCase();f.inv=f.inv.trim();
  if(!f.batch||!f.inv||f.exp<=TODAY)return setMsg('Enter an invoice number, a batch number and a future expiry date.');
  if(s.batches.some(b=>b.no===f.batch)||s.purchases.some(p=>p.supplier===f.supplier&&p.inv.toLowerCase()===f.inv.toLowerCase()))return setMsg('That batch or supplier invoice is already recorded.');
  go(addPurchase({...f,med:+f.med,qty:+f.qty,cost:Math.round(f.cost*100),price:Math.round(f.price*100)}));e.target.reset();setMsg('Purchase saved and stock added.');};
 return <div className="space-y-4"><form onSubmit={save} className="card grid sm:grid-cols-4 gap-2">
   <select name="supplier">{['ABC Pharma Distributors','Tamil Nadu Medical Agencies','HealthCare Wholesale','Sri Lakshmi Pharma'].map(x=><option key={x}>{x}</option>)}</select>
   <select name="med">{s.meds.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select>
   <input name="inv" placeholder="Supplier invoice no." required/><input name="batch" placeholder="Batch no." required/><label>Expiry <input name="exp" type="date" required/></label>
   <input name="qty" type="number" min="1" step="1" placeholder="Quantity" required/><input name="cost" type="number" min="0.01" step="0.01" placeholder="Purchase price ₹" required/><input name="price" type="number" min="0.01" step="0.01" placeholder="Selling price ₹" required/>
   <button className="btn">Save purchase</button><p role="status" className="sm:col-span-3">{msg}</p></form>
  <div className="card"><Table head={['Invoice','Supplier','Batch','Qty','Total']} rows={s.purchases.map(p=>[p.inv,p.supplier,p.batch,p.qty,rs(p.total)])}/></div></div>;
}
export function Sales(){
 const s=useSelector(x=>x),[q,setQ]=useState(''),[v,setV]=useState(null);
 const list=s.sales.filter(x=>(x.no+x.customer+x.pay+x.date).toLowerCase().includes(q.toLowerCase()));
 return <div className="space-y-4"><div className="flex gap-2 noprint"><input className="flex-1" placeholder="Search invoice, customer, payment or date" value={q} onChange={e=>setQ(e.target.value)}/><button className="btn" onClick={()=>csv('sales.csv',[['Invoice','Date','Customer','Payment','Total'],...list.map(x=>[x.no,x.date,x.customer,x.pay,x.total/100])])}>Export CSV</button></div>
  {v&&<div className="card invoice"><h2>ABC Medicals (fictional demo shop)</h2><p>Tirunelveli, Tamil Nadu. Phone 9876543210</p><p>{v.no}, {v.date}. {v.customer}. Paid by {v.pay}.</p>
   <Table head={['Medicine','Batch','Expiry','Qty','Price','GST','Amount']} rows={v.lines.map(l=>[l.name,l.batch,l.exp,l.qty,rs(l.price),rs(l.tax),rs(l.total)])}/>
   <p>Discount {v.disc}%. GST included {rs(v.tax)}.</p><p className="text-xl font-semibold">Grand total {rs(v.total)}</p>
   <div className="noprint flex gap-2"><button className="btn" onClick={()=>window.print()}>Print or save as PDF</button><button onClick={()=>setV(null)}>Close</button></div></div>}
  <div className="card noprint"><Table head={['Invoice','Date','Customer','Payment','Total','']} rows={list.map(x=>[x.no,x.date,x.customer,x.pay,rs(x.total),<button className="btn" onClick={()=>setV(x)}>View</button>])}/></div></div>;
}
