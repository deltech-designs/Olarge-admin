import api from "./api";

const unwrapList = (payload: unknown, keys: string[]) => {
  const root = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
  if (Array.isArray(payload)) return payload;
  for (const key of keys) if (Array.isArray(root[key])) return root[key];
  if (root.data && typeof root.data === "object") return unwrapList(root.data, keys);
  return [];
};

export const operationsService = {
  async analytics() { const response = await api.get("/analytics/admin"); return response.data; },
  async users() { const response = await api.get("/users/admin/users"); return unwrapList(response.data, ["users", "items"]); },
  async payouts() { const response = await api.get("/payouts/admin"); return unwrapList(response.data, ["payouts", "items"]); },
  async returns() { const response = await api.get("/returns/admin"); return unwrapList(response.data, ["returns", "items"]); },
  async disputes() { const response = await api.get("/disputes/admin"); return unwrapList(response.data, ["disputes", "items"]); },
  async updatePayout(id: string, status: string, notes?: string) { return api.patch(`/payouts/${id}/status`, { status, notes }); },
  async reviewKyc(userId: string, status: string, notes?: string) { return api.patch(`/users/kyc/${userId}/review`, { status, notes }); },
};
