import { Link, NavLink, useNavigate } from "react-router-dom";
import { Heart, Menu, UserRound, LogOut } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const {user,logout} = useAuth(); const [open,setOpen] = useState(false); const navigate=useNavigate();
  function signOut(){logout();setOpen(false);navigate("/");}
  return <header className="navbar">
    <Link className="brand" to="/"><span className="brand-mark">P</span><span>PG<span className="brand-accent">Mate</span></span></Link>
    <button className="mobile-menu" onClick={()=>setOpen(!open)} aria-label="Toggle menu"><Menu/></button>
    <nav className={open?"nav-links open":"nav-links"}>
      <NavLink to="/" onClick={()=>setOpen(false)}>Explore PGs</NavLink>
      <Link to="/#how" onClick={()=>setOpen(false)}>How it works</Link>
      {user && <NavLink to="/dashboard" onClick={()=>setOpen(false)}>Dashboard</NavLink>}
      {user?.role === "admin" && <NavLink to="/admin" onClick={()=>setOpen(false)}>Admin</NavLink>}
    </nav>
    <div className="nav-user">
      {user ? <><span className="welcome">Hi, {user.name.split(" ")[0]}</span><button className="icon-btn" title="Dashboard" onClick={()=>navigate("/dashboard")}><UserRound size={18}/></button><button className="icon-btn" title="Log out" onClick={signOut}><LogOut size={18}/></button></> :
      <><Link className="login-link" to="/login">Log in</Link><Link className="btn btn-dark btn-small" to="/register">Get started <span>↗</span></Link></>}
    </div>
  </header>;
}
