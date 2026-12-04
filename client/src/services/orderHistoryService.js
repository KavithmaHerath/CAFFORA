
import api from "./api";

export async function getCustomerOrderHistory() {
  const response = await api.get("/order-history");
  return response.data.orders;
}
