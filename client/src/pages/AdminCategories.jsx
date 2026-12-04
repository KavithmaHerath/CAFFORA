
import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Search,
  RefreshCw,
  X,
  FolderOpen,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";

import {
  getAdminCategories,
  createCategory,
  updateCategory,
  updateCategoryStatus,
} from "../services/categoryService";

import "../styles/AdminCategories.css";

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const [saving, setSaving] = useState(false);

  async function loadCategories() {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminCategories();
      setCategories(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load categories."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  function openAddForm() {
    setEditingCategory(null);

    setFormData({
      name: "",
      description: "",
    });

    setError("");
    setShowForm(true);
  }

  function openEditForm(category) {
    setEditingCategory(category);

    setFormData({
      name: category.name,
      description: category.description || "",
    });

    setError("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingCategory(null);
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!formData.name.trim()) {
      setError("Please enter a category name.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingCategory) {
        await updateCategory(editingCategory.id, {
          name: formData.name.trim(),
          description: formData.description.trim(),
        });

        setSuccess("Category updated successfully.");
      } else {
        await createCategory({
          name: formData.name.trim(),
          description: formData.description.trim(),
        });

        setSuccess("Category created successfully.");
      }

      closeForm();
      await loadCategories();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to save category."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(category) {
    const nextStatus = !Boolean(category.is_active);

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus ? "activate" : "deactivate"
      } ${category.name}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await updateCategoryStatus(category.id, nextStatus);

      setSuccess(
        `Category ${nextStatus ? "activated" : "deactivated"} successfully.`
      );

      await loadCategories();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to update category status."
      );
    }
  }

  const filteredCategories = categories.filter((category) => {
    const matchesSearch =
      category.name.toLowerCase().includes(search.toLowerCase()) ||
      (category.description || "")
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "active" && Boolean(category.is_active)) ||
      (filter === "inactive" && !Boolean(category.is_active));

    return matchesSearch && matchesFilter;
  });

  const activeCount = categories.filter(
    (category) => Boolean(category.is_active)
  ).length;

  const inactiveCount = categories.length - activeCount;

  return (
    <div className="admin-categories page-container">
      <div className="dashboard-welcome">
        <div>
          <span className="eyebrow">ADMINISTRATION</span>
          <h1>Category Management</h1>
          <p>Organize and manage your CAFFORA product categories.</p>
        </div>

        <button
          className="button button-primary"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      <div className="category-stats">
        <div className="category-stat-card">
          <FolderOpen size={24} />
          <div>
            <span>Total Categories</span>
            <strong>{categories.length}</strong>
          </div>
        </div>

        <div className="category-stat-card">
          <ToggleRight size={24} />
          <div>
            <span>Active Categories</span>
            <strong>{activeCount}</strong>
          </div>
        </div>

        <div className="category-stat-card">
          <ToggleLeft size={24} />
          <div>
            <span>Inactive Categories</span>
            <strong>{inactiveCount}</strong>
          </div>
        </div>
      </div>

      {error && (
        <div className="category-message error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="category-message success-message">
          {success}
        </div>
      )}

      <div className="category-toolbar">
        <div className="category-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search categories..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="all">All Categories</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <button
          className="button button-outline"
          onClick={loadCategories}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="category-table-card">
        {loading ? (
          <div className="category-empty">
            Loading categories...
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="category-empty">
            No categories found.
          </div>
        ) : (
          <div className="category-table-wrapper">
            <table className="category-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCategories.map((category) => (
                  <tr key={category.id}>
                    <td>
                      <div className="category-name-cell">
                        <span className="category-icon">
                          <FolderOpen size={18} />
                        </span>
                        <div>
                          <strong>{category.name}</strong>
                          <small>Category #{category.id}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      {category.description || "No description"}
                    </td>

                    <td>
                      <span
                        className={`category-status ${
                          category.is_active
                            ? "active"
                            : "inactive"
                        }`}
                      >
                        {category.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="category-actions">
                        <button
                          className="category-action-button"
                          onClick={() => openEditForm(category)}
                          title="Edit category"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="category-action-button"
                          onClick={() => handleStatusChange(category)}
                          title="Change status"
                        >
                          {category.is_active ? (
                            <ToggleLeft size={19} />
                          ) : (
                            <ToggleRight size={19} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div
          className="category-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeForm();
            }
          }}
        >
          <div className="category-modal">
            <div className="category-modal-header">
              <div>
                <span className="eyebrow">CATEGORY DETAILS</span>
                <h2>
                  {editingCategory ? "Edit Category" : "Add Category"}
                </h2>
              </div>

              <button
                className="category-close-button"
                onClick={closeForm}
                type="button"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="category-form-group">
                <label htmlFor="category-name">Category Name</label>
                <input
                  id="category-name"
                  type="text"
                  name="name"
                  maxLength={80}
                  placeholder="e.g. Hot Beverages"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="category-form-group">
                <label htmlFor="category-description">
                  Description
                </label>
                <textarea
                  id="category-description"
                  name="description"
                  maxLength={255}
                  rows={4}
                  placeholder="Enter a short category description..."
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>

              <div className="category-modal-actions">
                <button
                  type="button"
                  className="button button-outline"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="button button-primary"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingCategory
                    ? "Update Category"
                    : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminCategories;
