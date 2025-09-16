export default function Sidebar({ users, groups, onSelectUser, onSelectGroup, conversation }) {
  return (
    <>
      <div style={{marginTop:12}}>
        <h4>People</h4>
        <div>
          {users.map(u => (
            <div key={u.id}
                 className="list-item"
                 style={{background: conversation?.type === 'private' && conversation.id === u.id ? '#eef' : ''}}
                 onClick={() => onSelectUser(u)}>
              {u.username}
            </div>
          ))}
        </div>
      </div>

      <div style={{marginTop:12}}>
        <h4>Groups</h4>
        <div>
          {groups.map(g => (
            <div key={g.id}
                 className="list-item"
                 style={{background: conversation?.type === 'group' && conversation.id === g.id ? '#eef' : ''}}
                 onClick={() => onSelectGroup(g)}>
              {g.name}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
