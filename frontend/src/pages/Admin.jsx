import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../api";

const Admin = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [error, setError] = useState("");
  const token = user.accessToken;

  const loadData = async () => {
    try {
      setUsers(await api("/admin/users", "GET", null, token));
      setRooms(await api("/rooms", "GET", null, token));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line
  }, []);

  const removeUser = async (id) => {
    if (!window.confirm("Is user ko remove karna hai?")) return;
    try {
      await api(`/admin/users/${id}`, "DELETE", null, token);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteRoom = async (id) => {
    if (!window.confirm("Is room ko delete karna hai?")) return;
    try {
      await api(`/rooms/${id}`, "DELETE", null, token);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ maxWidth: 700, margin: "30px auto", fontFamily: "sans-serif" }}>
      <h2>Admin Panel</h2>
      <Link to="/">Back to Chat</Link>
      {error && <p style={{ color: "red" }}>{error}</p>}

      <h3>Users</h3>
      {users.map((u) => (
        <div key={u._id} style={{ padding: 6, borderBottom: "1px solid #eee" }}>
          {u.isOnline ? "🟢" : "⚪"} {u.name} ({u.email}) - {u.role}{" "}
          {u._id !== user._id && (
            <button onClick={() => removeUser(u._id)}>Remove</button>
          )}
        </div>
      ))}

      <h3>Rooms (meri rooms)</h3>
      {rooms.map((r) => (
        <div key={r._id} style={{ padding: 6, borderBottom: "1px solid #eee" }}>
          {r.isGroup ? r.name : "Private chat"}{" "}
          <button onClick={() => deleteRoom(r._id)}>Delete</button>
        </div>
      ))}
    </div>
  );
};

export default Admin;