import { Link, Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import PGDetails from "./pages/PGDetails";
import Dashboard from "./pages/Dashboard";
import Admin from "./pages/Admin";
import { useAuth } from "./context/AuthContext";

function Protected({children}) { const {user,loading}=useAuth(); if(loading) return <div className="page-loading">Loading your space…</div>; return user?children:<Navigate to="/login" replace/>; }
export default function App(){
 return <><Navbar/><Routes>
  <Route path="/" element={<Home/>}/><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/>
  <Route path="/pg/:id" element={<PGDetails/>}/><Route path="/dashboard" element={<Protected><Dashboard/></Protected>}/><Route path="/admin" element={<Protected><Admin/></Protected>}/>
  <Route path="*" element={<main className="container not-found"><h2>Page not found</h2><Link className="btn btn-primary" to="/">Back home</Link></main>}/>
 </Routes><footer className="footer"><div><Link className="brand" to="/"><span className="brand-mark">P</span><span>PG<span className="brand-accent">Mate</span></span></Link><p>Find a stay that fits your life. Feel at home, wherever you go.</p></div><div><b>Explore</b><Link to="/#listings">Find a PG</Link><Link to="/#how">How it works</Link></div><div><b>For residents</b><Link to="/register">Create account</Link><Link to="/login">Log in</Link></div><div><b>For owners</b><Link to="/register">Create owner account</Link><small>List your property from your dashboard.</small></div><div className="footer-bottom">© 2026 PGMate · Demo project. Verify property details directly before booking.</div></footer></>;
}
