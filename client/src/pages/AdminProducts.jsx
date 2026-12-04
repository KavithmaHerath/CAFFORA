
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  RefreshCw,
  Package,
  X,
  ImagePlus,
} from "lucide-react";

import {
  getAdminProducts,
  getCategories,
  createProduct,
  updateProduct,
  updateProductAvailability,
} from "../services/productService";

function formatCurrency(amount) {
  return `Rs. ${Number(amount || 0).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

const initialForm = {
  name: "",
  description: "",
  base_price: "",
  category_id: "",
  is_featured: false,
  image: null,
};

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [preview, setPreview] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [productData, categoryData] = await Promise.all([
        getAdminProducts(),
        getCategories(),
      ]);

      setProducts(productData);
      setCategories(categoryData);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load products."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openAddForm() {
    setEditingProduct(null);
    setForm(initialForm);
    setPreview("");
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function openEditForm(product) {
    setEditingProduct(product);

    setForm({
      name: product.name,
      description: product.description || "",
      base_price: String(product.price),
      category_id: String(product.categoryId),
      is_featured: product.featured,
      image: null,
    });

    setPreview(product.image || "");
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingProduct(null);
    setForm(initialForm);
    setPreview("");
  }

  function handleChange(event) {
    const { name, value, type, checked, files } = event.target;

    if (name === "image") {
      const file = files?.[0];

      if (!file) return;

      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
      ];

      if (!allowedTypes.includes(file.type)) {
        setError("Please select a JPG, PNG or WEBP image.");
        event.target.value = "";
        return;
      }

      if (file.size > 2 * 1024 * 1024) {
        setError("Image size must be less than 2 MB.");
        event.target.value = "";
        return;
      }

      setError("");

      setForm((previous) => ({
        ...previous,
        image: file,
      }));

      setPreview(URL.createObjectURL(file));
      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.name.trim()) {
      setError("Product name is required.");
      return;
    }

    if (
      !Number.isFinite(Number(form.base_price)) ||
      Number(form.base_price) <= 0
    ) {
      setError("Please enter a valid product price.");
      return;
    }

    if (!form.category_id) {
      setError("Please select a category.");
      return;
    }

    setSaving(true);

    try {
      const productData = {
        ...form,
        name: form.name.trim(),
        base_price: Number(form.base_price),
      };

      if (editingProduct) {
        await updateProduct(editingProduct.id, productData);
        setSuccess("Product updated successfully.");
      } else {
        await createProduct(productData);
        setSuccess("Product added successfully.");
      }

      closeForm();
      await loadData();
      setSuccess(
        editingProduct
          ? "Product updated successfully."
          : "Product added successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save product."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleAvailability(product) {
    const newAvailability = !product.isAvailable;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newAvailability ? "enable" : "disable"
      } ${product.name}?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await updateProductAvailability(
        product.id,
        newAvailability
      );

      setProducts((previous) =>
        previous.map((item) =>
          item.id === product.id
            ? { ...item, isAvailable: newAvailability }
            : item
        )
      );

      setSuccess(
        newAvailability
          ? "Product enabled successfully."
          : "Product disabled successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update product availability."
      );
    }
  }

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.category.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "available" && product.isAvailable) ||
      (filter === "unavailable" && !product.isAvailable);

    return matchesSearch && matchesFilter;
  });

  return (
    <main className="page-section container admin-products">

      {/* Page Header */}
      <section className="dashboard-welcome">
        <div>
          <span className="eyebrow">CAFFORA MANAGEMENT</span>
          <h1>Product Management</h1>
          <p>Manage your coffee menu and product information.</p>
        </div>

        <button
          type="button"
          className="button button-primary"
          onClick={openAddForm}
        >
          <Plus size={17} />
          Add Product
        </button>
      </section>

      {/* Messages */}
      {error && (
        <div className="admin-product-message error">
          {error}
        </div>
      )}

      {success && (
        <div className="admin-product-message success">
          {success}
        </div>
      )}

      {/* Toolbar */}
      <section className="admin-products-toolbar">
        <div className="admin-product-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="all">All Products</option>
          <option value="available">Available</option>
          <option value="unavailable">Unavailable</option>
        </select>

        <button
          type="button"
          className="button button-outline"
          onClick={loadData}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </section>

      {/* Product List */}
      <section className="admin-products-list">

        {loading ? (
          <p className="admin-products-empty">
            Loading products...
          </p>
        ) : filteredProducts.length === 0 ? (
          <div className="admin-products-empty">
            <Package size={35} />
            <h3>No products found</h3>
            <p>Try another search or add a new product.</p>
          </div>
        ) : (
          <div className="admin-products-table-wrapper">
            <table className="admin-products-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Featured</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="admin-product-info">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                          />
                        ) : (
                          <div className="admin-product-no-image">
                            <Package size={22} />
                          </div>
                        )}

                        <div>
                          <strong>{product.name}</strong>
                          <span>{product.description}</span>
                        </div>
                      </div>
                    </td>

                    <td>{product.category}</td>

                    <td>{formatCurrency(product.price)}</td>

                    <td>{product.featured ? "Yes" : "No"}</td>

                    <td>
                      <span
                        className={
                          product.isAvailable
                            ? "admin-product-status available"
                            : "admin-product-status unavailable"
                        }
                      >
                        {product.isAvailable
                          ? "Available"
                          : "Unavailable"}
                      </span>
                    </td>

                    <td>
                      <div className="admin-product-actions">
                        <button
                          type="button"
                          className="product-action-edit"
                          onClick={() => openEditForm(product)}
                          title="Edit product"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          className="product-action-toggle"
                          onClick={() => handleAvailability(product)}
                        >
                          {product.isAvailable
                            ? "Disable"
                            : "Enable"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </section>

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="admin-product-modal-overlay">
          <section
            className="admin-product-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-form-title"
          >
            <div className="admin-product-modal-header">
              <div>
                <span className="eyebrow">
                  CATALOG MANAGEMENT
                </span>

                <h2 id="product-form-title">
                  {editingProduct ? "Edit Product" : "Add New Product"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="admin-product-close"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="admin-product-form-grid">

                <div className="admin-product-field full">
                  <label htmlFor="product-name">
                    Product Name *
                  </label>

                  <input
                    id="product-name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Caramel Latte"
                    required
                  />
                </div>

                <div className="admin-product-field">
                  <label htmlFor="product-price">
                    Price (LKR) *
                  </label>

                  <input
                    id="product-price"
                    name="base_price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.base_price}
                    onChange={handleChange}
                    placeholder="950.00"
                    required
                  />
                </div>

                <div className="admin-product-field">
                  <label htmlFor="product-category">
                    Category *
                  </label>

                  <select
                    id="product-category"
                    name="category_id"
                    value={form.category_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select category</option>

                    {categories.map((category) => (
                      <option
                        key={category.id}
                        value={category.id}
                      >
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="admin-product-field full">
                  <label htmlFor="product-description">
                    Description
                  </label>

                  <textarea
                    id="product-description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe your product..."
                    rows="3"
                  />
                </div>

                <div className="admin-product-field full">
                  <label htmlFor="product-image">
                    Product Image
                  </label>

                  <label
                    htmlFor="product-image"
                    className="admin-product-upload"
                  >
                    {preview ? (
                      <img
                        src={preview}
                        alt="Product preview"
                      />
                    ) : (
                      <>
                        <ImagePlus size={30} />
                        <span>Click to upload product image</span>
                        <small>JPG, PNG or WEBP · Maximum 2 MB</small>
                      </>
                    )}
                  </label>

                  <input
                    id="product-image"
                    name="image"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleChange}
                    hidden
                  />
                </div>

                <div className="admin-product-field full">
                  <label className="admin-product-checkbox">
                    <input
                      type="checkbox"
                      name="is_featured"
                      checked={form.is_featured}
                      onChange={handleChange}
                    />
                    <span>Mark as featured product</span>
                  </label>
                </div>

              </div>

              {error && (
                <div className="admin-product-message error">
                  {error}
                </div>
              )}

              <div className="admin-product-form-actions">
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
                    : editingProduct
                    ? "Update Product"
                    : "Save Product"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

    </main>
  );
}

export default AdminProducts;
