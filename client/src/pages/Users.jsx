import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllUsers, logoutUser } from "../api"
import "../css/Users.css";
import useAuth from "../hooks/useAuth";

export default function Users() {
  const navigate = useNavigate();
  const { user, setUser, setToken } = useAuth();
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState("");

  const handleLogout = async () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    await logoutUser({ email: user.email });
    setToken(null);
    setUser(null);
    navigate("/");
  };

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await getAllUsers();
        setUsers(res.data.users);
      } catch (err) {
        setMessage(err.response?.data?.message || "Error fetching users");
      }
    };

    fetchUsers();
  }, []);

  return (
    <div className="users-page">
      <header className="admin-header">
        <h1>All Users</h1>
        <nav>
          <button onClick={() => navigate("/admin")} className="nav-button">
            Back
          </button> 
          <button onClick={() => navigate("/")} className="nav-button">
            Home
          </button>
          <button onClick={handleLogout} className="nav-button">
            Logout
          </button>
        </nav>
      </header>

      <div className="users-container">
        {message && <p className="message">{message}</p>}

        <table className="users-table">
          <thead>
            <tr>
              <th>Email</th>
              <th>First Name</th>
              <th>Last Name</th>
              <th>Role</th>
              <th>Reg ID</th>
              <th>Company Name</th>
              <th>Status</th>
              <th>Verified</th>
            </tr>
          </thead>

          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.email}</td>

                {/* Show only email and company_name for Vendors */}
                {u.role !== "Vendor" ? (
                  <>
                    <td>{u.first_name || "-"}</td>
                    <td>{u.last_name || "-"}</td>
                    <td>{u.role}</td>
                    <td>{u.reg_id || "-"}</td>
                    <td>-</td> {/* company_name hidden */}
                    <td>{u.state}</td>
                    <td>{u.verified}</td>
                  </>
                ) : (
                  <>
                    <td>-</td>
                    <td>-</td>
                    <td>{u.role}</td>
                    <td>-</td>
                    <td>{u.company_name || "-"}</td>
                    <td>{u.state}</td>
                    <td>{u.verified}</td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
