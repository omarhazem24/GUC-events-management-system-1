import axios from "axios";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../css/Users.css";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:5000/getAllUsers");
        console.log(res.data);
        setUsers(res.data.users);
      } catch (err) {
        setMessage(err.response?.data?.message || "Error fetching users");
      }
    };

    fetchUsers();
  }, []);

  return (
    <div className="users-page">
      <header className="nav-bar">
        <nav>
          <Link to="/" className="register-button">
            Home
          </Link>
        </nav>
      </header>
      <header className="users-header">
        <h1>All Users</h1>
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
                  </>
                ) : (
                  <>
                    <td>-</td>
                    <td>-</td>
                    <td>{u.role}</td>
                    <td>-</td>
                    <td>{u.company_name || "-"}</td>
                    <td>{u.state}</td>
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
