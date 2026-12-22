import {configureStore,createSlice} from '@reduxjs/toolkit';
export const TODAY='2026-12-22';
export const rs=p=>'₹'+(p/100).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
export const days=d=>Math.round((new Date(d)-new Date(TODAY))/864e5);
export const stock=(s,id)=>s.batches.filter(b=>b.med===id&&days(b.exp)>=0).reduce((a,b)=>a+b.qty,0);
// name|generic|category|GST|price ₹|Rx
const raw=`Dolo 650|Paracetamol|Tablets|5|30|0
Crocin Advance|Paracetamol|Tablets|5|22|0
Cetirizine 10|Cetirizine|Tablets|5|18|0
Pantop 40|Pantoprazole|Tablets|5|95|1
Omez 20|Omeprazole|Capsules|5|60|1
Vitamin C 500|Ascorbic acid|Vitamins|5|45|0
ORS Sachet|Oral rehydration salts|Supplements|5|21|0
Cough Syrup 100ml|Dextromethorphan|Syrups|5|110|0
Antiseptic Cream|Povidone iodine|Creams|5|75|0
Amoxicillin 500|Amoxicillin|Capsules|5|85|1
Eye Lubricant|Carboxymethylcellulose|Eye Drops|5|140|0
Cotton Roll|Absorbent cotton|Surgical|5|65|0
Digital Thermometer|Thermometer|Devices|5|220|0
Hand Sanitiser|Alcohol gel|Personal Care|18|90|0`;
// Cart items are {med,qty}. Stock is taken from the earliest-expiry batch first.
export function allocate(s,items,disc=0){
 const lines=[];
 for(const {med,qty} of items){const m=s.meds.find(x=>x.id===med);let left=qty;
  for(const b of s.batches.filter(b=>b.med===med&&b.qty>0&&days(b.exp)>=0).sort((a,b)=>a.exp.localeCompare(b.exp))){
   const q=Math.min(left,b.qty);if(!q)break;left-=q;
   const total=Math.round(b.price*q*(100-disc)/100),tax=Math.round(total*m.gst/(100+m.gst));
   lines.push({med,name:m.name,batch:b.no,exp:b.exp,qty:q,price:b.price,cost:b.cost*q,total,tax});}
  if(left)return null;}
 return lines;
}
function sell(s,{id,items,disc,customer,pay,date=TODAY}){
 if(s.sales.some(x=>x.id===id)||!items.length)return;
 const lines=allocate(s,items,disc);if(!lines)return;
 const no='INV-'+(1001+s.sales.length);
 lines.forEach(l=>{s.batches.find(b=>b.no===l.batch).qty-=l.qty;s.moves.unshift({date,type:'Sale',batch:l.batch,qty:-l.qty,ref:no});});
 const sum=k=>lines.reduce((a,l)=>a+l[k],0);
 s.sales.unshift({id,no,date,customer,pay,disc,lines,total:sum('total'),tax:sum('tax'),cost:sum('cost')});
}
function buy(s,p){
 if(s.purchases.some(x=>x.supplier===p.supplier&&x.inv.toLowerCase()===p.inv.toLowerCase())||s.batches.some(b=>b.no===p.batch))return;
 s.batches.push({no:p.batch,med:p.med,exp:p.exp,qty:p.qty,cost:p.cost,price:p.price});
 s.purchases.unshift({...p,total:p.cost*p.qty});
 s.moves.unshift({date:TODAY,type:'Purchase',batch:p.batch,qty:p.qty,ref:p.inv});
}
function seed(){
 const s={meds:[],batches:[],moves:[],sales:[],purchases:[]};
 raw.split('\n').forEach((r,i)=>{const[name,generic,cat,gst,pr,rx]=r.split('|'),price=pr*100,cost=Math.round(price*.65),id=i+1;
  s.meds.push({id,name,generic,cat,gst:+gst,rx:rx==='1',min:20,price});
  const add=(no,exp,qty,c=cost,p=price)=>{s.batches.push({no,med:id,exp,qty,cost:c,price:p});s.moves.push({date:'2026-12-01',type:'Opening',batch:no,qty,ref:'Opening stock'});};
  if(!i){add('DOL001','2027-01-31',50,1800,3000);add('DOL002','2027-06-30',100,2000,3200);}
  else add('B'+(100+id),['2027-02-15','2027-09-30','2027-04-30','2028-01-31','2027-03-15','2026-11-30'][i%6],i%5===2?14:60);});
 const names=['Arun Kumar','Priya','Mohamed Ibrahim','Suresh','Lakshmi'];
 for(let i=0;i<30;i++)sell(s,{id:'seed'+i,date:'2026-12-'+String(Math.min(22,i*3/4+1|0)).padStart(2,'0'),
  items:[{med:[1,2,3,7,9,11][i%6],qty:1+i%3}],disc:0,customer:names[i%5],pay:['Cash','UPI','Card'][i%3]});
 return s;
}
const KEY='medicare-v1';
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch{return null}};
const slice=createSlice({name:'shop',initialState:load()||seed(),reducers:{
 completeSale:(s,a)=>sell(s,a.payload),addPurchase:(s,a)=>buy(s,a.payload),
 addMed:(s,a)=>{s.meds.push({...a.payload,id:s.meds.length+1})},reset:()=>seed()}});
export const{completeSale,addPurchase,addMed,reset}=slice.actions;
export const store=configureStore({reducer:slice.reducer});
store.subscribe(()=>{try{localStorage.setItem(KEY,JSON.stringify(store.getState()))}catch{}});
