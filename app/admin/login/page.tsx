"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
export default function AdminLogin() {
  const router = useRouter(); const [email,setEmail]=useState("pmshoesorders@gmail.com"); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(!supabase){setError("Store setup is incomplete. Add Supabase settings first.");return;}setBusy(true);setError("");const {error}=await supabase.auth.signInWithPassword({email,password});setBusy(false);if(error){setError("Login failed. Please check your email and password.");return;}router.push("/admin");}
  return <main className="loginPage"><a className="logo" href="/">P<span>&amp;</span>M<small>SHOES</small></a><section className="loginCard"><p className="eyebrow">PRIVATE ACCESS</p><h1>Owner login.</h1><p className="muted">Sign in to manage your store.</p><form onSubmit={submit}><label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label><button className="button full" disabled={busy}>{busy?"SIGNING IN...":"SIGN IN"}</button>{error&&<p className="error">{error}</p>}</form><a className="textLink" href="/">← Back to store</a></section></main>;
}
