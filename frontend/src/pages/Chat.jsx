import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { io } from "socket.io-client";
import { useAuth } from "../context/AuthContext";
import { api, API_URL } from "../api";

const Chat = () => {
  const { user, logout } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [unread, setUnread] = useState({});
  const [typingName, setTypingName] = useState("");
  const [roomName, setRoomName] = useState("");
  const [error, setError] = useState("");

  const socketRef = useRef(null);
  const activeRef = useRef(null);
  const bottomRef = useRef(null);
  const typingTimer = useRef(null);

  const token = user.accessToken;

  const loadRooms = async () => {
    try {
      const data = await api("/rooms", "GET", null, token);
      setRooms(data);
      const counts = await api("/messages/unread/count", "GET", null, token);
      const map = {};
      counts.forEach((c) => (map[c._id] = c.unread));
      setUnread(map);
    } catch (err) {
      setError(err.message);
    }
  };

  // Socket connect (ek baar)
  useEffect(() => {
    loadRooms();

    const socket = io(API_URL, { auth: { token } });
    socketRef.current = socket;

    socket.on("connect_error", (err) => setError("Socket: " + err.message));

    socket.on("newMessage", (msg) => {
      if (activeRef.current === msg.room) {
        setMessages((prev) => [...prev, msg]);
        api(`/messages/${msg.room}/read`, "PUT", null, token).catch(() => {});
      } else {
        setUnread((prev) => ({ ...prev, [msg.room]: (prev[msg.room] || 0) + 1 }));
      }
    });

    socket.on("userTyping", ({ roomId, name }) => {
      if (activeRef.current === roomId) setTypingName(name);
    });
    socket.on("userStopTyping", () => setTypingName(""));

    socket.on("userOnline", () => loadRooms());
    socket.on("userOffline", () => loadRooms());

    return () => socket.disconnect();
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const openRoom = async (room) => {
    setActiveRoom(room);
    activeRef.current = room._id;
    setTypingName("");
    socketRef.current.emit("joinRoom", room._id);
    try {
      const data = await api(`/messages/${room._id}`, "GET", null, token);
      setMessages(data);
      await api(`/messages/${room._id}/read`, "PUT", null, token);
      setUnread((prev) => ({ ...prev, [room._id]: 0 }));
    } catch (err) {
      setError(err.message);
    }
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!text.trim() || !activeRoom) return;
    socketRef.current.emit("sendMessage", { roomId: activeRoom._id, text });
    socketRef.current.emit("stopTyping", activeRoom._id);
    setText("");
  };

  const handleTyping = (e) => {
    setText(e.target.value);
    if (!activeRoom) return;
    socketRef.current.emit("typing", activeRoom._id);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      socketRef.current.emit("stopTyping", activeRoom._id);
    }, 1500);
  };

  const createGroup = async (e) => {
    e.preventDefault();
    if (!roomName.trim()) return;
    try {
      await api("/rooms", "POST", { name: roomName, isGroup: true }, token);
      setRoomName("");
      loadRooms();
    } catch (err) {
      setError(err.message);
    }
  };

  const joinGroup = async (id) => {
    try {
      await api(`/rooms/${id}/join`, "PUT", null, token);
      loadRooms();
    } catch (err) {
      setError(err.message);
    }
  };

  const leaveGroup = async (id) => {
    try {
      await api(`/rooms/${id}/leave`, "PUT", null, token);
      setActiveRoom(null);
      activeRef.current = null;
      setMessages([]);
      loadRooms();
    } catch (err) {
      setError(err.message);
    }
  };

  const roomTitle = (room) => {
    if (room.isGroup) return room.name;
    const other = room.members.find((m) => m._id !== user._id);
    return other ? other.name : "Private chat";
  };

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "sans-serif" }}>
      {/* Left: rooms */}
      <div style={{ width: 280, borderRight: "1px solid #ccc", padding: 10, overflowY: "auto" }}>
        <h3>Hi, {user.name}</h3>
        <button onClick={logout}>Logout</button>{" "}
        {user.role === "admin" && <Link to="/admin">Admin</Link>}

        <form onSubmit={createGroup} style={{ margin: "10px 0" }}>
          <input
            placeholder="New group name"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            style={{ width: "65%", padding: 5 }}
          />
          <button type="submit">Create</button>
        </form>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <h4>My Rooms</h4>
        {rooms.map((room) => (
          <div
            key={room._id}
            onClick={() => openRoom(room)}
            style={{
              padding: 8,
              cursor: "pointer",
              background: activeRoom?._id === room._id ? "#e6f0ff" : "transparent",
              borderBottom: "1px solid #eee",
            }}
          >
            {roomTitle(room)}
            {unread[room._id] > 0 && (
              <span style={{ background: "red", color: "white", borderRadius: 10, padding: "0 6px", marginLeft: 6 }}>
                {unread[room._id]}
              </span>
            )}
            <div style={{ fontSize: 12, color: "#666" }}>
              {room.members.map((m) => (
                <span key={m._id} style={{ marginRight: 6 }}>
                  {m.isOnline ? "🟢" : "⚪"} {m.name}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Right: chat */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {!activeRoom ? (
          <p style={{ margin: 30 }}>Left se koi room chuno</p>
        ) : (
          <>
            <div style={{ padding: 10, borderBottom: "1px solid #ccc" }}>
              <b>{roomTitle(activeRoom)}</b>{" "}
              {activeRoom.isGroup && (
                <button onClick={() => leaveGroup(activeRoom._id)}>Leave</button>
              )}
            </div>

            <div style={{ flex: 1, overflowY: "auto", padding: 10 }}>
              {messages.map((m) => {
                const mine = (m.sender._id || m.sender) === user._id;
                return (
                  <div key={m._id} style={{ textAlign: mine ? "right" : "left", marginBottom: 8 }}>
                    <span
                      style={{
                        display: "inline-block",
                        background: mine ? "#d1ffd1" : "#eee",
                        padding: "6px 10px",
                        borderRadius: 8,
                      }}
                    >
                      {!mine && <b style={{ fontSize: 12 }}>{m.sender.name}: </b>}
                      {m.text}
                    </span>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            <div style={{ height: 20, paddingLeft: 10, fontSize: 12, color: "#666" }}>
              {typingName && `${typingName} typing...`}
            </div>

            <form onSubmit={sendMessage} style={{ display: "flex", padding: 10 }}>
              <input
                value={text}
                onChange={handleTyping}
                placeholder="Message likho..."
                style={{ flex: 1, padding: 8 }}
              />
              <button type="submit" style={{ padding: "8px 16px" }}>
                Send
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default Chat;