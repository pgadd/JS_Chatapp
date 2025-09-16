import { useEffect, useState } from "react";
import ChatPage from "./pages/ChatPage";
import LoginRegister from "./components/LoginRegister";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")) || null);

  useEffect(() => {
    if (!token) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
  }, [token]);

  const handleAuth = (userObj, tokenStr) => {
    setUser(userObj);
    setToken(tokenStr);
    localStorage.setItem("token", tokenStr);
    localStorage.setItem("user", JSON.stringify(userObj));
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.reload();
  };

  return (
    <div className="app">
      {!token || !user ? (
        <div style={{display:'flex', alignItems:'center', justifyContent:'center', height:'100%'}}>
          <LoginRegister onAuth={handleAuth} />
        </div>
      ) : (
        <ChatPage user={user} token={token} onLogout={handleLogout} />
      )}
    </div>
  );
}
