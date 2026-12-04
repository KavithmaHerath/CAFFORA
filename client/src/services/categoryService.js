
import api from "./api";

// Get all categories for admin
export async function getAdminCategories() {
  const response = await api.get("/categories/admin");
  return response.data.categories;
}

// Create category
export async function createCategory(categoryData) {
  const response = await api.post("/categories", categoryData);
  return response.data;
}

// Update category
export async function updateCategory(id, categoryData) {
  const response = await api.put(`/categories/${id}`, categoryData);
  return response.data;
}

// Activate / Deactivate category
export async function updateCategoryStatus(id, isActive) {
  const response = await api.patch(`/categories/${id}/status`, {
    is_active: isActive,
  });

  return response.data;
}
