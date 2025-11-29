import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000", // backend base URL
});

// Add request interceptor to include auth token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for better error handling
API.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Error:", error);
    return Promise.reject(error);
  }
);

export const registerUser = (data) => API.post("/user/register", data);
export const loginUser = (data) => API.post("/user/login", data);
export const logoutUser = (data) => API.post("/user/logout", data);
export const fetchByToken = (token) => API.post(`/user/fetchByToken/${token}`);
export const fetchUser = (id) => API.post(`/user/fetch/${id}`);
export const getAllUsers = () => API.get("/admin/getAllUsers");
export const getAllProfessors = () => API.post("/getAllProfessors");
export const createWorkShop = (data) => API.post("/createWorkShop", data);
export const getWorkShop = (id) => API.post(`/getWorkShop/${id}`);
export const updateWorkShop = (id, data) =>
  API.post(`/updateWorkShop/${id}`, data);
export const deleteWorkShop = (id) => API.delete(`/workShops/${id}`);
export const getProfessorWorkShops = (data) =>
  API.post("/getProfessorWorkShops", data);
export const getAllWorkshops = () => API.post("/getAllWorkshops");
export const acceptWorkshop = (id) => API.post(`/acceptWorkshop/${id}`);
export const rejectWorkshop = (id) => API.post(`/rejectWorkshop/${id}`);
export const requestWorkshopEdits = (id, data) =>
  API.post(`/requestWorkshopEdits/${id}`, data);

export const approveWorkShop = (id) => API.post(`/approveWorkShop/${id}`);
export const rejectWorkShop = (id) => API.post(`/rejectWorkShop/${id}`);
export const requestEditWorkShop = (id, data) =>
  API.post(`/requestEditWorkShop/${id}`, data);
export const getBazaars = () => API.get("/bazaars");
export const getBazaar = (id) => API.get(`/bazaars/${id}`);
export const createBazaar = (data) => API.post("/bazaars", data);
export const updateBazaar = (id, data) => API.put(`/bazaars/${id}`, data);
export const getAllApplications = () => API.post("/bazaars/getAllApplications");
export const acceptApplication = (id) =>
  API.post(`/bazaars/acceptApplication/${id}`);
export const rejectApplication = (id) =>
  API.post(`/bazaars/rejectApplication/${id}`);
export const acceptBoothApplication = (id) =>
  API.post(`/bazaars/acceptBoothApplication/${id}`);
export const rejectBoothApplication = (id) =>
  API.post(`/bazaars/rejectBoothApplication/${id}`);
export const cancelParticipationRequest = (params) =>
  API.delete("bazaars/applications/cancel", { params });

export const deleteBazaar = (id) => API.delete(`/bazaars/${id}`);
export const getTrips = () => API.get("/trips");
export const getTrip = (id) => API.get(`/trips/${id}`);
export const createTrip = (data) => API.post("/trips", data);
export const updateTrip = (id, data) => API.put(`/trips/${id}`, data);
export const deleteTrip = (id) => API.delete(`/trips/${id}`);
export const getConferences = () => API.get("/conferences");
export const getConference = (id) => API.get(`/conferences/${id}`);
export const createConference = (data) => API.post("/conferences", data);
export const updateConference = (id, data) =>
  API.put(`/conferences/${id}`, data);
export const deleteConference = (id) => API.delete(`/conferences/${id}`);
export const getGymSessions = () => API.get("/gymSessions");
export const getGymSession = (id) => API.get(`/gymSessions/${id}`);
export const createGymSession = (data) => API.post("/gymSessions", data);
export const updateGymSession = (id, data) =>
  API.put(`/gymSessions/${id}`, data);
export const deleteGymSession = (id) => API.delete(`/gymSessions/${id}`);
export const getAllCourts = () => API.get("/courts");
export const getCourtsByType = (type) => API.get(`/courts/type/${type}`);
export const getCourt = (id) => API.get(`/courts/${id}`);
export const createCourt = (data) => API.post(`/courts`, data);
export const bookCourt = (id, data) => API.patch(`/courts/${id}/book`, data);
export const deleteCourt = (id) => API.delete(`/courts/${id}`);
export const viewBazaars = () => API.get("/bazaars");
export const viewBazaar = (id) => API.get(`/bazaars/${id}`);
export const applyBazaar = (id, data) => API.post(`/bazaars/${id}/apply`, data);
export const viewApplications = (id) => API.get(`/bazaars/${id}/applications`);
export const viewParticipatingBazaars = (id) =>
  API.get(`/bazaars/${id}/participating`);
export const applyPlatformBooth = (id, data) =>
  API.post(`/bazaars/${id}/platform/apply`, data);
export const viewPlatformApplications = (id) =>
  API.get(`/bazaars/${id}/platform/applications`);
export const getUnverifiedStaff = () => API.get(`/admin/getStaff`);
export const updateStaffRole = (data) => API.patch(`/admin/setRole`, data);
export const verifyStaffMember = (data) =>
  API.post(`/admin/verify-account`, data);
