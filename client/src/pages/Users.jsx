import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { blockUser, getAllUsers, logoutUser } from "../api";
import "../css/Trips.css";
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
    if (!user) return;
    const fetchUsers = async () => {
      try {
        const res = await getAllUsers();
        console.log(res.data.users);
        setUsers(res.data.users);
      } catch (err) {
        setMessage(err.response?.data?.message || "Error fetching users");
      }
    };

    fetchUsers();
  }, [user]);

  return (
    <div className="trips">
      <header className="trips-header">
        <h1>All Users</h1>
        <nav>
          <button onClick={() => navigate("/admin")} className="trips-btn">
            Back
          </button>
          <button onClick={() => navigate("/")} className="trips-btn">
            Home
          </button>
          <button onClick={handleLogout} className="trips-btn danger">
            Logout
          </button>
        </nav>
      </header>

      <div className="create" style={{ width: "110%", marginLeft: "-50px" }}>
        {message && <p className="trips-alert">{message}</p>}

        <div style={{ overflowX: "auto" }}>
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
                <th>Actions</th> {/* Added column header for button */}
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
                      <td>{u.role || "-"}</td>
                      <td>{u.reg_id || "-"}</td>
                      <td>-</td>
                      <td>{u.state || "-"}</td>
                      <td>{u.verified || "-"}</td>
                    </>
                  ) : (
                    <>
                      <td>-</td>
                      <td>-</td>
                      <td>{u.role || "-"}</td>
                      <td>-</td>
                      <td>{u.company_name || "-"}</td>
                      <td>{u.state || "-"}</td>
                      <td>{u.verified || "-"}</td>
                    </>
                  )}

                  <td>
                    {u.state === "Active" ? (
                      <button
                        onClick={() => blockUser({ id: u._id })}
                        className="block-btn"
                      >
                        Block
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
