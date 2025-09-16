export default function ChatView({ messages, meId }) {
  return (
    <div>
      {messages.length === 0 ? (
        <div style={{color:'#666'}}>Start chatting</div>
      ) : (
        messages.map(m => (
          <div key={m.id} className="message" style={{textAlign: m.sender_id === meId ? 'right' : 'left'}}>
            <div className="meta">{m.sender_username} • {new Date(m.created_at).toLocaleTimeString()}</div>
            <div>{m.content}</div>
          </div>
        ))
      )}
    </div>
  );
}
