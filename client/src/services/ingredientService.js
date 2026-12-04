
import api from "./api";

export async function getIngredients() {
  const response = await api.get("/ingredients");
  return response.data.ingredients;
}

export async function createIngredient(ingredientData) {
  const response = await api.post("/ingredients", ingredientData);
  return response.data;
}

export async function updateIngredient(id, ingredientData) {
  const response = await api.put(`/ingredients/${id}`, ingredientData);
  return response.data;
}

export async function updateIngredientStock(id, stockQuantity) {
  const response = await api.patch(`/ingredients/${id}/stock`, {
    stock_quantity: stockQuantity,
  });
  return response.data;
}
