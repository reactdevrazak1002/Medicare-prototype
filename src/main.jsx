import {LayoutDashboard,ReceiptText,Pill,Truck,History,RotateCcw,Cross} from 'lucide-react';
import {createRoot} from 'react-dom/client';import {Provider} from 'react-redux';
import {HashRouter,Routes,Route,NavLink} from 'react-router-dom';
import {store,reset} from './store';import {Overview,Medicines,Purchases,Sales} from './pages';import Billing from './Billing';import './index.css';
const pages=[['/','Overview',Overview,LayoutDashboard],['/billing','Billing',Billing,ReceiptText],['/medicines','Medicines',Medicines,Pill],['/purchases','Purchases',Purchases,Truck],['/sales','Sales',Sales,History]];
createRoot(document.getElementById('root')).render(<Provider store={store}><HashRouter><div className="md:flex min-h-screen">
 <aside className="noprint bg-[#0b1f4b] text-blue-100 md:w-64 md:h-screen md:sticky md:top-0 p-4 flex md:flex-col gap-1.5 overflow-x-auto shrink-0">
  <div className="flex items-center gap-3 mr-3 md:mb-8"><span className="bg-emerald-500 text-white p-2 rounded-xl"><Cross size={22}/></span><div className="hidden md:block"><b className="text-white text-lg">MediCare</b><p className="text-xs text-blue-300">Smarter Pharmacy. Simpler Management.</p></div></div>
  {pages.map(([p,n,,I])=><NavLink key={p} to={p} className={({isActive})=>'flex items-center gap-3 px-3.5 py-3 rounded-xl font-semibold '+(isActive?'bg-blue-600 text-white':'hover:bg-white/10')}><I size={19}/>{n}</NavLink>)}
  <button className="md:mt-auto flex items-center gap-2 px-3 py-2 whitespace-nowrap cursor-pointer" onClick={()=>confirm('Restore the original sample data?')&&store.dispatch(reset())}><RotateCcw size={16}/>Reset demo data</button></aside>
 <main className="flex-1 min-w-0"><header className="noprint bg-white border-b border-slate-200 px-6 py-3 flex justify-between items-center gap-3"><div><b className="text-slate-900">ABC Medicals</b><p className="text-xs text-slate-500">Tirunelveli (fictional demo shop)</p></div>
  <span className="text-xs font-semibold bg-amber-100 text-amber-800 rounded-full px-3 py-1.5">DEMO MODE: Sample data, 22 Dec 2026</span></header><div className="p-4 md:p-6">
  <Routes>{pages.map(([p,n,C])=><Route key={p} path={p} element={<><h1 className="noprint mb-4">{n}</h1><C/></>}/>)}</Routes></div></main></div></HashRouter></Provider>);
