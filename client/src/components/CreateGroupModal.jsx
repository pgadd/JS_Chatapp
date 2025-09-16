import { useState } from "react";

export default function CreateGroupModal({ onClose, users, onCreate }) {
  const [name, setName] = useState("");
  const [checked, setChecked] = useState(new Set());

  const toggle = (id) => {
    const s = new Set(checked);
    if (s.has(id)) s.delete(id); else s.add(id);
    setChecked(s);
  };

  const submit = () => {
    const memberIds = Array.from(checked);
    onCreate(name, memberIds);
  };

  return (
    <div style={{position:'fixed', left:0, top:0, right:0, bottom:0, background:'rgba(0,0,0,0.3)', display:'flex', alignItems:'center', justifyContent:'center'}}>
      <div style={{background:'#fff', padding:16, borderRadius:8, width:400}}>
        <h3>Create group</h3>
        <input placeholder="Group name" value={name} onChange={e=>setName(e.target.value)} style={{width:'100%'}} />
        <div style={{maxHeight:200, overflow:'auto', marginTop:8}}>
          {users.map(u => (
            <div key={u.id}>
              <label>
                <input type="checkbox" onChange={()=>toggle(u.id)} /> {u.username}
              </label>
            </div>
          ))}
        </div>
        <div style={{display:'flex', gap:8, marginTop:8}}>
          <button onClick={submit}>Create</button>
          <button onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
