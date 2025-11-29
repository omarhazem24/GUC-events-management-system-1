import { useEffect, useMemo, useState } from "react";
import { useBazaars } from "../context/BazaarContext";
import {
  getBazaars,
  createBazaar,
  updateBazaar,
  deleteBazaar,
} from "../api";
import "../css/Bazaars.css";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import ElevatedBazaarModal from "../components/ElevatedBazaarModal.jsx";

const initialForm = {
  name: "",
  location: "",
  description: "",
  start_date: "",
  end_date: "",
  registration_deadline: "",
};

const BazaarsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { selectBazaar, fetchBazaarById } = useBazaars();
  const [bazaars, setBazaars] = useState([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState(null);

  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState("start_date");
  const [sortDir, setSortDir] = useState("asc");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const fetchBazaars = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await getBazaars();
      setBazaars(data.bazaars || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

    const handleOpen = async (bazaar) => {
    selectBazaar(bazaar);
    await fetchBazaarById(bazaar._id);
  };

  useEffect(() => {
    if(!user) return;
    fetchBazaars();
  }, [user]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? bazaars.filter((b) => {
          const pack = [
            b.name,
            b.location,
            b.description,
            new Date(b.start_date || "").toDateString(),
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          return pack.includes(q);
        })
      : bazaars;

    const dir = sortDir === "asc" ? 1 : -1;

    return [...list].sort((a, b) => {
      const av =
        sortKey === "name"
          ? (a.name || "").toLowerCase()
          : sortKey === "location"
          ? (a.location || "").toLowerCase()
          : a[sortKey] || "";
      const bv =
        sortKey === "name"
          ? (b.name || "").toLowerCase()
          : sortKey === "location"
          ? (b.location || "").toLowerCase()
          : b[sortKey] || "";

      if (["start_date", "end_date", "registration_deadline"].includes(sortKey)) {
        const ad = av ? new Date(av).getTime() : 0;
        const bd = bv ? new Date(bv).getTime() : 0;
        return (ad - bd) * dir;
      }

      return av < bv ? -1 * dir : av > bv ? 1 * dir : 0;
    });
  }, [bazaars, query, sortKey, sortDir]);

  const openCreate = () => {
    setForm(initialForm);
    setEditId(null);
    setIsModalOpen(true);
  };

  const handleCreate = async () => {
    setCreating(true);
    setError(null);
    try {
      const payload = {
        ...form,
        start_date: form.start_date || undefined,
        end_date: form.end_date || undefined,
        registration_deadline: form.registration_deadline || undefined,
      };
      const { data } = await createBazaar(payload);
      setBazaars((prev) => [...prev, data.bazaar]);
      setIsModalOpen(false);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setCreating(false);
    }
  };

  const openEdit = (bazaar, e) => {
    e.stopPropagation(); // Prevent event from bubbling to parent card
    setEditId(bazaar._id);
    setForm({
      name: bazaar.name || "",
      location: bazaar.location || "",
      description: bazaar.description || "",
      start_date: bazaar.start_date ? bazaar.start_date.slice(0, 10) : "",
      end_date: bazaar.end_date ? bazaar.end_date.slice(0, 10) : "",
      registration_deadline: bazaar.registration_deadline
        ? bazaar.registration_deadline.slice(0, 10)
        : "",
    });
    setIsModalOpen(true);
  };

  const handleUpdate = async () => {
    if (!editId) return;
    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...form,
        start_date: form.start_date || undefined,
        end_date: form.end_date || undefined,
        registration_deadline: form.registration_deadline || undefined,
      };
      const { data } = await updateBazaar(editId, payload);
      setBazaars((prev) => prev.map((b) => (b._id === editId ? data.bazaar : b)));
      setIsModalOpen(false);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this bazaar? This cannot be undone.")) return;
    setDeletingId(id);
    setError(null);
    try {
      await deleteBazaar(id);
      setBazaars((prev) => prev.filter((b) => b._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="bzr-shell">
      <header className="bzr-header">
        <div className="bzr-title">
          <h1>Bazaars</h1>
          <p>Create, browse, and manage event bazaars with style.</p>
        </div>
        <div className="bzr-actions">
          <div className="bzr-search">
            <input
              type="text"
              placeholder="Search by name, location, date…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search bazaars"
            />
          </div>
          <div className="bzr-sort">
            <label>
              Sort by
              <select
                value={sortKey}
                onChange={(e) => setSortKey(e.target.value)}
              >
                <option value="start_date">Start date</option>
                <option value="end_date">End date</option>
                <option value="registration_deadline">Reg. deadline</option>
                <option value="name">Name</option>
                <option value="location">Location</option>
              </select>
            </label>
            <button
              className="bzr-btn ghost"
              onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
              title={`Change to ${sortDir === "asc" ? "descending" : "ascending"}`}
            >
              {sortDir === "asc" ? "↑" : "↓"}
            </button>
          </div>
          <button className="bzr-btn primary" onClick={openCreate}>
            + New Bazaar
          </button>
          <button 
            className="bzr-btn"
            onClick={() => navigate(-1)}
          >
            ← Back
          </button>
          <button
            className="bzr-btn"
            onClick={fetchBazaars}
            disabled={loading}
            title="Refresh list"
          >
            {loading ? "Loading…" : "Refresh"}
          </button>
        </div>
      </header>

      {error && <div className="bzr-alert">{error}</div>}

      <main className="bzr-grid">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <article className="bzr-card skeleton" key={`s-${i}`}>
                <div className="sk-line sk-title" />
                <div className="sk-line" />
                <div className="sk-line short" />
                <div className="sk-actions" />
              </article>
            ))
          : filtered.length === 0
          ? (
            <div className="bzr-empty">
              <h3>No bazaars yet</h3>
              <p>Create your first bazaar to get started.</p>
              <button className="bzr-btn primary" onClick={openCreate}>
                Create a Bazaar
              </button>
            </div>
          )
          : filtered.map((bazaar) => (
              <article className="bzr-card" key={bazaar._id} onClick={() => handleOpen(bazaar)} onKeyDown={(e) => e.key === "Enter" && handleOpen(bazaar)}>
                <div className="bzr-card-head">
                  <h2>{bazaar.name || "Untitled Bazaar"}</h2>
                  <span className="bzr-badge">
                    {bazaar.location || "No location"}
                  </span>
                </div>

                <p className="bzr-desc">
                  {bazaar.description?.trim()
                    ? bazaar.description
                    : "No description provided."}
                </p>

                <ul className="bzr-meta">
                  <li>
                    <span>Starts</span>
                    <strong>
                      {bazaar.start_date
                        ? new Date(bazaar.start_date).toLocaleDateString()
                        : "—"}
                    </strong>
                  </li>
                  <li>
                    <span>Ends</span>
                    <strong>
                      {bazaar.end_date
                        ? new Date(bazaar.end_date).toLocaleDateString()
                        : "—"}
                    </strong>
                  </li>
                  <li>
                    <span>Reg. deadline</span>
                    <strong>
                      {bazaar.registration_deadline
                        ? new Date(bazaar.registration_deadline).toLocaleDateString()
                        : "—"}
                    </strong>
                  </li>
                </ul>

                {Array.isArray(bazaar.attendees) && bazaar.attendees.length > 0 && (
                  <div className="bzr-attendees" style={{ marginTop: "0.5rem" }}>
                    <ul className="bzr-meta">
                      {bazaar.attendees.map((a, i) => {
                        const company = a?.company_name?.trim() || "Unnamed company";
                        const count = Array.isArray(a?.names) ? a.names.length : 0;
                        return (
                          <li key={a?.vendor_id || i}>
                            <span>{company}</span>
                            <strong>{count} {count === 1 ? "participant" : "participants"}</strong>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                <div className="bzr-card-actions">
                  <button className="bzr-btn" onClick={(e) => openEdit(bazaar, e)}>
                    Edit
                  </button>
                  {bazaar.attendee_count === 0 && (
                    <button
                      className="bzr-btn danger"
                      onClick={(e) => {
                        e.stopPropagation(); // Also prevent for delete button
                        handleDelete(bazaar._id);
                      }}
                      disabled={deletingId === bazaar._id}
                    >
                      {deletingId === bazaar._id ? "Deleting…" : "Delete"}
                    </button>
                  )}
                </div>
              </article>
            ))}
      </main>

      <ElevatedBazaarModal />

      {isModalOpen && (
        <div className="bzr-modal-overlay" role="dialog" aria-modal="true">
          <div className="bzr-modal">
            <div className="bzr-modal-header">
              <h3>{editId ? "Edit Bazaar" : "Create Bazaar"}</h3>
              <button
                className="bzr-btn icon"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="bzr-modal-body">
              <div className="bzr-field">
                <label>Name</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g., Autumn Market"
                />
              </div>

              <div className="bzr-field">
                <label>Location</label>
                <input
                  value={form.location}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, location: e.target.value }))
                  }
                  placeholder="e.g., Cairo Exhibition Hall"
                />
              </div>

              <div className="bzr-field">
                <label>Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, description: e.target.value }))
                  }
                  placeholder="What’s this bazaar about?"
                />
              </div>

              <div className="bzr-row">
                <div className="bzr-field">
                  <label>Start date</label>
                  <input
                    type="date"
                    value={form.start_date}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, start_date: e.target.value }))
                    }
                  />
                </div>
                <div className="bzr-field">
                  <label>End date</label>
                  <input
                    type="date"
                    value={form.end_date}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, end_date: e.target.value }))
                    }
                  />
                </div>
                <div className="bzr-field">
                  <label>Reg. deadline</label>
                  <input
                    type="date"
                    value={form.registration_deadline}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        registration_deadline: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
            </div>

            <div className="bzr-modal-footer">
              <button className="bzr-btn ghost" onClick={() => setIsModalOpen(false)}>
                Cancel
              </button>
              {editId ? (
                <button
                  className="bzr-btn primary"
                  onClick={handleUpdate}
                  disabled={saving}
                >
                  {saving ? "Saving…" : "Save changes"}
                </button>
              ) : (
                <button
                  className="bzr-btn primary"
                  onClick={handleCreate}
                  disabled={creating}
                >
                  {creating ? "Creating…" : "Create"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BazaarsPage;
