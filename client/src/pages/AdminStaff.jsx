
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  RefreshCw,
  Pencil,
  X,
  ShieldCheck,
  Coffee,
  CreditCard,
  UserCheck,
  UserX,
} from "lucide-react";

import {
  getStaff,
  createStaff,
  updateStaff,
  updateStaffStatus,
} from "../services/staffService";

import "../styles/AdminStaff.css";

const emptyForm = {
  fullName: "",
  email: "",
  password: "",
  phone: "",
  role: "barista",
};

function AdminStaff() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadStaff() {
    try {
      setLoading(true);
      const data = await getStaff();
      setStaff(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load staff members."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStaff();
  }, []);

  const stats = useMemo(() => {
    return {
      total: staff.length,
      baristas: staff.filter((item) => item.role === "barista").length,
      cashiers: staff.filter((item) => item.role === "cashier").length,
      active: staff.filter(
        (item) => Number(item.is_active) === 1
      ).length,
    };
  }, [staff]);

  const filteredStaff = useMemo(() => {
    return staff.filter((item) => {
      const searchMatch =
        item.full_name.toLowerCase().includes(search.toLowerCase()) ||
        item.email.toLowerCase().includes(search.toLowerCase());

      const filterMatch =
        filter === "all" ||
        (filter === "active" && Number(item.is_active) === 1) ||
        (filter === "inactive" && Number(item.is_active) === 0) ||
        item.role === filter;

      return searchMatch && filterMatch;
    });
  }, [staff, search, filter]);

  function openCreateModal() {
    setEditingStaff(null);
    setForm(emptyForm);
    setError("");
    setShowModal(true);
  }

  function openEditModal(member) {
    setEditingStaff(member);
    setForm({
      fullName: member.full_name,
      email: member.email,
      password: "",
      phone: member.phone || "",
      role: member.role,
    });
    setError("");
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setEditingStaff(null);
    setForm(emptyForm);
    setError("");
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    try {
      setSaving(true);

      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        role: form.role,
      };

      if (!editingStaff || form.password.trim()) {
        payload.password = form.password;
      }

      if (editingStaff) {
        await updateStaff(editingStaff.id, payload);
        setSuccess("Staff details updated successfully.");
      } else {
        await createStaff(payload);
        setSuccess("Staff account created successfully.");
      }

      closeModal();
      await loadStaff();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save staff details."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(member) {
    const nextStatus = Number(member.is_active) !== 1;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus ? "activate" : "deactivate"
      } ${member.full_name}'s account?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await updateStaffStatus(member.id, nextStatus);
      setSuccess(
        `Staff account ${nextStatus ? "activated" : "deactivated"} successfully.`
      );
      await loadStaff();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update account status."
      );
    }
  }

  return (
    <div className="staff-page">
      <div className="staff-header">
        <div>
          <span className="staff-eyebrow">CAFFORA ADMINISTRATION</span>
          <h1>Staff Management</h1>
          <p>Manage your coffee shop team and staff accounts.</p>
        </div>

        <button className="staff-primary-btn" onClick={openCreateModal}>
          <UserPlus size={18} />
          Add Staff Member
        </button>
      </div>

      {error && !showModal && (
        <div className="staff-alert error">{error}</div>
      )}

      {success && (
        <div className="staff-alert success">
          {success}
          <button onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="staff-stats">
        <div className="staff-stat-card">
          <div className="staff-stat-icon brown">
            <Users size={21} />
          </div>
          <div>
            <span>Total Staff</span>
            <strong>{stats.total}</strong>
            <small>Registered staff accounts</small>
          </div>
        </div>

        <div className="staff-stat-card">
          <div className="staff-stat-icon orange">
            <Coffee size={21} />
          </div>
          <div>
            <span>Baristas</span>
            <strong>{stats.baristas}</strong>
            <small>Barista accounts</small>
          </div>
        </div>

        <div className="staff-stat-card">
          <div className="staff-stat-icon green">
            <CreditCard size={21} />
          </div>
          <div>
            <span>Cashiers</span>
            <strong>{stats.cashiers}</strong>
            <small>Cashier accounts</small>
          </div>
        </div>

        <div className="staff-stat-card">
          <div className="staff-stat-icon blue">
            <UserCheck size={21} />
          </div>
          <div>
            <span>Active Staff</span>
            <strong>{stats.active}</strong>
            <small>Currently active accounts</small>
          </div>
        </div>
      </div>

      <section className="staff-content">
        <div className="staff-toolbar">
          <div>
            <h2>Team Members</h2>
            <p>View and manage your staff accounts.</p>
          </div>

          <button
            className="staff-refresh-btn"
            onClick={loadStaff}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="staff-filters">
          <div className="staff-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="all">All Staff</option>
            <option value="barista">Baristas</option>
            <option value="cashier">Cashiers</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div className="staff-table-wrapper">
          {loading ? (
            <div className="staff-empty">
              <RefreshCw className="staff-spin" size={25} />
              <p>Loading staff members...</p>
            </div>
          ) : filteredStaff.length === 0 ? (
            <div className="staff-empty">
              <Users size={34} />
              <h3>No staff members found</h3>
              <p>Try changing your search or add a new staff member.</p>
            </div>
          ) : (
            <table className="staff-table">
              <thead>
                <tr>
                  <th>STAFF MEMBER</th>
                  <th>ROLE</th>
                  <th>PHONE</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredStaff.map((member) => (
                  <tr key={member.id}>
                    <td>
                      <div className="staff-member">
                        <div className="staff-avatar">
                          {member.full_name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <strong>{member.full_name}</strong>
                          <span>{member.email}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className={`staff-role ${member.role}`}>
                        {member.role === "barista" ? (
                          <Coffee size={14} />
                        ) : (
                          <CreditCard size={14} />
                        )}
                        {member.role}
                      </span>
                    </td>

                    <td>{member.phone || "—"}</td>

                    <td>
                      <span
                        className={`staff-status ${
                          Number(member.is_active) === 1
                            ? "active"
                            : "inactive"
                        }`}
                      >
                        {Number(member.is_active) === 1
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="staff-actions">
                        <button
                          className="staff-edit-btn"
                          onClick={() => openEditModal(member)}
                          title="Edit staff"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className={`staff-toggle-btn ${
                            Number(member.is_active) === 1
                              ? "deactivate"
                              : "activate"
                          }`}
                          onClick={() => handleStatusChange(member)}
                          title={
                            Number(member.is_active) === 1
                              ? "Deactivate"
                              : "Activate"
                          }
                        >
                          {Number(member.is_active) === 1 ? (
                            <UserX size={16} />
                          ) : (
                            <UserCheck size={16} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="staff-table-footer">
          Showing {filteredStaff.length} of {staff.length} staff members
        </div>
      </section>

      {showModal && (
        <div className="staff-modal-overlay" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeModal();
        }}>
          <div className="staff-modal">
            <div className="staff-modal-header">
              <div>
                <span>CAFFORA TEAM</span>
                <h2>
                  {editingStaff ? "Edit Staff Member" : "Add Staff Member"}
                </h2>
              </div>

              <button onClick={closeModal} type="button">
                <X size={21} />
              </button>
            </div>

            {error && <div className="staff-alert error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <label>
                Full Name
                <input
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  minLength={2}
                  maxLength={120}
                  required
                />
              </label>

              <label>
                Email Address
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="staff@brewhub.com"
                  maxLength={150}
                  required
                />
              </label>

              <label>
                Phone Number
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  maxLength={25}
                />
              </label>

              <label>
                Staff Role
                <select
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  required
                >
                  <option value="barista">Barista</option>
                  <option value="cashier">Cashier</option>
                </select>
              </label>

              <label>
                {editingStaff ? "New Password (optional)" : "Password"}
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder={
                    editingStaff
                      ? "Leave blank to keep current password"
                      : "Minimum 8 characters"
                  }
                  minLength={8}
                  maxLength={72}
                  required={!editingStaff}
                />
              </label>

              <div className="staff-password-note">
                <ShieldCheck size={16} />
                Passwords are securely hashed before storage.
              </div>

              <div className="staff-modal-actions">
                <button
                  type="button"
                  className="staff-cancel-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="staff-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingStaff
                      ? "Save Changes"
                      : "Create Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminStaff;
