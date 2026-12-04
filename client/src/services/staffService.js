
import api from "./api";

export async function getStaff() {
  const response = await api.get("/staff");
  return response.data.staff;
}

export async function createStaff(staffData) {
  const response = await api.post("/staff", staffData);
  return response.data;
}

export async function updateStaff(id, staffData) {
  const response = await api.put(`/staff/${id}`, staffData);
  return response.data;
}

export async function updateStaffStatus(id, isActive) {
  const response = await api.patch(`/staff/${id}/status`, {
    isActive,
  });
  return response.data;
}
