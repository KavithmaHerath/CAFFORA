
import api from "./api";

// API base URL එකෙන් /api කොටස ඉවත් කර image origin එක ලබාගන්නවා.
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");

function formatImageUrl(imageUrl) {
  if (!imageUrl) return "";

  // Already absolute URL නම් එයම භාවිතා කරන්න.
  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
    return imageUrl;
  }

  // Uploaded image path එක backend origin එක සමඟ සම්බන්ධ කරන්න.
  return `${API_ORIGIN}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
}

function formatProduct(product) {
  return {
    id: product.id,
    name: product.name,
    category: product.category_name || "",
    categoryId: product.category_id,
    description: product.description || "",
    price: Number(product.base_price),
    image: formatImageUrl(product.image_url),
    featured: Boolean(product.is_featured),
    isAvailable: Boolean(product.is_available),
    variants: product.variants || [],
  };
}

// --------------------------------------------------
// PUBLIC PRODUCT SERVICES
// --------------------------------------------------

export async function getProducts(params = {}) {
  const response = await api.get("/products", { params });

  return response.data.products.map(formatProduct);
}

export async function getProductById(id) {
  const response = await api.get(`/products/${id}`);

  return formatProduct(response.data.product);
}

export async function getCategories() {
  const response = await api.get("/products/categories");

  return response.data.categories;
}

// --------------------------------------------------
// ADMIN PRODUCT SERVICES
// --------------------------------------------------

export async function getAdminProducts() {
  const response = await api.get("/products/admin/all");

  return response.data.products.map(formatProduct);
}

export async function createProduct(productData) {
  const formData = new FormData();

  formData.append("name", productData.name);
  formData.append("description", productData.description || "");
  formData.append("base_price", productData.base_price);
  formData.append("category_id", productData.category_id);
  formData.append("is_featured", String(productData.is_featured));

  if (productData.image) {
    formData.append("image", productData.image);
  }

  const response = await api.post("/products", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
}

export async function updateProduct(id, productData) {
  const formData = new FormData();

  formData.append("name", productData.name);
  formData.append("description", productData.description || "");
  formData.append("base_price", productData.base_price);
  formData.append("category_id", productData.category_id);
  formData.append("is_featured", String(productData.is_featured));

  if (productData.image) {
    formData.append("image", productData.image);
  }

  const response = await api.put(`/products/${id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
}

export async function updateProductAvailability(id, isAvailable) {
  const response = await api.patch(
    `/products/${id}/availability`,
    {
      is_available: isAvailable,
    }
  );

  return response.data;
}
