
import api from "./api";

export async function getCustomerDashboard() {
  const response = await api.get("/dashboard/customer");
  return response.data.dashboard;
}