export const verifyEmail = (token) => API.get(`/user/verify/${token}`);
export const getSuperUsers = (data) => API.post(`/admin/getSuperUsers`, data);
export const deleteSuperUser = (email) =>
  API.post(`/admin/delete-superuser`, email);
export const createSuperUser = (data) =>
  API.post(`/admin/create-superuser`, data);

export const participateTrip = (data) =>
  API.patch("/user/joinOrLeaveTrip", data);
export const attendWorkshop = (data) =>
  API.patch("/user/joinOrLeaveWorkshop", data);
export const attendGymSession = (data) =>
  API.patch("/user/joinOrLeaveGymSession", data);
export const myEvents = (id) => API.post("/user/my-registered-events", id);
export const getUserNotifications = (data) =>
  API.post("/user/getUserNotifications", data);

export const createNotification = (data) =>
  API.post("/user/create-notification", data);

// Reporting and Event Office helpers
export const getAttendeesReport = (params) =>
  API.get("/reports/attendees", { params });

export const getSalesReport = () => API.get("/reports/sales");

export const getNameSuggestions = (params) =>
  API.get("/user/name-suggestions", { params });

// Exports / binary downloads
export const exportRegistrations = (params) =>
  API.get("/reports/export-registrations", {
    params,
    responseType: "blob",
    timeout: 30000, // 30 second timeout for large files
  });

export const getEventQr = (params) =>
  API.get("/reports/qr", {
    params,
    responseType: "blob",
  });

export const getEventQrPdf = (params) =>
  API.get("/reports/qr-pdf", {
    params,
    responseType: "blob",
  });

// Events Office Tools API endpoints
export const exportToXLSX = (params) =>
  API.get("/reports/export-xlsx", {
    params,
    responseType: "blob",
    timeout: 30000, // 30 second timeout for large files
  });

export const generateQRCode = (params) =>
  API.get("/reports/generate-qr", {
    params,
    responseType: "blob",
  });

export const blockUser = (data) => API.post("/user/blockUser", data);
export const archiveEvent = (data) => API.post("/user/archive-event", data);
export const updateEmail = (data) => API.patch("/user/update-email", data);
export const notifyCancellation = (data) =>
  API.post("/user/notify-cancel", data);
export const applyLoyaltyProgram = (data) =>
  API.post("/user/apply-loyalty-program", data);
export const cancelLoyaltyProgramApplication = (data) =>
  API.post("/user/cancel-loyalty-program", data);
export const approveLoyaltyProgram = (data) =>
  API.post("/user/approve-loyalty-program", data);
export const rejectLoyaltyProgram = (data) =>
  API.post("/user/reject-loyalty-program", data);
export const rateEvent = (data) => API.post("/user/rateEvent", data);
export const setRestriction = (data) => API.post("/user/restrict", data);
export const addToFav = (data) => API.post("/user/add-to-fav", data);
export const getFavEvents = (data) => API.post("/user/get-fav-events", data);
export const postComment = (data) => API.post("/user/post-comment", data);
export const deleteComment = (data) => API.post("/user/delete-comment", data);

export const createPaymentInvoice = (data) => API.post("/payments", data);
export const getPaymentInvoicesByVendor = (id) => API.get(`/payments/${id}`);
export const updatePaymentInvoiceStatus = ({ name, vendor_id, status }) =>
  API.put(`/payments/${encodeURIComponent(name)}/${vendor_id}`, { status });
export const deletePaymentInvoice = (id) => API.delete(`/payments/${id}`);

export const uploadCompanyVerificationDocs = (vendorId, formData) =>
  API.post(`/company/${vendorId}/docs`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

export const viewWallet = (data) => API.post("/user/wallet", data);

export const payWithCard = (data) => API.post("/user-payments/stripe", data);

export const payWithWallet = (data) => API.post("/user-payments/wallet", data);

export const refundEventPayment = (data) =>
  API.post("/user-payments/refund", data);

export const getAllEvents = () => API.get("/user/all-events");

export const getCompanyDocuments = (vendorId) =>
  API.get(`/company/${vendorId}/docs`);

export const getFileDownloadUrl = (fileId) =>
  fileId ? `${API.defaults.baseURL}/files/${fileId}` : null;

// Poll API endpoints
export const getAllPolls = () => API.get("/polls");
export const getActivePolls = () => API.get("/polls/active");
export const getPoll = (id) => API.get(`/polls/${id}`);
export const createPoll = (data) => API.post("/polls", data);
export const voteOnPoll = (data) => API.post("/polls/vote", data);
export const closePoll = (id) => API.post(`/polls/${id}/close`);
export const getPendingBoothApplications = () =>
  API.get("/polls/pending-applications");
export const sendCertificates = (data) =>
  API.post("/send-workshop-certificates", data);

export default API;
