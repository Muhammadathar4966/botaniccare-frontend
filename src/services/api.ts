// ===============================
// BASE URL
// ===============================
const BASE_URL =
  // process.env.EXPO_PUBLIC_API_URL || // for future Azure deployment
  'https://herniated-arden-hemistichal.ngrok-free.dev/api'; // ⚠️ Ngrok URL for testing
// const BASE_URL =
//   'http://botaniccare360-backend-env.eba-g9gt2fjc.ap-southeast-2.elasticbeanstalk.com/api';

// ===============================
// CORE REQUEST HANDLER
// ===============================
const request = async (
  endpoint: string,
  method: string = 'GET',
  body?: any,
  token?: string,
  isFormData: boolean = false
) => {
  const headers: any = {};
  if (!isFormData) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method,
    headers,
    body: isFormData
      ? body
      : body
      ? JSON.stringify(body)
      : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.message || 'Request failed');
  }

  return data || {};
};

// ===============================
// AUTH
// ===============================
export const authApi = {
  login: (data: any) => request('/auth/login', 'POST', data),
  register: (data: any) => request('/auth/register', 'POST', data),
  updateFcmToken: (fcmToken: string, token?: string) =>
    request('/auth/update-fcm-token', 'PATCH', { fcmToken }, token),
  logout: (token?: string, fcmToken?: string) =>
    request('/auth/remove-fcm-token', 'DELETE', { fcmToken }, token),
};

// ===============================
// NOTIFICATIONS
// ===============================
export const notificationApi = {
  dashboardEntry: (token?: string) =>
    request('/notifications/dashboard-entry', 'POST', undefined, token),
  getMy: (token?: string) => request('/notifications/my', 'GET', undefined, token),
  markRead: (id: string, token?: string) =>
    request(`/notifications/${id}/read`, 'PATCH', undefined, token),
};

// ===============================
// DISEASE
// ===============================
export const diseaseApi = {
  detect: (formData: FormData, token: string) =>
    request('/disease/detect', 'POST', formData, token, true),
};

// ===============================
// PLANTS
// ===============================
export const plantApi = {
  create: (data: any, token?: string) => request('/plants', 'POST', data, token),
  getOverview: (token?: string) => request('/plants/overview', 'GET', undefined, token),
  deletePlant: (plantId: string, token?: string) =>
    request(`/plants/${plantId}`, 'DELETE', undefined, token),
  getPlantTypes: () => request('/plants/types', 'GET'), // ✅ new
};

// ===============================
// INSIGHTS
// ===============================
export const insightsApi = {
  plantInsights: (plantId: string, token?: string) =>
    request(`/insights/${plantId}`, 'GET', undefined, token),
  latestReading: (plantId: string, token?: string) =>
    request(`/insights/${plantId}/latest`, 'GET', undefined, token).catch(() => ({})),
  graphData: (plantId: string, range = '24h', token?: string) =>
    request(`/insights/${plantId}/graph?range=${range}`, 'GET', undefined, token).catch(() => []),
  summary: (plantId: string, token?: string) =>
    request(`/insights/${plantId}/summary`, 'GET', undefined, token).catch(() => ({})),
};

// ===============================
// ADMIN
// ===============================
export const adminApi = {
  getDashboardStats: (token?: string) => request('/admin/dashboard', 'GET', undefined, token),
  getNotifications: (token?: string) => request('/admin/notifications', 'GET', undefined, token),
  getUsers: (token?: string) => request('/admin/users', 'GET', undefined, token),
  getUserById: (id: string, token?: string) =>
    request(`/admin/users/${id}`, 'GET', undefined, token),
  updateUser: (id: string, data: any, token?: string) =>
    request(`/admin/users/${id}`, 'PUT', data, token),
  deleteUser: (id: string, token?: string) =>
    request(`/admin/users/${id}`, 'DELETE', undefined, token),
  getMaintenanceAdmin: (token?: string) => request('/maintenance/admin', 'GET', undefined, token),
  respondMaintenance: (id: string, data: any, token?: string) =>
    request(`/maintenance/admin/${id}`, 'PUT', data, token),
};

// ===============================
// USER
// ===============================
export const userApi = {
  createMaintenance: (data: any, token?: string) =>
    request('/maintenance', 'POST', data, token),
  getMaintenanceUser: (token?: string) => request('/maintenance/my', 'GET', undefined, token),
  deleteMaintenance: (id: string, token?: string) =>
    request(`/maintenance/${id}`, 'DELETE', undefined, token),
};

// ===============================
// SELL PLANTS
// ===============================
export const sellPlantApi = {
  addPlant: (data: FormData, token?: string) => request('/sell-plants', 'POST', data, token, true),
  deletePlant: (id: string, token?: string) => request(`/sell-plants/${id}`, 'DELETE', undefined, token),
  getAllAdmin: (token?: string) => request('/sell-plants/admin/all', 'GET', undefined, token),
  updateAdmin: (id: string, data: any, token?: string) =>
    request(`/sell-plants/admin/${id}`, 'PUT', data, token),
  getAll: () => request('/sell-plants', 'GET'),
  getById: (id: string) => request(`/sell-plants/${id}`, 'GET'),
};

// ===============================
// ORDERS
// ===============================
export const orderApi = {
  create: (data: any, token?: string) => request('/orders', 'POST', data, token),
  myOrders: (token?: string) => request('/orders/my', 'GET', undefined, token),
  allOrders: (token?: string) => request('/orders', 'GET', undefined, token),
  updateStatus: (id: string, status: string, token?: string) =>
    request(`/orders/${id}`, 'PUT', { status }, token),
};

// ===============================
// CHATBOT & SUPPORT
// ===============================
export const chatbotApi = {
  query: (message: string, token?: string) => request('/chatbot', 'POST', { message }, token),
  createSupportTicket: (subject: string, message: string, token?: string) =>
    request('/support', 'POST', { subject, message }, token),
  listSupportTickets: (token?: string) => request('/support', 'GET', undefined, token),
};

// ===============================
// DEVICES
// ===============================
export const deviceApi = {
  register: (data: { deviceId: string; name?: string }, token?: string) =>
    request('/devices/register', 'POST', data, token),
  assignToPlant: (data: { deviceId: string; plantId: string }, token?: string) =>
    request('/devices/assign', 'POST', data, token),
  checkDevice: (deviceId: string, token?: string) =>
    request(`/devices/check/${deviceId}`, 'GET', undefined, token), // ✅ new
};
