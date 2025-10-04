import { useState } from "react";
import { fetchUser } from "../api";

export default function FetchUser() {
  const [id, setId] = useState("");
  const [user, setUser] = useState(null);

  const handleFetch = async () => {
    try {
      const res = await fetchUser(id);
      setUser(JSON.parse(res.data.message));
    } catch (err) {
      setUser({ error: "User not found" });
    }
  };

  return (
    <div>
      <h1>Fetch User</h1>
      <input
        type="text"
        placeholder="Enter User ID"
        value={id}
        onChange={(e) => setId(e.target.value)}
      />
      <button onClick={handleFetch}>Fetch</button>
      {user && <pre>{JSON.stringify(user, null, 2)}</pre>}
    </div>
  );
}
