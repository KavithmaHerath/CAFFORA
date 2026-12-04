
import api from "./api";

export async function getCashierOrders() {
  const response = await api.get("/cashier/orders");
  return response.data.orders;
}

export async function completeCashPayment(orderId) {
  const response = await api.patch(
    `/cashier/orders/${orderId}/payment`
  );

  return response.data;
}

export async function getCashierReceipt(orderId) {
  const response = await api.get(
    `/cashier/orders/${orderId}/receipt`
  );

  return response.data.receipt;
}
