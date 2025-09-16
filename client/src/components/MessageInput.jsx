import { useState } from "react";

export default function MessageInput({ onSend, disabled }) {
  const [text, setText] = useState("");
  const submit = () => {
    if (!text.trim()) return;
    onSend(text.trim());
    setText("");
  };
  return (
    <div className="input-row">
      <input value={text} onChange={e=>setText(e.target.value)} placeholder={disabled ? "Select conversation first" : "Type a message..."} disabled={disabled} style={{flex:1}} />
      <button onClick={submit} disabled={disabled}>Send</button>
    </div>
  );
}
