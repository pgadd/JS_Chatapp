import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import Sidebar from "../components/Sidebar";
import ChatView from "../components/ChatView";
import MessageInput from "../components/MessageInput";
import CreateGroupModal from "../components/CreateGroupModal";

export default function ChatPage({ user, token, onLogout }) {
  const [socket, setSocket] = useState(null);
  const [users, setUsers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [conversation, setConversation] = useState(null); // { type:'private'|'group', id, name }
  const [messages, setMessages] = useState([]);
  const [showCreate, setShowCreate] = useState(false);

  const tokenRef = useRef(token);
  tokenRef.current = token;

  // Axios defaults
  axios.defaults.baseURL = "http://localhost:3000";
  axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;

  // Load users & groups
  useEffect(() => {
    const fetchLists = async () => {
      try {
        const u = await axios.get("/api/users");
        setUsers(u.data);
        const g = await axios.get("/api/groups");
        setGroups(g.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchLists();
  }, []);

  // Create socket when token available
  useEffect(() => {
    if (!token) return;
    const s = io("http://localhost:3000", {
      auth: { token },
      transports: ["websocket", "polling"]
    });
    setSocket(s);

    // events
    s.on("connect_error", (err) => {
      console.error("Socket connect_error", err);
    });

    s.on("newPrivateMessage", (msg) => {
      // if the conversation is with the sender or receiver, append
      if (conversation?.type === "private" && (msg.sender_id === conversation.id || msg.receiver_id === conversation.id)) {
        setMessages(prev => [...prev, msg]);
      }
      // otherwise — you could store unread counts (not implemented for brevity)
    });

    s.on("newGroupMessage", (msg) => {
      if (conversation?.type === "group" && conversation.id === msg.group_id) {
        setMessages(prev => [...prev, msg]);
      }
    });

    return () => {
      s.disconnect();
      setSocket(null);
    };
  }, [token, conversation?.id, conversation?.type]);

  // Select a private user conversation
  const selectUser = async (u) => {
    setConversation({ type: "private", id: u.id, name: u.username });
    try {
      const res = await axios.get(`/api/messages/private/${u.id}`);
      setMessages(res.data);
    } catch (err) {
      console.error(err);
      setMessages([]);
    }
  };

  // Select a group conversation
  const selectGroup = async (g) => {
    setConversation({ type: "group", id: g.id, name: g.name });
    try {
      const res = await axios.get(`/api/messages/group/${g.id}`);
      setMessages(res.data);
    } catch (err) {
      console.error(err);
      setMessages([]);
    }
  };

  // Send message (private or group)
  const sendMessage = (content) => {
    if (!socket || !conversation) return;
    if (conversation.type === "private") {
      socket.emit("sendPrivateMessage", { receiverId: conversation.id, content }, () => {
        if (msg && !msg.error) setMessages(prev => [...prev, msg]);
      });
    } else {
      socket.emit("sendGroupMessage", { groupId: conversation.id, content }, () => {
        if (msg && !msg.error) setMessages(prev => [...prev, msg]);
      });
    }
  };

  const onCreateGroup = async (name, memberIds) => {
    try {
      const res = await axios.post("/api/groups", { name, memberIds });
      setGroups(prev => [...prev, res.data]);
      setShowCreate(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="container">
      <div className="sidebar">
        <div className="header">
          <div><strong>{user.username}</strong></div>
          <div><button onClick={onLogout}>Logout</button></div>
        </div>

        <div style={{marginTop:8}}>
          <button onClick={() => setShowCreate(true)} className="create-group">Create Group</button>
        </div>

        <Sidebar
          users={users}
          groups={groups}
          onSelectUser={selectUser}
          onSelectGroup={selectGroup}
          conversation={conversation}
        />
      </div>

      <div className="main">
        <div className="header">
          <h3>{conversation ? conversation.name : "Select a user or group"}</h3>

          {conversation?.type === "group" && (
            <button
                className="bg-red-500 text-white px-3 py-1 rounded mb-2"
                onClick={async () => {
                try {
                    await axios.delete(`/api/groups/${conversation.id}/leave`);
                    // Remove the group from the groups state
                    setGroups(prev => prev.filter(g => g.id !== conversation.id));
                    // Reset conversation and messages
                    setConversation(null);
                    setMessages([]);
                } catch (err) {
                    console.error("Failed to leave group:", err);
                }
                }}
            >
                Leave Group
            </button>
            )}


        </div>



        <div className="chatbox">
          <ChatView messages={messages} meId={user.id} />
        </div>

        <div style={{paddingTop:8}}>
          <MessageInput onSend={sendMessage} disabled={!conversation} />
        </div>
      </div>

      {showCreate && <CreateGroupModal onClose={() => setShowCreate(false)} users={users} onCreate={onCreateGroup} />}
        
    </div>
  );
}
