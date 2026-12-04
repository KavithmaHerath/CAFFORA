
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Archive,
  Boxes,
  CirclePlus,
  Edit3,
  Package,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

import {
  getIngredients,
  createIngredient,
  updateIngredient,
  updateIngredientStock,
} from "../services/ingredientService";

import "../styles/AdminInventory.css";

function formatQuantity(value) {
  return Number(value || 0).toLocaleString(undefined, {
    maximumFractionDigits: 3,
  });
}

function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    "Something went wrong. Please try again."
  );
}

function AdminInventory() {
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");

  const [modalType, setModalType] = useState(null);
  const [selectedIngredient, setSelectedIngredient] = useState(null);

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const [formData, setFormData] = useState({
    name: "",
    unit: "",
    stock_quantity: "",
    reorder_level: "",
  });

  const [stockValue, setStockValue] = useState("");

  async function loadIngredients() {
    try {
      setLoading(true);
      const data = await getIngredients();
      setIngredients(data || []);
    } catch (error) {
      setMessage({
        type: "error",
        text: getErrorMessage(error),
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadIngredients();
  }, []);

  const stats = useMemo(() => {
    const total = ingredients.length;

    const lowStock = ingredients.filter(
      (item) => Number(item.is_low_stock) === 1
    ).length;

    const availableIngredients = ingredients.filter(
      (item) => Number(item.available_quantity || 0) > 0
    ).length;

    return {
      total,
      lowStock,
      availableIngredients,
    };
  }, [ingredients]);

  const filteredIngredients = useMemo(() => {
    return ingredients.filter((item) => {
      const matchesSearch = item.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      const isLowStock = Number(item.is_low_stock) === 1;

      const matchesFilter =
        filter === "all" ||
        (filter === "low" && isLowStock) ||
        (filter === "normal" && !isLowStock);

      return matchesSearch && matchesFilter;
    });
  }, [ingredients, searchTerm, filter]);

  function openAddModal() {
    setSelectedIngredient(null);
    setFormData({
      name: "",
      unit: "",
      stock_quantity: "",
      reorder_level: "",
    });
    setMessage({ type: "", text: "" });
    setModalType("add");
  }

  function openEditModal(ingredient) {
    setSelectedIngredient(ingredient);
    setFormData({
      name: ingredient.name,
      unit: ingredient.unit,
      stock_quantity: "",
      reorder_level: ingredient.reorder_level,
    });
    setMessage({ type: "", text: "" });
    setModalType("edit");
  }

  function openStockModal(ingredient) {
    setSelectedIngredient(ingredient);
    setStockValue(String(ingredient.stock_quantity));
    setMessage({ type: "", text: "" });
    setModalType("stock");
  }

  function closeModal() {
    if (saving) return;
    setModalType(null);
    setSelectedIngredient(null);
  }

  function handleFormChange(event) {
    const { name, value } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleIngredientSubmit(event) {
    event.preventDefault();
    setMessage({ type: "", text: "" });

    const stock = Number(formData.stock_quantity || 0);
    const reorder = Number(formData.reorder_level);

    if (!formData.name.trim() || !formData.unit.trim()) {
      setMessage({
        type: "error",
        text: "Please enter the ingredient name and unit.",
      });
      return;
    }

    if (
      !Number.isFinite(reorder) ||
      reorder < 0 ||
      (modalType === "add" && (!Number.isFinite(stock) || stock < 0))
    ) {
      setMessage({
        type: "error",
        text: "Please enter valid non-negative quantities.",
      });
      return;
    }

    const payload = {
      name: formData.name.trim(),
      unit: formData.unit.trim(),
      reorder_level: reorder,
    };

    try {
      setSaving(true);

      if (modalType === "add") {
        await createIngredient({
          ...payload,
          stock_quantity: stock,
        });

        setMessage({
          type: "success",
          text: "Ingredient added successfully.",
        });
      } else {
        await updateIngredient(selectedIngredient.id, payload);

        setMessage({
          type: "success",
          text: "Ingredient updated successfully.",
        });
      }

      setModalType(null);
      await loadIngredients();
    } catch (error) {
      setMessage({
        type: "error",
        text: getErrorMessage(error),
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleStockSubmit(event) {
    event.preventDefault();

    const stock = Number(stockValue);
    const reserved = Number(selectedIngredient?.reserved_quantity || 0);

    if (!Number.isFinite(stock) || stock < reserved) {
      setMessage({
        type: "error",
        text: `Stock cannot be lower than reserved quantity (${formatQuantity(reserved)}).`,
      });
      return;
    }

    try {
      setSaving(true);

      await updateIngredientStock(selectedIngredient.id, stock);

      setModalType(null);
      setMessage({
        type: "success",
        text: "Stock updated successfully.",
      });

      await loadIngredients();
    } catch (error) {
      setMessage({
        type: "error",
        text: getErrorMessage(error),
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-inventory">
      <div className="inventory-heading">
        <div>
          <span className="inventory-eyebrow">INVENTORY CONTROL</span>
          <h1>Inventory Management</h1>
          <p>
            Track ingredients, monitor stock levels and manage your supplies.
          </p>
        </div>

        <button className="inventory-primary-button" onClick={openAddModal}>
          <CirclePlus size={18} />
          Add Ingredient
        </button>
      </div>

      {message.text && (
        <div className={`inventory-message ${message.type}`}>
          <span>{message.text}</span>
          <button
            type="button"
            onClick={() => setMessage({ type: "", text: "" })}
            aria-label="Dismiss message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      <div className="inventory-stats">
        <div className="inventory-stat-card">
          <div className="inventory-stat-icon brown">
            <Boxes size={22} />
          </div>
          <div>
            <span>Total Ingredients</span>
            <strong>{stats.total}</strong>
            <small>Registered ingredients</small>
          </div>
        </div>

        <div className="inventory-stat-card">
          <div className="inventory-stat-icon orange">
            <AlertTriangle size={22} />
          </div>
          <div>
            <span>Low Stock Items</span>
            <strong>{stats.lowStock}</strong>
            <small>At or below reorder level</small>
          </div>
        </div>

        <div className="inventory-stat-card">
          <div className="inventory-stat-icon green">
            <Archive size={22} />
          </div>
          <div>
            <span>Ingredients In Stock</span>
            <strong>{stats.availableIngredients}</strong>
            <small>Ingredients with available quantity</small>
          </div>
        </div>
      </div>

      {stats.lowStock > 0 && (
        <div className="inventory-alert">
          <AlertTriangle size={20} />
          <div>
            <strong>Low stock attention needed</strong>
            <p>
              {stats.lowStock} ingredient(s) are at or below their reorder
              level. Review the stock list below.
            </p>
          </div>
        </div>
      )}

      <div className="inventory-content-card">
        <div className="inventory-toolbar">
          <div>
            <h2>Ingredient Stock</h2>
            <p>View and manage your ingredient quantities.</p>
          </div>

          <button
            className="inventory-refresh-button"
            type="button"
            onClick={loadIngredients}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="inventory-filters">
          <div className="inventory-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search ingredients..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter ingredients"
          >
            <option value="all">All ingredients</option>
            <option value="low">Low stock</option>
            <option value="normal">Normal stock</option>
          </select>
        </div>

        <div className="inventory-table-wrapper">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>Ingredient</th>
                <th>Total Stock</th>
                <th>Reserved</th>
                <th>Available</th>
                <th>Reorder Level</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="inventory-empty">
                    Loading ingredients...
                  </td>
                </tr>
              ) : filteredIngredients.length === 0 ? (
                <tr>
                  <td colSpan="7" className="inventory-empty">
                    <Package size={30} />
                    <strong>No ingredients found</strong>
                    <span>Try another search or add a new ingredient.</span>
                  </td>
                </tr>
              ) : (
                filteredIngredients.map((ingredient) => {
                  const isLow =
                    Number(ingredient.is_low_stock) === 1;

                  return (
                    <tr key={ingredient.id}>
                      <td>
                        <div className="inventory-ingredient">
                          <div className="inventory-ingredient-icon">
                            <Package size={19} />
                          </div>
                          <div>
                            <strong>{ingredient.name}</strong>
                            <small>{ingredient.unit}</small>
                          </div>
                        </div>
                      </td>

                      <td>
                        {formatQuantity(ingredient.stock_quantity)}{" "}
                        {ingredient.unit}
                      </td>

                      <td>
                        {formatQuantity(ingredient.reserved_quantity)}{" "}
                        {ingredient.unit}
                      </td>

                      <td className="inventory-available">
                        {formatQuantity(ingredient.available_quantity)}{" "}
                        {ingredient.unit}
                      </td>

                      <td>
                        {formatQuantity(ingredient.reorder_level)}{" "}
                        {ingredient.unit}
                      </td>

                      <td>
                        <span
                          className={`inventory-status ${
                            isLow ? "low" : "normal"
                          }`}
                        >
                          {isLow ? "Low Stock" : "In Stock"}
                        </span>
                      </td>

                      <td>
                        <div className="inventory-actions">
                          <button
                            type="button"
                            title="Edit ingredient"
                            aria-label={`Edit ${ingredient.name}`}
                            onClick={() => openEditModal(ingredient)}
                          >
                            <Edit3 size={16} />
                          </button>

                          <button
                            type="button"
                            title="Update stock"
                            aria-label={`Update stock for ${ingredient.name}`}
                            onClick={() => openStockModal(ingredient)}
                          >
                            <RefreshCw size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="inventory-table-footer">
          Showing {filteredIngredients.length} of {ingredients.length}{" "}
          ingredients
        </div>
      </div>

      {modalType && (
        <div className="inventory-modal-overlay" onMouseDown={closeModal}>
          <div
            className="inventory-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="inventory-modal-header">
              <div>
                <span className="inventory-eyebrow">
                  {modalType === "stock" ? "STOCK CONTROL" : "INVENTORY"}
                </span>
                <h2>
                  {modalType === "add"
                    ? "Add Ingredient"
                    : modalType === "edit"
                    ? "Edit Ingredient"
                    : "Update Stock"}
                </h2>
              </div>

              <button
                type="button"
                className="inventory-modal-close"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {modalType === "stock" ? (
              <form onSubmit={handleStockSubmit}>
                <div className="inventory-selected-item">
                  <Package size={20} />
                  <div>
                    <strong>{selectedIngredient?.name}</strong>
                    <span>
                      Current stock:{" "}
                      {formatQuantity(selectedIngredient?.stock_quantity)}{" "}
                      {selectedIngredient?.unit}
                    </span>
                  </div>
                </div>

                <div className="inventory-form-group">
                  <label htmlFor="stock_quantity">New total stock</label>
                  <input
                    id="stock_quantity"
                    type="number"
                    min={selectedIngredient?.reserved_quantity || 0}
                    step="0.001"
                    value={stockValue}
                    onChange={(event) => setStockValue(event.target.value)}
                    required
                  />
                  <small>
                    Reserved quantity:{" "}
                    {formatQuantity(selectedIngredient?.reserved_quantity)}{" "}
                    {selectedIngredient?.unit}
                  </small>
                </div>

                <div className="inventory-modal-actions">
                  <button
                    type="button"
                    className="inventory-secondary-button"
                    onClick={closeModal}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inventory-primary-button"
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Update Stock"}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleIngredientSubmit}>
                <div className="inventory-form-group">
                  <label htmlFor="ingredient_name">Ingredient Name</label>
                  <input
                    id="ingredient_name"
                    name="name"
                    type="text"
                    maxLength="120"
                    placeholder="e.g. Coffee Beans"
                    value={formData.name}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="inventory-form-group">
                  <label htmlFor="ingredient_unit">Unit</label>
                  <input
                    id="ingredient_unit"
                    name="unit"
                    type="text"
                    maxLength="20"
                    placeholder="e.g. kg, ml, pieces"
                    value={formData.unit}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                {modalType === "add" && (
                  <div className="inventory-form-group">
                    <label htmlFor="ingredient_stock">
                      Initial Stock Quantity
                    </label>
                    <input
                      id="ingredient_stock"
                      name="stock_quantity"
                      type="number"
                      min="0"
                      step="0.001"
                      placeholder="Enter initial stock"
                      value={formData.stock_quantity}
                      onChange={handleFormChange}
                    />
                  </div>
                )}

                <div className="inventory-form-group">
                  <label htmlFor="ingredient_reorder">
                    Reorder Level
                  </label>
                  <input
                    id="ingredient_reorder"
                    name="reorder_level"
                    type="number"
                    min="0"
                    step="0.001"
                    placeholder="Enter minimum stock level"
                    value={formData.reorder_level}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="inventory-modal-actions">
                  <button
                    type="button"
                    className="inventory-secondary-button"
                    onClick={closeModal}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inventory-primary-button"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : modalType === "add"
                      ? "Add Ingredient"
                      : "Save Changes"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminInventory;
