
import api from "./api";

export async function getBaristaOrders() {
  const response = await api.get("/barista/orders");
  return response.data.orders;
}

export async function updateBaristaOrderStatus(orderId, status) {
  const response = await api.patch(
    `/barista/orders/${orderId}/status`,
    { status }
  );

  return response.data;
}
