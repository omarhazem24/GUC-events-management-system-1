import { useState, useEffect } from "react";
import "../css/Trips.css";
import "../css/UnverifiedUsers.css"
import { getUnverifiedStaff, updateStaffRole, verifyStaffMember, logoutUser } from "../api.js";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

async function updateUserRole(email, newRole) {
  const payload = { email: email, role: newRole }
  const response = await updateStaffRole(payload);
  return response.message;
}

async function verifyUser(email) {
  const response = await verifyStaffMember({ email: email });
  return response.message;
}

export default function UnverifiedUsers() {
  const navigate = useNavigate();
  const { user, setUser, setToken } = useAuth();
  const [users, setUsers] = useState([]);
  const [editedRoles, setEditedRoles] = useState({});
  const [page, setPage] = useState(1);

  const roles = ["Professor", "TA", "Staff"];
  const maxPerPage = 5;
  const totalPages = Math.ceil(users.length / maxPerPage);

  useEffect(() => {
    if(!user) return;
    if(!["Admin"].includes(user.role)){
      navigate("/");
      return;
    }
  }, [user])


  async function fetchUnverifiedUsers() {
    const res = await getUnverifiedStaff();
    setUsers(res.data.users || []);
  }

  const handleLogout = async () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    await logoutUser({ email: user.email });
    setToken(null);
    setUser(null);
    navigate("/");
  };

  useEffect(() => {
    fetchUnverifiedUsers();
  }, []);

  const handleRoleChange = (email, newRole) => {
    setEditedRoles((prev) => ({
      ...prev,
      [email]: newRole,
    }));
  };

  const handleConfirmChange = async (email) => {
    const newRole = editedRoles[email];
    if (!newRole) return;
    await updateUserRole(email, newRole);
    setUsers((prev) =>
      prev.map((u) => (u.email === email ? { ...u, role: newRole } : u))
    );
    setEditedRoles((prev) => {
      const updated = { ...prev };
      delete updated[email];
      return updated;
    });
  };

  const handleVerify = async (email) => {
    await verifyUser(email);
    setUsers((prev) => prev.filter((u) => u.email !== email));
  };

  const currentPageUsers = users.slice(
    (page - 1) * maxPerPage,
    page * maxPerPage
  );

  return (
    <div className="trips">
      <header className="trips-header">
      <h1>Unverified Users</h1>
      <nav>
        <button onClick={() => navigate("/admin")} className="trips-btn">Back</button> 
        <button onClick={() => navigate("/")} className="trips-btn">Home</button>
        <button onClick={handleLogout} className="trips-btn danger">Logout</button>
      </nav>
    </header>

    <div className="create">
      <div className="user-table-container">
            <h1>Unverified Users</h1>
            <table className="user-table">
              <thead>
                <tr>
                  <th>First Name</th>
                  <th>Last Name</th>
                  <th>Staff ID</th>
                  <th>Role</th>
                  <th>Email</th>
                  <th className="actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentPageUsers.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="no-users">
                      No unverified users.
                    </td>
                  </tr>
                ) : (
                  currentPageUsers.map((user) => {
                    const pendingRole = editedRoles[user.email];
                    const isChanged = pendingRole && pendingRole !== user.role;
                    return (
                      <tr key={user.email}>
                        <td>{user.first_name}</td>
                        <td>{user.last_name}</td>
                        <td>{user.reg_id}</td>
                        <td>
                          <select
                            value={pendingRole || user.role}
                            onChange={(e) =>
                              handleRoleChange(user.email, e.target.value)
                            }
                          >
                            {roles.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>{user.email}</td>
                        <td className="actions">
                          <button
                            className={`confirm-btn ${isChanged ? "active" : ""}`}
                            disabled={!isChanged}
                            onClick={() => handleConfirmChange(user.email)}
                          >
                            Confirm Role
                          </button>
                          <button
                            className="verify-btn"
                            onClick={() => handleVerify(user.email)}
                          >
                            Verify
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>

            {/* Pagination Controls */}
            <div className="pagination" style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
              <button className="trips-btn" onClick={() => setPage((p) => p - 1)} disabled={page === 1}>‹ Prev</button>
              <span>Page {page} of {totalPages || 1}</span>
              <button className="trips-btn" onClick={() => setPage((p) => p + 1)} disabled={page === totalPages || totalPages === 0}>Next ›</button>
            </div>
          </div>
        </div>
    </div>
  );
}
