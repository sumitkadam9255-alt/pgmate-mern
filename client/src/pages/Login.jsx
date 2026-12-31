import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Login(){
 const {login}=useAuth(),nav=useNavigate(),[form,setForm]=useState({email:"",password:""}),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 async function submit(e){e.preventDefault();setBusy(true);setError("");try{await login(form);nav("/dashboard");}catch(err){setError(err.response?.data?.message||"Could not log in. Check your API and database.");}finally{setBusy(false);}}
 return <main className="auth-page"><section className="auth-card"><div className="eyebrow">WELCOME BACK</div><h1>Good to see <em>you.</em></h1><p>Log in to manage your saved stays and enquiries.</p>{error&&<div className="error-box">{error}</div>}<form onSubmit={submit}><label>Email address<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></label><label>Password<input type="password" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Your password"/></label><button className="btn btn-primary full" disabled={busy}>{busy?"Logging in…":"Log in →"}</button></form><p className="auth-foot">New to PGMate? <Link to="/register">Create an account</Link></p></section></main>;
}
