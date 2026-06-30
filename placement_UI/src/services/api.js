const API_BASE_URL = 'http://localhost:8080/api';

const fetchWithAuth = async (url, options = {}) => {
  const token = localStorage.getItem('pm_token');
  const headers = {
    ...options.headers,
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  
  const response = await fetch(url, {
    ...options,
    headers
  });
  
  if (response.status === 401 || response.status === 403) {
    localStorage.removeItem('pm_token');
    localStorage.removeItem('pm_user');
  }
  
  return response;
};

export const api = {
  // Auth Operations
  login: async (username, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usernameOrEmail: username, password })
    });
    if (!response.ok) throw new Error('Invalid credentials');
    const data = await response.json();
    localStorage.setItem('pm_token', data.token);
    
    // Simulate user profile using response payload
    const user = { username: data.usernameOrEmail, fullName: data.usernameOrEmail, role: data.role };
    localStorage.setItem('pm_user', JSON.stringify(user));
    return user;
  },

  logout: () => {
    localStorage.removeItem('pm_token');
    localStorage.removeItem('pm_user');
  },

  // Student Operations
  getStudents: async () => {
    const response = await fetchWithAuth(`${API_BASE_URL}/students`);
    if (!response.ok) throw new Error('Failed to fetch students');
    return response.json();
  },

  addStudent: async (student) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/students/register`, {
      method: 'POST',
      body: JSON.stringify(student)
    });
    if (!response.ok) throw new Error('Failed to add student');
    return response.json();
  },

  // Department Operations
  getDepartments: async () => {
    const response = await fetchWithAuth(`${API_BASE_URL}/departments`);
    if (!response.ok) throw new Error('Failed to fetch departments');
    return response.json();
  },

  addDepartment: async (dept) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/departments`, {
      method: 'POST',
      body: JSON.stringify(dept)
    });
    if (!response.ok) throw new Error('Failed to add department');
    return response.json();
  },

  // Batches Operations
  getBatches: async () => {
    const response = await fetchWithAuth(`${API_BASE_URL}/batches`);
    if (!response.ok) throw new Error('Failed to fetch batches');
    return response.json();
  },

  addBatch: async (batch) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/batches`, {
      method: 'POST',
      body: JSON.stringify(batch)
    });
    if (!response.ok) throw new Error('Failed to add batch');
    return response.json();
  },

  // Attendance Operations
  getAttendance: async (date, batch) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/attendance?date=${date}&batch=${batch}`);
    if (!response.ok) throw new Error('Failed to fetch attendance');
    return response.json();
  },

  saveAttendance: async (records) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/attendance/save`, {
      method: 'POST',
      body: JSON.stringify(records)
    });
    if (!response.ok) throw new Error('Failed to save attendance');
  },

  // Performance Operations
  getPerformance: async () => {
    const response = await fetchWithAuth(`${API_BASE_URL}/performance`);
    if (!response.ok) throw new Error('Failed to fetch performance');
    return response.json();
  },

  // Companies Operations
  getCompanies: async () => {
    const response = await fetchWithAuth(`${API_BASE_URL}/companies`);
    if (!response.ok) throw new Error('Failed to fetch companies');
    return response.json();
  },

  addCompany: async (company) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/companies`, {
      method: 'POST',
      body: JSON.stringify({
        ...company,
        packageAmount: parseFloat(company.packageLpa)
      })
    });
    if (!response.ok) throw new Error('Failed to add company');
    return response.json();
  },

  // Eligibility Criteria (Saved locally to manage UI criteria state)
  getEligibility: async () => {
    const el = localStorage.getItem('pm_eligibility');
    return el ? JSON.parse(el) : { minCgpa: 8.0, minAttendance: 85, maxBacklogs: 0, allowPending: true };
  },

  saveEligibility: async (criteria) => {
    localStorage.setItem('pm_eligibility', JSON.stringify(criteria));
  },

  // Placement Drives
  getDrives: async () => {
    const response = await fetchWithAuth(`${API_BASE_URL}/drives`);
    if (!response.ok) throw new Error('Failed to fetch drives');
    return response.json();
  },

  addDrive: async (drive) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/drives`, {
      method: 'POST',
      body: JSON.stringify(drive)
    });
    if (!response.ok) throw new Error('Failed to add drive');
    return response.json();
  },

  // Offer History
  getOffers: async () => {
    const response = await fetchWithAuth(`${API_BASE_URL}/offers`);
    if (!response.ok) throw new Error('Failed to fetch offers');
    return response.json();
  },

  addOffer: async (offer) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/offers`, {
      method: 'POST',
      body: JSON.stringify(offer)
    });
    if (!response.ok) throw new Error('Failed to add offer');
    return response.json();
  },

  // Profile Settings
  getProfile: async () => {
    const userStr = localStorage.getItem('pm_user');
    if (userStr) {
      try {
        const localUser = JSON.parse(userStr);
        const usernameOrEmail = localUser.username;
        const response = await fetchWithAuth(`${API_BASE_URL}/auth/profile?usernameOrEmail=${usernameOrEmail}`);
        if (response.ok) {
          const dbUser = await response.json();
          return {
            ...localUser,
            fullName: dbUser.fullName || localUser.fullName || '',
            email: dbUser.email || '',
            phoneNumber: dbUser.phoneNumber || ''
          };
        }
      } catch (e) {
        console.error("Error fetching profile from database, falling back to local storage", e);
      }
      return JSON.parse(userStr);
    }
    return { fullName: 'Administrator', email: 'admin@college.edu', phoneNumber: '9876543210' };
  },

  saveProfile: async (profile) => {
    const userStr = localStorage.getItem('pm_user');
    if (userStr) {
      try {
        const localUser = JSON.parse(userStr);
        const usernameOrEmail = localUser.username;
        const response = await fetchWithAuth(`${API_BASE_URL}/auth/profile?usernameOrEmail=${usernameOrEmail}`, {
          method: 'PUT',
          body: JSON.stringify({
            fullName: profile.fullName,
            email: profile.email,
            phoneNumber: profile.phoneNumber
          })
        });
        if (response.ok) {
          const dbUser = await response.json();
          const merged = { ...localUser, fullName: dbUser.fullName, email: dbUser.email, phoneNumber: dbUser.phoneNumber };
          localStorage.setItem('pm_user', JSON.stringify(merged));
          return merged;
        }
      } catch (e) {
        console.error("Error saving profile to database, saving locally", e);
      }
    }
    localStorage.setItem('pm_user', JSON.stringify(profile));
  },

  getDashboardStats: async () => {
    const response = await fetchWithAuth(`${API_BASE_URL}/dashboard/stats`);
    if (!response.ok) throw new Error('Failed to fetch dashboard stats');
    return response.json();
  },

  getNotifications: async () => {
    const userStr = localStorage.getItem('pm_user');
    let email = 'manoj@gmail.com';
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user.email) {
          email = user.email;
        } else if (user.username && user.username.includes('@')) {
          email = user.username;
        }
      } catch (e) {
        console.error("Failed to parse local user profile", e);
      }
    }
    
    const response = await fetchWithAuth(`${API_BASE_URL}/notifications/recipient?email=${email}`);
    if (!response.ok) throw new Error('Failed to fetch notifications');
    const data = await response.json();
    
    const determineNotifType = (title) => {
      const t = (title || '').toLowerCase();
      if (t.includes('shortlist')) return 'shortlist';
      if (t.includes('schedule') || t.includes('test')) return 'schedule';
      if (t.includes('approve') || t.includes('wait') || t.includes('result')) return 'approval';
      if (t.includes('company') || t.includes('add') || t.includes('new')) return 'company';
      return 'report';
    };

    const formatTimeAgo = (dateString) => {
      if (!dateString) return 'Just now';
      try {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours} hrs ago`;
        if (diffDays === 1) return '1 day ago';
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
        return date.toLocaleDateString();
      } catch (e) {
        return 'Recently';
      }
    };

    return data.map(n => ({
      id: n.id,
      text: n.message,
      time: formatTimeAgo(n.sentDate),
      type: determineNotifType(n.title)
    }));
  },

  getShortlistForDrive: async (driveId, limit) => {
    const url = limit ? `${API_BASE_URL}/shortlists/drive/${driveId}?limit=${limit}` : `${API_BASE_URL}/shortlists/drive/${driveId}`;
    const response = await fetchWithAuth(url);
    if (!response.ok) throw new Error('Failed to fetch drive shortlist');
    return response.json();
  },

  notifyShortlistedStudents: async (driveId, limit) => {
    const url = limit ? `${API_BASE_URL}/shortlists/drive/${driveId}/notify?limit=${limit}` : `${API_BASE_URL}/shortlists/drive/${driveId}/notify`;
    const response = await fetchWithAuth(url, {
      method: 'POST'
    });
    if (!response.ok) throw new Error('Failed to notify students');
    return response.text();
  },

  updateCompanyEligibility: async (companyId, criteria) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/companies/${companyId}/eligibility`, {
      method: 'PUT',
      body: JSON.stringify(criteria)
    });
    if (!response.ok) throw new Error('Failed to update company eligibility criteria');
    return response.json();
  },

  getCompanyById: async (companyId) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/companies/${companyId}`);
    if (!response.ok) throw new Error('Failed to fetch company details');
    return response.json();
  },

  downloadShortlistExcel: async (driveId, companyName = 'Shortlist', limit) => {
    const requestUrl = limit ? `${API_BASE_URL}/reports/drive/${driveId}/excel?limit=${limit}` : `${API_BASE_URL}/reports/drive/${driveId}/excel`;
    const response = await fetchWithAuth(requestUrl);
    if (!response.ok) throw new Error('Failed to download Excel report');
    const blob = await response.blob();
    const objectUrl = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = `${companyName.replace(/\s+/g, '_')}_shortlist_drive_${driveId}.xlsx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(objectUrl);
  },

  getApplicationsForDrive: async (driveId) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/drives/${driveId}/applications`);
    if (!response.ok) throw new Error('Failed to fetch drive applications');
    return response.json();
  },

  updateApplicationStatus: async (appId, status) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/drives/applications/${appId}/status?status=${status}`, {
      method: 'POST'
    });
    if (!response.ok) throw new Error('Failed to update application status');
    return response.text();
  },

  extractCriteriaFromJD: async (jdText) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/companies/extract-criteria`, {
      method: 'POST',
      body: jdText
    });
    if (!response.ok) throw new Error('Failed to extract criteria from JD');
    return response.json();
  },

  approveOverride: async (studentId, newStatus) => {
    const response = await fetchWithAuth(`${API_BASE_URL}/drives/result-approval?studentId=${studentId}&newStatus=${newStatus}`, {
      method: 'POST'
    });
    if (!response.ok) throw new Error('Failed to approve override');
    return response.text();
  },

  importStudentsExcel: async (file, batchId) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetchWithAuth(`${API_BASE_URL}/files/import-excel?batchId=${batchId}`, {
      method: 'POST',
      body: formData
    });
    if (!response.ok) throw new Error('Failed to import student Excel spreadsheet');
    return response.json();
  },

  uploadResume: async (studentId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetchWithAuth(`${API_BASE_URL}/files/upload-resume?studentId=${studentId}`, {
      method: 'POST',
      body: formData
    });
    if (!response.ok) throw new Error('Failed to upload resume file');
    return response.text();
  }
};
