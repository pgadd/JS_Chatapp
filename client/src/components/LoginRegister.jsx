import { useState } from "react";
import axios from "axios";

export default function LoginRegister({ onAuth }) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  const submit = async () => {
    setErr("");
    try {
      const url = `http://localhost:3000/api/auth/${isRegister ? "register" : "login"}`;
      const res = await axios.post(url, { username, password });
      onAuth(res.data.user, res.data.token);
    } catch (e) {
      setErr(e.response?.data || "Error");
    }
  };

  return (
    <div style={{width:360, padding:20, border:"1px solid #ddd", borderRadius:8}}>
      <h2>{isRegister ? "Register" : "Login"}</h2>
      <div style={{marginTop:8}}>
        <input placeholder="username" value={username} onChange={e=>setUsername(e.target.value)} style={{width:'100%'}} />
      </div>
      <div style={{marginTop:8}}>
        <input placeholder="password" value={password} onChange={e=>setPassword(e.target.value)} type="password" style={{width:'100%'}} />
      </div>
      {err && <div style={{color:'red', marginTop:8}}>{err}</div>}
      <div style={{display:'flex', gap:8, marginTop:12}}>
        <button onClick={submit}>{isRegister ? "Register" : "Login"}</button>
        <button onClick={()=>setIsRegister(!isRegister)}>{isRegister ? "Switch to Login" : "Switch to Register"}</button>
      </div>
    </div>
  );
}
