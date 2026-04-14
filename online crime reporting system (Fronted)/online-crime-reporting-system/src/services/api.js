const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

console.log('🔗 Backend API URL:', BASE_URL);

const getToken = (type = 'citizen') => {
  return localStorage.getItem(type === 'officer' ? 'officer_token' : 'citizen_token');
};

const headers = (type = 'citizen') => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${getToken(type)}`
});

async function parseJsonResponse(response) {
  const text = await response.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch (err) {
    throw new Error('Server error. Please try again.');
  }

  if (!response.ok) {
    const error = new Error(data.message || data.error || response.statusText || 'Server error. Please try again.');
    if (data.errors) error.details = data.errors;
    throw error;
  }

  return data;
}

async function handleApiCall(url, options = {}) {
  try {
    const response = await fetch(url, options);
    return await parseJsonResponse(response);
  } catch (error) {
    console.error('API Error:', error);
    if (error instanceof TypeError) {
      throw new Error('Network error. Make sure backend is running at: ' + BASE_URL);
    }
    throw error;
  }
}

// ═══════════════ AUTH - CITIZEN ═══════════════

export const citizenRegister = async (data) => {
  return handleApiCall(`${BASE_URL}/auth/citizen/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
};

export const citizenLogin = async (email, password) => {
  const data = await handleApiCall(`${BASE_URL}/auth/citizen/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  if (data.success) {
    localStorage.setItem('citizen_token', data.token);
    localStorage.setItem('citizen_user', JSON.stringify(data.user));
  }
  return data;
};

export const citizenLogout = () => {
  localStorage.removeItem('citizen_token');
  localStorage.removeItem('citizen_user');
};

export const citizenForgotPassword = async (email) => {
  const res = await fetch(`${BASE_URL}/auth/citizen/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  return res.json();
};

export const citizenVerifyOTP = async (email, otp) => {
  const res = await fetch(`${BASE_URL}/auth/citizen/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, otp })
  });
  return res.json();
};

export const citizenResetPassword = async (email, otp, password) => {
  const res = await fetch(`${BASE_URL}/auth/citizen/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, otp, password })
  });
  return res.json();
};

export const getCitizenMe = async () => {
  const res = await fetch(`${BASE_URL}/auth/citizen/me`, {
    headers: headers('citizen')
  });
  return res.json();
};

// ═══════════════ AUTH - OFFICER ═══════════════

// ✅ FIX: Added rank as 4th parameter (was missing before)
export const officerLogin = async (badgeId, password, department, rank) => {
  const res = await fetch(`${BASE_URL}/auth/officer/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ badgeId, password, department, rank })
  });
  const data = await res.json();
  if (data.success) {
    const user = { ...data.user, department };
    localStorage.setItem('officer_token', data.token);
    localStorage.setItem('officer_user', JSON.stringify(user));
  }
  return data;
};

// ✅ NEW: Officer register function for admin registration page
export const officerRegister = async (data) => {
  return handleApiCall(`${BASE_URL}/auth/officer/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
};

export const officerLogout = () => {
  localStorage.removeItem('officer_token');
  localStorage.removeItem('officer_user');
};

export const officerForgotPassword = async (email) => {
  const res = await fetch(`${BASE_URL}/auth/officer/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  return res.json();
};

export const officerVerifyOTP = async (email, otp) => {
  const res = await fetch(`${BASE_URL}/auth/officer/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, otp })
  });
  return res.json();
};

