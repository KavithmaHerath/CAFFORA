
import api from "./api";

// --------------------------------------------------
// GET ADMIN DASHBOARD
// --------------------------------------------------

export async function getAdminDashboard(page = 1) {
  const response = await api.get(
    `/admin/dashboard?page=${page}`
  );

  return response.data.dashboard;
}
