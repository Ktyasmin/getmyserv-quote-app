"use client";
import { useEffect, useState } from "react";
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const CATEGORIES=["Cleaning","Plumbing","Electrical","Painting","Moving","AC Repair","Other"];
type Quote={id:number;providerName:string;priceAed:number;message:string};
type Req={id:number;title:string;category:string;budgetAed:number;city:string;details:string;quoteCount:number;quotes:Quote[]};
export default function Home(){
 const [requests,setRequests]=useState<Req[]>([]);
 const [filter,setFilter]=useState("All");
 const [msg,setMsg]=useState(""); const [errors,setErrors]=useState<Record<string,string>>({});
 async function load(cat=filter){
   const r=await fetch(`${API}/api/requests${cat!=="All"?`?category=${encodeURIComponent(cat)}`:""}`);
   const d=await r.json(); setRequests(d.requests||[]);
 }
 useEffect(()=>{load("All").catch(()=>setMsg("API is not running. Start it with npm run dev."))},[]);
 async function submit(e:React.FormEvent<HTMLFormElement>){
   e.preventDefault(); setErrors({}); setMsg("");
   const f=new FormData(e.currentTarget);
   const body=Object.fromEntries(f.entries());
   const r=await fetch(`${API}/api/requests`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
   const d=await r.json();
   if(!r.ok){setErrors(d.errors||{}); return;}
   setMsg("✅ Request posted! Providers can now send quotes."); e.currentTarget.reset(); load();
 }
 const field=(name:string,label:string,type="text")=>(
   <div><label>{label}</label><input name={name} type={type}/>{errors[name]&&<div className="error">{errors[name]}</div>}</div>
 );
 return <main>
  <section className="hero"><h1>Request a Quote</h1><p>Tell us what you need. Local providers send prices, you choose.</p></section>
  <div className="grid">
   <section className="card"><h2>New request</h2>
    <form onSubmit={submit}>
     {field("title","Title (e.g. Deep cleaning for 2BHK)")}
     <label>Category</label><select name="category">{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select>
     {errors.category&&<div className="error">{errors.category}</div>}
     {field("budgetAed","Budget (AED)","number")}
     {field("city","City")}
     {field("name","Your name")}{field("email","Email","email")}{field("phone","Phone")}
     <label>Details</label><textarea name="details" rows={3}/>
     <button type="submit">Post request</button>
     {msg&&<p className="success">{msg}</p>}
    </form>
   </section>
   <section className="card"><h2>Requests ({requests.length})</h2>
    <label>Filter by category</label>
    <select value={filter} onChange={e=>{setFilter(e.target.value);load(e.target.value)}}>
      <option>All</option>{CATEGORIES.map(c=><option key={c}>{c}</option>)}
    </select>
    {requests.map(r=><article className="request" key={r.id}>
      <strong>{r.title}</strong> <span className="badge">{r.category}</span>
      <div>{r.city} · Budget {r.budgetAed} AED · <b>{r.quoteCount} quote{r.quoteCount===1?"":"s"}</b></div>
      {r.details&&<div>{r.details}</div>}
      {r.quotes?.map(q=><div key={q.id}>💬 {q.providerName}: {q.priceAed} AED {q.message&&`— ${q.message}`}</div>)}
    </article>)}
    {requests.length===0&&<p>No requests in this category yet.</p>}
   </section>
  </div>
 </main>;
}