export const officerResetPassword = async (email, otp, password) => {
  const res = await fetch(`${BASE_URL}/auth/officer/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, otp, password })
  });
  return res.json();
};

// ═══════════════ COMPLAINTS - CITIZEN ═══════════════

// ✅ FIX: Token is now OPTIONAL — works for both logged-in AND anonymous users
// Previously it was throwing error if no token, blocking anonymous complaints
export const fileComplaint = async (formData) => {
  const token = getToken('citizen');
  const requestHeaders = {};
  // Only attach Authorization header if user is logged in
  if (token) {
    requestHeaders['Authorization'] = `Bearer ${token}`;
  }
  return handleApiCall(`${BASE_URL}/complaints`, {
    method: 'POST',
    headers: requestHeaders,
    body: formData
  });
};

export const fileAnonymousComplaint = async (formData) => {
  return handleApiCall(`${BASE_URL}/complaints/anonymous`, {
    method: 'POST',
    body: formData
  });
};

export const trackComplaint = async (caseId) => {
  const res = await fetch(`${BASE_URL}/complaints/track/${caseId}`);
  return res.json();
};

export const getMyCases = async (params = '') => {
  const res = await fetch(`${BASE_URL}/complaints/my${params}`, {
    headers: headers('citizen')
  });
  return res.json();
};

export const getMyCaseById = async (id) => {
  const res = await fetch(`${BASE_URL}/complaints/my/${id}`, {
    headers: headers('citizen')
  });
  return res.json();
};

// ═══════════════ CITIZEN DASHBOARD ═══════════════

export const getCitizenDashboard = async () => {
  const res = await fetch(`${BASE_URL}/citizens/dashboard`, {
    headers: headers('citizen')
  });
  return res.json();
};

export const updateCitizenProfile = async (data) => {
  const res = await fetch(`${BASE_URL}/citizens/profile`, {
    method: 'PUT',
    headers: headers('citizen'),
    body: JSON.stringify(data)
  });
  return res.json();
};

export const changeCitizenPassword = async (currentPassword, newPassword) => {
  const res = await fetch(`${BASE_URL}/citizens/change-password`, {
    method: 'PUT',
    headers: headers('citizen'),
    body: JSON.stringify({ currentPassword, newPassword })
  });
  return res.json();
};

// ═══════════════ ADMIN - COMPLAINTS ═══════════════

export const getAllComplaints = async (params = '') => {
  const res = await fetch(`${BASE_URL}/admin/complaints${params}`, {
    headers: headers('officer')
  });
  return res.json();
};

export const getComplaintById = async (id) => {
  const res = await fetch(`${BASE_URL}/admin/complaints/${id}`, {
    headers: headers('officer')
  });
  return res.json();
};

export const assignComplaint = async (id, officerId) => {
  const res = await fetch(`${BASE_URL}/admin/complaints/${id}/assign`, {
    method: 'PATCH',
    headers: headers('officer'),
    body: JSON.stringify({ officerId })
  });
  return res.json();
};

export const updateComplaintStatus = async (id, status, note = '') => {
  const res = await fetch(`${BASE_URL}/admin/complaints/${id}/status`, {
    method: 'PATCH',
    headers: headers('officer'),
    body: JSON.stringify({ status, note })
  });
  return res.json();
};

export const addTimelineUpdate = async (id, title, description) => {
  const res = await fetch(`${BASE_URL}/admin/complaints/${id}/timeline`, {
    method: 'PATCH',
    headers: headers('officer'),
    body: JSON.stringify({ title, description })
  });
  return res.json();
};

export const flagComplaint = async (id, isFlagged, flagReason = '') => {
  const res = await fetch(`${BASE_URL}/admin/complaints/${id}/flag`, {
    method: 'PATCH',
    headers: headers('officer'),
    body: JSON.stringify({ isFlagged, flagReason })
  });
  return res.json();
};

export const deleteComplaint = async (id) => {
  const res = await fetch(`${BASE_URL}/admin/complaints/${id}`, {
    method: 'DELETE',
    headers: headers('officer')
  });
  return res.json();
};

// ═══════════════ ADMIN - OFFICERS ═══════════════

export const getAllOfficers = async (params = '') => {
  const res = await fetch(`${BASE_URL}/officers${params}`, {
    headers: headers('officer')
  });
  return res.json();
};

export const createOfficer = async (data) => {
  const res = await fetch(`${BASE_URL}/officers`, {
    method: 'POST',
    headers: headers('officer'),
    body: JSON.stringify(data)
  });
  return res.json();
};

export const updateOfficerStatus = async (id, status) => {
  const res = await fetch(`${BASE_URL}/officers/${id}/status`, {
    method: 'PATCH',
    headers: headers('officer'),
    body: JSON.stringify({ status })
  });
  return res.json();
};

// ═══════════════ ANALYTICS ═══════════════

export const getAnalyticsOverview = async () => {
  const res = await fetch(`${BASE_URL}/analytics/overview`, {
    headers: headers('officer')
  });
  return res.json();
};

export const getAnalyticsByCategory = async () => {
  const res = await fetch(`${BASE_URL}/analytics/by-category`, {
    headers: headers('officer')
  });
  return res.json();
};

export const getMonthlyTrend = async (year = new Date().getFullYear()) => {
  const res = await fetch(`${BASE_URL}/analytics/monthly?year=${year}`, {
    headers: headers('officer')
  });
  return res.json();
};

export const getTopOfficers = async () => {
  const res = await fetch(`${BASE_URL}/analytics/top-officers`, {
    headers: headers('officer')
  });
  return res.json();
};

export const getHourlyData = async () => {
  const res = await fetch(`${BASE_URL}/analytics/hourly`, {
    headers: headers('officer')
  });
  return res.json();
};

// ═══════════════ HELPERS ═══════════════

export const isLoggedIn = (type = 'citizen') => {
  return !!localStorage.getItem(type === 'officer' ? 'officer_token' : 'citizen_token');
};

export const getCurrentUser = (type = 'citizen') => {
  const key = type === 'officer' ? 'officer_user' : 'citizen_user';
  const user = localStorage.getItem(key);
  return user ? JSON.parse(user) : null;
};
