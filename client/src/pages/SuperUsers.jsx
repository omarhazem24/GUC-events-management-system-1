import { useEffect, useState } from "react";
import Modal from "../components/Modal";
import "../css/Trips.css";
import "../css/SuperUsers.css";
import { createSuperUser, deleteSuperUser, getSuperUsers, logoutUser } from "../api";
import useAuth from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";

const SuperUsers = () => {
  const { user, setUser, setToken } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    role: "",
    password: ""
  });

  const handleLogout = async () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    await logoutUser({ email: user.email });
    setToken(null);
    setUser(null);
    navigate("/");
  };

  // Fetch super users from backend
  useEffect(() => {
    if(!user) return;
    if(!["Admin"].includes(user.role)){
      navigate("/");
      return;
    }

    async function getData(email){
        const superUsers = await getSuperUsers({email: email});
        setUsers(superUsers.data.users);
    }
    getData(user.email);
  }, [user]);

  // Delete user
  const handleDelete = async () => {
    try {
      await deleteSuperUser({ email: selectedUser.email });
      setUsers(users.filter((u) => u.email !== selectedUser.email));
      setShowDeleteModal(false);
    } catch (error) {
      setErrorMessage("Error deleting user");
      setShowErrorModal(true);
    }
  };

  // Create user
  const handleCreate = async (formData) => {
    try {
      const res = await createSuperUser(formData);
      setUsers([...users, res.data.user]);
      setShowCreateModal(false);
      setFormData({ first_name: "", last_name: "", email: "", role: "", password: "" });
    } catch (error) {
      setErrorMessage("Error creating user");
      setShowErrorModal(true);
    }
  };

  return (
    <div className="trips">
      <header className="trips-header">
        <h1>Super Users</h1>
        <nav>
          <button onClick={() => navigate("/admin")} className="trips-btn">Back</button> 
          <button onClick={() => navigate("/")} className="trips-btn">Home</button>
          <button onClick={handleLogout} className="trips-btn danger">Logout</button>
        </nav>
      </header>

      <div className="create" style={{ marginBottom: 16 }}>
        <button className="trips-btn" onClick={() => setShowCreateModal(true)}>
          + New Admin / Event Office
        </button>
      </div>
      <div className="create">
        <table className="superusers-table">
          <thead>
            <tr>
              <th>First Name</th>
              <th>Last Name</th>
              <th>Email</th>
              <th>Role</th>              
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr><td colSpan="5">No super users found.</td></tr>
            ) : (
              users.map((user) => (
                <tr key={user._id}>
                  <td>{user.first_name}</td>
                  <td>{user.last_name}</td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td>
                    <button
                      className="trips-btn danger"
                      onClick={() => {
                        setSelectedUser(user);
                        setShowDeleteModal(true);
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Delete confirmation modal */}
      {showDeleteModal && (
        <Modal
          title="Confirm Deletion"
          onClose={() => setShowDeleteModal(false)}
          onConfirm={handleDelete}
        >
          <p>Are you sure you want to delete <strong>{selectedUser.username}</strong>?</p>
        </Modal>
      )}

      {/* Create user modal */}
      {showCreateModal && (
        <Modal
          title="Create New Super User"
          onClose={() => { setShowCreateModal(false); setFormData({ first_name: "", last_name: "", email: "", role: "", password: "" }); } }
          onConfirm={() => handleCreate(formData)}
          confirmText="Create"
        >
          <form onSubmit={handleCreate} className="create">
            <input
              type="text"
              placeholder="First Name"
              value={formData.first_name}
              onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
              required
            />
            <input
              type="text"
              placeholder="Last Name"
              value={formData.last_name}
              onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
            <select
                value={formData.role}
                placeholder="Role"
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                required
            >
                <option value="">Select Role</option>
                <option key={"Admin"} value={"Admin"}>Admin</option>
                <option key={"Events Office"} value={"Events Office"}>Events Office</option>
            </select>
            <input
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
            />
          </form>
        </Modal>
      )}
      {/* Error modal */}
      {showErrorModal && (
        <Modal
          title="Error"
          onClose={() => setShowErrorModal(false)}
          onConfirm={() => setShowErrorModal(false)}
        >
          <p>{errorMessage}</p>
        </Modal>
      )}

    </div>
  );
};

export default SuperUsers;