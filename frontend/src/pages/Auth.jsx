import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, CalendarDays, Eye, EyeOff, LockKeyhole, Mail, Building2, Phone } from "lucide-react";

function AuthShell({ children, eyebrow, title, subtitle, footer }) {
  return <div className="min-h-screen bg-[#f7f8fc] lg:grid lg:grid-cols-[1.05fr_.95fr]">
    <section className="relative hidden overflow-hidden bg-[#111827] p-12 text-white lg:flex lg:flex-col lg:justify-between">
      <div className="absolute -right-32 -top-28 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl"/>
      <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl"/>
      <Link to="/" className="relative z-10 flex items-center gap-3"><div className="brand-mark"><CalendarDays size={20}/></div><span className="text-xl font-bold">gather<span className="text-violet-400">.</span></span></Link>
      <div className="relative z-10 max-w-lg"><span className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-violet-200">Events, made memorable</span><h1 className="mt-7 text-5xl font-bold leading-tight tracking-tight">Bring people together. <span className="text-violet-300">Make it matter.</span></h1><p className="mt-5 max-w-md text-base leading-7 text-slate-300">One simple workspace to create beautiful event pages, manage registrations and grow your community.</p><div className="mt-10 grid grid-cols-2 gap-3"><div className="rounded-2xl border border-white/10 bg-white/5 p-4"><p className="text-2xl font-bold">All-in-one</p><p className="mt-1 text-xs text-slate-400">Event management</p></div><div className="rounded-2xl border border-white/10 bg-white/5 p-4"><p className="text-2xl font-bold">Simple</p><p className="mt-1 text-xs text-slate-400">Attendee experience</p></div></div></div>
      <p className="relative z-10 text-xs text-slate-500">© 2026 Gather. All rights reserved.</p>
    </section>
    <section className="flex min-h-screen items-center justify-center px-5 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-10 flex items-center justify-center gap-2 lg:hidden"><div className="brand-mark"><CalendarDays size={18}/></div><span className="text-xl font-bold text-slate-900">gather<span className="text-violet-600">.</span></span></Link>
        <div className="mb-8"><p className="text-xs font-bold uppercase tracking-[.18em] text-violet-600">{eyebrow}</p><h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{title}</h2><p className="mt-2 text-sm leading-6 text-slate-500">{subtitle}</p></div>
        {children}
        <div className="mt-8 text-center text-xs text-slate-400">{footer}</div>
      </div>
    </section>
  </div>;
}

function TextField({label,icon:Icon,...props}) {
  return <label className="block"><span className="mb-2 block text-xs font-semibold text-slate-600">{label}</span><div className="relative"><Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input className="field pl-10" {...props}/></div></label>;
}

export function Login() {
  const [show,setShow]=useState(false);
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [error,setError]=useState("");
  const navigate=useNavigate();
  const submit=e=>{e.preventDefault();setError("");if(!email||!password){setError("Enter your email and password.");return;}localStorage.setItem("demo_session","true");navigate("/");};
  return <AuthShell eyebrow="Welcome back" title="Sign in to your workspace" subtitle="Enter your details to access your events and registrations." footer={<>Don't have an account? <Link className="font-semibold text-violet-700" to="/signup">Create an account</Link></>}>
    <form onSubmit={submit} className="space-y-5">
      <TextField label="Work email" icon={Mail} type="email" placeholder="you@organization.com" value={email} onChange={e=>setEmail(e.target.value)} required/>
      <label className="block"><span className="mb-2 block text-xs font-semibold text-slate-600">Password</span><div className="relative"><LockKeyhole size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input className="field pl-10 pr-11" type={show?"text":"password"} placeholder="Enter your password" value={password} onChange={e=>setPassword(e.target.value)} required/><button type="button" onClick={()=>setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">{show?<EyeOff size={16}/>:<Eye size={16}/>}</button></div></label>
      <div className="flex items-center justify-between"><label className="flex items-center gap-2 text-xs text-slate-500"><input type="checkbox"/>Remember me</label><button type="button" className="text-xs font-semibold text-violet-700">Forgot password?</button></div>
      {error&&<p className="text-xs text-rose-600">{error}</p>}
      <button className="primary-btn w-full justify-center py-3">Sign in <ArrowRight size={15}/></button>
      <p className="text-center text-[11px] leading-5 text-slate-400">Demo UI only. Authentication will be connected to FastAPI.</p>
    </form>
  </AuthShell>;
}

export function Signup() {
  const [show,setShow]=useState(false);
  const [form,setForm]=useState({organization:"",name:"",email:"",phone:"",password:"",description:""});
  const [error,setError]=useState("");
  const navigate=useNavigate();
  const update=(k,v)=>setForm(p=>({...p,[k]:v}));
  const submit=e=>{e.preventDefault();if(form.password.length<8){setError("Use a password with at least 8 characters.");return;}setError("");localStorage.setItem("demo_session","true");localStorage.setItem("demo_org",form.organization);navigate("/");};
  return <AuthShell eyebrow="Get started" title="Create your organization" subtitle="Set up your workspace and start creating events." footer={<>Already have an account? <Link className="font-semibold text-violet-700" to="/login">Sign in</Link></>}>
    <form onSubmit={submit} className="space-y-4">
      <TextField label="Organization name" icon={Building2} placeholder="Your organization" value={form.organization} onChange={e=>update("organization",e.target.value)} required/>
      <TextField label="Contact person" icon={Building2} placeholder="Full name" value={form.name} onChange={e=>update("name",e.target.value)} required/>
      <TextField label="Organization email" icon={Mail} type="email" placeholder="you@organization.com" value={form.email} onChange={e=>update("email",e.target.value)} required/>
      <TextField label="Phone number" icon={Phone} type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={e=>update("phone",e.target.value)} required/>
      <label className="block"><span className="mb-2 block text-xs font-semibold text-slate-600">Password</span><div className="relative"><LockKeyhole size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input className="field pl-10 pr-11" type={show?"text":"password"} placeholder="At least 8 characters" value={form.password} onChange={e=>update("password",e.target.value)} required/><button type="button" onClick={()=>setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">{show?<EyeOff size={16}/>:<Eye size={16}/>}</button></div></label>
      <label className="block"><span className="mb-2 block text-xs font-semibold text-slate-600">Organization description <span className="font-normal text-slate-400">(optional)</span></span><textarea className="field" rows="2" placeholder="Tell attendees about your organization..." value={form.description} onChange={e=>update("description",e.target.value)}/></label>
      {error&&<p className="text-xs text-rose-600">{error}</p>}
      <button className="primary-btn w-full justify-center py-3">Create workspace <ArrowRight size={15}/></button>
      <p className="text-center text-[11px] leading-5 text-slate-400">By creating an account, you agree to our Terms and Privacy Policy.</p>
    </form>
  </AuthShell>;
}
