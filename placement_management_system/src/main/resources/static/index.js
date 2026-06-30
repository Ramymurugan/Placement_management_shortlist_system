// Placement Management System Frontend JS Controller
const BASE_URL = '/api';

// Application State
let state = {
    token: localStorage.getItem('token') || null,
    username: localStorage.getItem('username') || null,
    role: localStorage.getItem('role') || null,
    departments: [],
    batches: [],
    companies: [],
    drives: [],
    students: [],
    selectedStudentId: null
};

// Toast Notifications Helper
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    setTimeout(() => {
        toast.className = 'toast hidden';
    }, 4000);
}

// API Headers Wrapper
function getHeaders() {
    const headers = {
        'Content-Type': 'application/json'
    };
    if (state.token) {
        headers['Authorization'] = `Bearer ${state.token}`;
    }
    return headers;
}

// Global fetch wrapper with automatic auth error handling
async function apiCall(endpoint, options = {}) {
    options.headers = { ...getHeaders(), ...options.headers };
    
    // Automatically stringify body if it's an object and not FormData
    if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
        options.body = JSON.stringify(options.body);
    }
    
    try {
        const response = await fetch(`${BASE_URL}${endpoint}`, options);
        if (response.status === 401 || response.status === 403) {
            handleLogout();
            showToast('Session expired or unauthorized. Please login again.', 'error');
            throw new Error('Unauthorized');
        }
        
        if (!response.ok) {
            const errorText = await response.text();
            let errorMessage = 'Request failed';
            try {
                const parsed = JSON.parse(errorText);
                errorMessage = parsed.message || errorMessage;
            } catch(e) {
                errorMessage = errorText || errorMessage;
            }
            throw new Error(errorMessage);
        }
        
        // Check for empty body / void response
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            return await response.json();
        }
        return await response.text();
    } catch (error) {
        console.error(`API Call failed to ${endpoint}:`, error);
        throw error;
    }
}

// Authentication Handlers
async function handleLogin(e) {
    e.preventDefault();
    const usernameOrEmail = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    
    try {
        const data = await apiCall('/auth/login', {
            method: 'POST',
            body: { usernameOrEmail, password }
        });
        
        state.token = data.token;
        state.username = data.usernameOrEmail;
        state.role = data.role || 'ADMIN';
        
        localStorage.setItem('token', state.token);
        localStorage.setItem('username', state.username);
        localStorage.setItem('role', state.role);
        
        setupAppView();
        showToast('Login successful! Welcome to PlacementHub.');
        loadAllData();
    } catch (err) {
        showToast(err.message || 'Login failed. Please verify credentials.', 'error');
    }
}

function handleLogout() {
    state.token = null;
    state.username = null;
    state.role = null;
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('role');
    
    document.getElementById('login-container').classList.remove('hidden');
    document.getElementById('app-container').classList.add('hidden');
}

function setupAppView() {
    document.getElementById('login-container').classList.add('hidden');
    document.getElementById('app-container').classList.remove('hidden');
    document.getElementById('display-username').textContent = state.username;
    document.getElementById('display-role').textContent = state.role === 'ADMIN' ? 'Administrator' : 'Student Candidate';
    document.getElementById('user-avatar').textContent = state.username ? state.username[0].toUpperCase() : 'U';
    
    // Hide administrative tabs if logged in user is a student
    const adminTabs = ['departments', 'companies', 'shortlisting', 'ai-jd', 'import'];
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
        const tab = item.getAttribute('data-tab');
        if (state.role !== 'ADMIN' && adminTabs.includes(tab)) {
            item.classList.add('hidden');
        } else {
            item.classList.remove('hidden');
        }
    });

    const addStudentBtn = document.getElementById('btn-add-student-modal');
    if (state.role !== 'ADMIN') {
        addStudentBtn.classList.add('hidden');
    } else {
        addStudentBtn.classList.remove('hidden');
    }
}

// Router/Tab Switcher
function initTabNavigation() {
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const tabName = item.getAttribute('data-tab');
            switchTab(tabName);
        });
    });
}

function switchTab(tabName) {
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(nav => {
        nav.classList.remove('active');
        if (nav.getAttribute('data-tab') === tabName) {
            nav.classList.add('active');
        }
    });
    
    document.querySelectorAll('.tab-content').forEach(section => {
        section.classList.remove('active');
    });
    
    const activeSection = document.getElementById(`tab-${tabName}`);
    if (activeSection) {
        activeSection.classList.add('active');
    }
    
    // Perform tab-specific updates
    if (tabName === 'dashboard') {
        loadDashboardStats();
    } else if (tabName === 'students') {
        loadStudents();
    } else if (tabName === 'departments') {
        loadDepartmentsAndBatches();
    } else if (tabName === 'companies') {
        loadCompanies();
    } else if (tabName === 'drives') {
        loadDrives();
        loadCalendarTimeline();
    } else if (tabName === 'shortlisting') {
        populateDriveSelector();
    } else if (tabName === 'leaderboard') {
        loadLeaderboard();
    }
}

// Data Fetching & Loading
async function loadAllData() {
    try {
        await Promise.all([
            fetchDepartments(),
            fetchBatches(),
            fetchCompanies(),
            fetchDrives()
        ]);
        
        populateSelectDropdowns();
        loadDashboardStats();
    } catch(e) {
        console.error('Failed to load system metadata', e);
    }
}

async function fetchDepartments() {
    state.departments = await apiCall('/departments');
}

async function fetchBatches() {
    state.batches = await apiCall('/batches');
}

async function fetchCompanies() {
    state.companies = await apiCall('/companies');
}

async function fetchDrives() {
    state.drives = await apiCall('/drives');
}

// Populate select dropdown options in HTML forms dynamically
function populateSelectDropdowns() {
    const studentDeptSelect = document.getElementById('student-dept-select');
    const studentBatchSelect = document.getElementById('student-batch-select');
    const filterDept = document.getElementById('filter-student-dept');
    const filterBatch = document.getElementById('filter-student-batch');
    const leaderboardDept = document.getElementById('leaderboard-dept');
    const leaderboardBatch = document.getElementById('leaderboard-batch');
    const driveCompanySelect = document.getElementById('drive-company-select');
    const importBatchSelect = document.getElementById('import-batch-select');
    
    const deptOptions = state.departments.map(d => `<option value="${d.id}">${d.code} - ${d.name}</option>`).join('');
    const batchOptions = state.batches.map(b => `<option value="${b.id}">${b.name}</option>`).join('');
    
    studentDeptSelect.innerHTML = deptOptions;
    studentBatchSelect.innerHTML = batchOptions;
    
    filterDept.innerHTML = '<option value="">All Departments</option>' + deptOptions;
    filterBatch.innerHTML = '<option value="">All Batches</option>' + batchOptions;
    
    leaderboardDept.innerHTML = '<option value="">All Departments</option>' + deptOptions;
    leaderboardBatch.innerHTML = '<option value="">All Batches</option>' + batchOptions;
    
    importBatchSelect.innerHTML = '<option value="">-- Choose Batch --</option>' + batchOptions;
    
    driveCompanySelect.innerHTML = state.companies.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    
    // Checkbox grid for company eligible departments
    const checkboxGrid = document.getElementById('company-depts-checkboxes');
    checkboxGrid.innerHTML = state.departments.map(d => `
        <div class="checkbox-item">
            <input type="checkbox" name="eligibleDept" value="${d.id}" id="chk-dept-${d.id}">
            <label for="chk-dept-${d.id}">${d.code}</label>
        </div>
    `).join('');
}

// MODULE 1: DASHBOARD OVERVIEW & ANALYTICS
async function loadDashboardStats() {
    if (state.role !== 'ADMIN') {
        // Fetch student dashboard alternative or stats
        loadStudentDashboard();
        return;
    }
    
    try {
        const stats = await apiCall('/dashboard/stats');
        document.getElementById('stat-total-students').textContent = stats.totalStudents || 0;
        document.getElementById('stat-placed-students').textContent = stats.placedStudents || 0;
        document.getElementById('stat-placed-rate').textContent = `${(stats.placementPercentage || 0).toFixed(1)}% Placement Rate`;
        document.getElementById('stat-avg-package').textContent = `${(stats.averagePackage || 0).toFixed(1)} LPA`;
        document.getElementById('stat-upcoming-drives').textContent = stats.upcomingDrives || 0;
        
        loadRecentActivity();
        loadYellowReviewList();
    } catch (err) {
        showToast('Failed to fetch dashboard stats', 'error');
    }
}

async function loadStudentDashboard() {
    // Standard alternative view for a student login
    document.getElementById('stat-total-students').textContent = "Student Portal";
    document.getElementById('stat-placed-students').textContent = "Active";
    document.getElementById('stat-placed-rate').textContent = "Verified Profile";
    document.getElementById('stat-avg-package').textContent = "6.0+ LPA";
    document.getElementById('stat-upcoming-drives').textContent = state.drives.length;
    
    // Recent activity list
    const tbody = document.querySelector('#dashboard-recent-table tbody');
    tbody.innerHTML = `<tr><td colspan="5" class="text-center">Welcome! Access personal student details from the sidebar.</td></tr>`;
    document.getElementById('yellow-status-list').innerHTML = `<p>Review system information or check active drives.</p>`;
}

async function loadRecentActivity() {
    try {
        const studentsList = await apiCall('/students');
        const placed = studentsList.filter(s => s.placementStatus === 'PLACED').slice(0, 5);
        const tbody = document.querySelector('#dashboard-recent-table tbody');
        
        if (placed.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;">No recent placement records.</td></tr>`;
            return;
        }
        
        tbody.innerHTML = placed.map(s => `
            <tr>
                <td><strong>${s.rollNumber}</strong></td>
                <td>${s.firstName} ${s.lastName}</td>
                <td>${s.departmentName || 'N/A'}</td>
                <td>N/A</td>
                <td><span class="badge badge-success">PLACED</span></td>
            </tr>
        `).join('');
    } catch(e) {
        console.error(e);
    }
}

// MODULE 2: YELLOW STATUS / PENDING RESULT REVIEW
async function loadYellowReviewList() {
    try {
        const studentsList = await apiCall('/students');
        const yellowStudents = studentsList.filter(s => s.placementStatus === 'WAITING_FOR_RESULT');
        
        const listContainer = document.getElementById('yellow-status-list');
        document.getElementById('yellow-count-badge').textContent = yellowStudents.length;
        
        if (yellowStudents.length === 0) {
            listContainer.innerHTML = `<p style="color: var(--text-secondary); text-align:center; padding: 20px 0;">No candidates awaiting result overrides.</p>`;
            return;
        }
        
        listContainer.innerHTML = yellowStudents.map(student => `
            <div class="yellow-item">
                <div class="yellow-info">
                    <h4>${student.firstName} ${student.lastName}</h4>
                    <p>Roll: <strong>${student.rollNumber}</strong> | CGPA: <strong>${student.cgpa}</strong></p>
                    <p>Dept: ${student.departmentName} | Batch: ${student.batchName}</p>
                </div>
                <div class="yellow-actions">
                    <button class="btn btn-success btn-icon" title="Approve Selected Status" onclick="overrideStudentStatus(${student.id}, 'SELECTED')">✓</button>
                    <button class="btn btn-secondary btn-icon" title="Reject / Reset Eligibility" onclick="overrideStudentStatus(${student.id}, 'REJECTED')">✕</button>
                </div>
            </div>
        `).join('');
    } catch(e) {
        console.error(e);
    }
}

async function overrideStudentStatus(studentId, newStatus) {
    try {
        await apiCall(`/drives/result-approval?studentId=${studentId}&newStatus=${newStatus}`, {
            method: 'POST'
        });
        showToast(`Candidate status overridden to: ${newStatus}`);
        loadDashboardStats();
    } catch(e) {
        showToast('Failed to approve status override: ' + e.message, 'error');
    }
}

// MODULE 3: STUDENT MANAGEMENT & SEARCH
async function loadStudents() {
    try {
        const studentsList = await apiCall('/students');
        state.students = studentsList;
        renderStudentsTable(studentsList);
    } catch(e) {
        showToast('Failed to fetch students', 'error');
    }
}

function renderStudentsTable(list) {
    const tbody = document.querySelector('#students-table tbody');
    if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;">No students matched the criteria.</td></tr>`;
        return;
    }
    
    tbody.innerHTML = list.map(s => {
        let statusBadgeClass = 'badge-primary';
        if (s.placementStatus === 'PLACED' || s.placementStatus === 'SELECTED') statusBadgeClass = 'badge-success';
        if (s.placementStatus === 'REJECTED') statusBadgeClass = 'badge-danger';
        if (s.placementStatus === 'WAITING_FOR_RESULT') statusBadgeClass = 'badge-warning';
        
        return `
            <tr>
                <td><strong>${s.rollNumber}</strong></td>
                <td>${s.firstName} ${s.lastName}</td>
                <td>${s.departmentName || 'N/A'}</td>
                <td>${s.batchName || 'N/A'}</td>
                <td>${s.cgpa || 0}</td>
                <td>${s.backlogs !== null ? s.backlogs : 0}</td>
                <td><strong style="color: var(--primary);">${s.skills ? calculateMockReadiness(s) : 'N/A'}</strong></td>
                <td><span class="badge ${statusBadgeClass}">${s.placementStatus || 'UNPLACED'}</span></td>
                <td>
                    <button class="btn btn-secondary btn-icon" onclick="openEditStudentModal(${s.id})" title="Edit Academic / Personal Details">✏️</button>
                </td>
            </tr>
        `;
    }).join('');
}

// Frontend fallback mock to render readiness score instantly before save
function calculateMockReadiness(student) {
    const skillsCount = student.skills ? student.skills.length : 0;
    const cgpaScore = (student.cgpa || 0.0) * 4.0; // max 40
    const performanceScore = 20.0; // standard fallback
    const attendanceScore = 15.0; // standard fallback
    const skillsScore = Math.min(10.0, skillsCount * 2.0); // max 10
    
    return (cgpaScore + performanceScore + attendanceScore + skillsScore).toFixed(1);
}

// Student form actions
async function submitStudentForm(e) {
    e.preventDefault();
    const id = document.getElementById('student-id').value;
    const rollNumber = document.getElementById('student-roll').value;
    const email = document.getElementById('student-email').value;
    const firstName = document.getElementById('student-firstname').value;
    const lastName = document.getElementById('student-lastname').value;
    const phoneNumber = document.getElementById('student-phone').value;
    const cgpa = parseFloat(document.getElementById('student-cgpa').value);
    const departmentId = parseInt(document.getElementById('student-dept-select').value);
    const batchId = parseInt(document.getElementById('student-batch-select').value);
    const backlogs = parseInt(document.getElementById('student-backlogs').value) || 0;
    const placementStatus = document.getElementById('student-status-select').value;
    
    const payload = {
        rollNumber, email, firstName, lastName, phoneNumber, cgpa, departmentId, batchId, backlogs, placementStatus
    };
    
    try {
        if (id) {
            // Edit Profile
            await apiCall(`/students/${id}`, {
                method: 'PUT',
                body: payload
            });
            showToast('Student profile updated successfully.');
        } else {
            // Create Profile
            await apiCall('/students/register', {
                method: 'POST',
                body: payload
            });
            showToast('New student registered successfully.');
        }
        
        closeModal('modal-student');
        loadStudents();
    } catch(err) {
        showToast('Failed to save student details: ' + err.message, 'error');
    }
}

// MODAL CONTROLS: EDIT/ADD
window.openEditStudentModal = async function(studentId) {
    try {
        const student = await apiCall(`/students/${studentId}`);
        state.selectedStudentId = studentId;
        
        document.getElementById('student-modal-title').textContent = 'Modify Student Profile';
        document.getElementById('student-id').value = student.id;
        document.getElementById('student-roll').value = student.rollNumber;
        document.getElementById('student-roll').readOnly = true;
        document.getElementById('student-email').value = student.email;
        document.getElementById('student-firstname').value = student.firstName;
        document.getElementById('student-lastname').value = student.lastName;
        document.getElementById('student-phone').value = student.phoneNumber || '';
        document.getElementById('student-cgpa').value = student.cgpa || 0.0;
        document.getElementById('student-dept-select').value = student.departmentId;
        document.getElementById('student-batch-select').value = student.batchId;
        document.getElementById('student-backlogs').value = student.backlogs || 0;
        document.getElementById('student-status-select').value = student.placementStatus || 'UNPLACED';
        
        // Show extra items for logged-in admin (skills logs, test performance, attendance)
        if (state.role === 'ADMIN') {
            document.getElementById('edit-student-extra-fields').classList.remove('hidden');
        } else {
            document.getElementById('edit-student-extra-fields').classList.add('hidden');
        }
        
        openModal('modal-student');
    } catch(err) {
        showToast('Error loading candidate profile details', 'error');
    }
};

document.getElementById('btn-add-student-modal').addEventListener('click', () => {
    state.selectedStudentId = null;
    document.getElementById('student-modal-title').textContent = 'Register New Student';
    document.getElementById('student-id').value = '';
    document.getElementById('student-roll').value = '';
    document.getElementById('student-roll').readOnly = false;
    document.getElementById('student-email').value = '';
    document.getElementById('student-firstname').value = '';
    document.getElementById('student-lastname').value = '';
    document.getElementById('student-phone').value = '';
    document.getElementById('student-cgpa').value = '';
    document.getElementById('student-backlogs').value = 0;
    document.getElementById('student-status-select').value = 'UNPLACED';
    
    document.getElementById('edit-student-extra-fields').classList.add('hidden');
    openModal('modal-student');
});

// Logs additional attributes in Edit modal
document.getElementById('btn-add-student-skill').addEventListener('click', async () => {
    const skillName = document.getElementById('new-skill-name').value;
    const proficiency = document.getElementById('new-skill-level').value;
    if (!skillName || !state.selectedStudentId) return;
    
    try {
        await apiCall(`/students/${state.selectedStudentId}/skills?skillName=${skillName}&proficiency=${proficiency}`, {
            method: 'POST'
        });
        showToast(`Added skill: ${skillName}`);
        document.getElementById('new-skill-name').value = '';
    } catch(e) {
        showToast('Failed to add skill', 'error');
    }
});

document.getElementById('btn-add-student-score').addEventListener('click', async () => {
    const testName = document.getElementById('new-score-name').value;
    const score = parseFloat(document.getElementById('new-score-val').value);
    const maxScore = parseFloat(document.getElementById('new-score-max').value);
    if (!testName || isNaN(score) || isNaN(maxScore) || !state.selectedStudentId) return;
    
    try {
        await apiCall(`/performance/student/${state.selectedStudentId}`, {
            method: 'POST',
            body: { testName, score, maxScore, weightage: 10.0 }
        });
        showToast(`Log test score saved.`);
        document.getElementById('new-score-name').value = '';
        document.getElementById('new-score-val').value = '';
        document.getElementById('new-score-max').value = '';
    } catch(e) {
        showToast('Failed to log score', 'error');
    }
});

document.getElementById('btn-add-student-att').addEventListener('click', async () => {
    const attStatus = document.getElementById('new-att-status').value;
    if (!state.selectedStudentId) return;
    
    try {
        await apiCall(`/attendance/student/${state.selectedStudentId}?status=${attStatus}`, {
            method: 'POST'
        });
        showToast(`Attendance marked ${attStatus}`);
    } catch(e) {
        showToast('Failed to mark attendance', 'error');
    }
});

// Search filters implementation
document.getElementById('btn-apply-filters').addEventListener('click', async () => {
    const query = document.getElementById('filter-student-query').value;
    const deptId = document.getElementById('filter-student-dept').value;
    const batchId = document.getElementById('filter-student-batch').value;
    const cgpa = document.getElementById('filter-student-cgpa').value;
    const backlogs = document.getElementById('filter-student-backlogs').value;
    
    let path = '/students/search?';
    if (query) path += `query=${query}&`;
    if (deptId) path += `departmentId=${deptId}&`;
    if (batchId) path += `batchId=${batchId}&`;
    if (cgpa) path += `minCgpa=${cgpa}&`;
    if (backlogs) path += `maxBacklogs=${backlogs}&`;
    
    try {
        const filtered = await apiCall(path);
        renderStudentsTable(filtered);
    } catch(err) {
        showToast('Filters matching failed', 'error');
    }
});

document.getElementById('btn-reset-filters').addEventListener('click', () => {
    document.getElementById('filter-student-query').value = '';
    document.getElementById('filter-student-dept').value = '';
    document.getElementById('filter-student-batch').value = '';
    document.getElementById('filter-student-cgpa').value = '';
    document.getElementById('filter-student-backlogs').value = '';
    loadStudents();
});

// MODULE 4: DEPARTMENTS & BATCHES VIEWS
async function loadDepartmentsAndBatches() {
    await Promise.all([fetchDepartments(), fetchBatches()]);
    
    // Render Depts
    const deptBody = document.querySelector('#depts-table tbody');
    deptBody.innerHTML = state.departments.map(d => `
        <tr>
            <td><span class="badge badge-primary">${d.code}</span></td>
            <td>${d.name}</td>
        </tr>
    `).join('');
    
    // Render Batches
    const batchBody = document.querySelector('#batches-table tbody');
    batchBody.innerHTML = state.batches.map(b => `
        <tr>
            <td><strong>${b.name}</strong></td>
            <td>${b.passingYear}</td>
        </tr>
    `).join('');
}

document.getElementById('btn-add-dept-modal').addEventListener('click', () => openModal('modal-dept'));
document.getElementById('btn-add-batch-modal').addEventListener('click', () => openModal('modal-batch'));

document.getElementById('dept-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const code = document.getElementById('dept-code').value;
    const name = document.getElementById('dept-name').value;
    try {
        await apiCall('/departments', { method: 'POST', body: { code, name } });
        showToast('Department created successfully.');
        closeModal('modal-dept');
        loadDepartmentsAndBatches();
    } catch(err) {
        showToast('Failed to create department: ' + err.message, 'error');
    }
});

document.getElementById('batch-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('batch-name').value;
    const passingYear = parseInt(document.getElementById('batch-year').value);
    try {
        await apiCall('/batches', { method: 'POST', body: { name, passingYear } });
        showToast('Training Batch created successfully.');
        closeModal('modal-batch');
        loadDepartmentsAndBatches();
    } catch(err) {
        showToast('Failed to create batch: ' + err.message, 'error');
    }
});


// MODULE 5: COMPANIES & ELIGIBILITY CONFIGURATION
async function loadCompanies() {
    try {
        await fetchCompanies();
        const container = document.getElementById('companies-grid-container');
        
        if (state.companies.length === 0) {
            container.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding:40px;">No registered company records.</div>`;
            return;
        }
        
        container.innerHTML = state.companies.map(c => {
            const deptsMapped = c.eligibleDepartmentIds ? c.eligibleDepartmentIds.map(dId => {
                const match = state.departments.find(d => d.id === dId);
                return match ? match.code : dId;
            }).join(', ') : 'All';
            
            const skillsTags = c.requiredSkills ? c.requiredSkills.map(sk => `<span class="skill-tag">${sk}</span>`).join('') : 'None';
            
            return `
                <div class="company-card">
                    <div class="company-card-header">
                        <div>
                            <div class="company-name">${c.name}</div>
                            <div class="company-industry">${c.industry || 'Domain General'}</div>
                        </div>
                    </div>
                    <div class="company-rules">
                        <div class="rule-row">
                            <span class="rule-label">Min CGPA</span>
                            <span class="rule-value">${c.minCgpa !== null ? c.minCgpa : 'No limit'}</span>
                        </div>
                        <div class="rule-row">
                            <span class="rule-label">Max Backlogs</span>
                            <span class="rule-value">${c.backlogsAllowed !== null ? c.backlogsAllowed : 'No limit'}</span>
                        </div>
                        <div class="rule-row">
                            <span class="rule-label">Min Attendance</span>
                            <span class="rule-value">${c.minAttendancePercentage !== null ? c.minAttendancePercentage : 0}%</span>
                        </div>
                        <div class="rule-row">
                            <span class="rule-label">Salary Package</span>
                            <span class="rule-value">${c.packageAmount !== null && c.packageAmount !== undefined ? c.packageAmount : 0.0} LPA</span>
                        </div>
                        <div class="rule-row">
                            <span class="rule-label">Eligible Depts</span>
                            <span class="rule-value">${deptsMapped}</span>
                        </div>
                    </div>
                    <div>
                        <div style="font-size:0.8rem; color:var(--text-secondary); margin-bottom:6px;">Required Skill Matrix</div>
                        <div class="company-skills">
                            ${skillsTags}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    } catch(e) {
        showToast('Error loading company data', 'error');
    }
}

document.getElementById('btn-add-company-modal').addEventListener('click', () => {
    document.getElementById('company-form').reset();
    populateSelectDropdowns();
    openModal('modal-company');
});

document.getElementById('company-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('company-name').value;
    const industry = document.getElementById('company-industry').value;
    const website = document.getElementById('company-website').value;
    const contactEmail = document.getElementById('company-email').value;
    const minCgpa = parseFloat(document.getElementById('company-min-cgpa').value);
    const backlogsAllowed = parseInt(document.getElementById('company-backlogs').value);
    const minAttendancePercentage = parseFloat(document.getElementById('company-attendance').value);
    const packageVal = document.getElementById('company-package').value;
    const packageAmount = packageVal ? parseFloat(packageVal) : 0.0;
    const requiredSkills = document.getElementById('company-skills').value.split(',').map(s => s.trim()).filter(s => s);
    
    // Collect checked departments
    const eligibleDepartmentIds = [];
    document.querySelectorAll('input[name="eligibleDept"]:checked').forEach(chk => {
        eligibleDepartmentIds.push(parseInt(chk.value));
    });
    
    const payload = {
        name, industry, website, contactEmail, minCgpa, backlogsAllowed, minAttendancePercentage, packageAmount, eligibleDepartmentIds, requiredSkills
    };
    
    try {
        await apiCall('/companies', {
            method: 'POST',
            body: payload
        });
        showToast('Company and Shortlist criteria saved.');
        closeModal('modal-company');
        loadCompanies();
    } catch(err) {
        showToast('Failed to configure company details: ' + err.message, 'error');
    }
});


// MODULE 6: DRIVES & PLACEMENT CALENDAR
async function loadDrives() {
    try {
        await fetchDrives();
        const tbody = document.querySelector('#drives-table tbody');
        
        if (state.drives.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No drives scheduled.</td></tr>`;
            return;
        }
        
        tbody.innerHTML = state.drives.map(d => `
            <tr>
                <td><strong>${d.companyName}</strong></td>
                <td>${d.title}</td>
                <td>${d.driveDate}</td>
                <td>${d.packageAmount || 0} LPA</td>
                <td>${d.minimumCgpa || 0}</td>
                <td><span class="badge ${d.status === 'UPCOMING' ? 'badge-primary' : 'badge-success'}">${d.status}</span></td>
                <td>
                    <button class="btn btn-secondary" onclick="switchTab('shortlisting'); document.getElementById('shortlist-drive-select').value='${d.id}'; triggerShortlisting(${d.id});" title="View shortlists">🎯 Shortlist</button>
                </td>
            </tr>
        `).join('');
    } catch(e) {
        showToast('Failed to load drive schedules', 'error');
    }
}

async function loadCalendarTimeline() {
    try {
        const drives = await apiCall('/drives/calendar');
        const list = document.getElementById('calendar-timeline');
        
        if (drives.length === 0) {
            list.innerHTML = `<p style="text-align:center; color: var(--text-secondary);">No upcoming events scheduled.</p>`;
            return;
        }
        
        list.innerHTML = drives.map(d => `
            <div class="calendar-item">
                <div class="cal-date">${d.driveDate}</div>
                <div class="cal-title">${d.title}</div>
                <div class="cal-company">${d.companyName} | Salary: <strong>${d.packageAmount} LPA</strong></div>
            </div>
        `).join('');
    } catch(e) {
        console.error(e);
    }
}

document.getElementById('btn-add-drive-modal').addEventListener('click', () => {
    populateSelectDropdowns();
    openModal('modal-drive');
});

document.getElementById('drive-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const companyId = parseInt(document.getElementById('drive-company-select').value);
    const title = document.getElementById('drive-title').value;
    const driveDate = document.getElementById('drive-date').value;
    const packageAmount = parseFloat(document.getElementById('drive-package').value);
    const minimumCgpa = parseFloat(document.getElementById('drive-cgpa').value);
    const status = document.getElementById('drive-status').value;
    
    const payload = {
        companyId, title, driveDate, packageAmount, minimumCgpa, status, location: 'Campus Audits'
    };
    
    try {
        await apiCall('/drives', {
            method: 'POST',
            body: payload
        });
        showToast('Placement Drive scheduled successfully.');
        closeModal('modal-drive');
        loadDrives();
        loadCalendarTimeline();
    } catch(err) {
        showToast('Failed to schedule recruitment drive: ' + err.message, 'error');
    }
});


// MODULE 7: AUTOMATIC STUDENT SHORTLISTING & EXPORTS
async function populateDriveSelector() {
    await fetchDrives();
    const select = document.getElementById('shortlist-drive-select');
    select.innerHTML = '<option value="">-- Choose Active Drive --</option>' + 
        state.drives.map(d => `<option value="${d.id}">${d.companyName} - ${d.title}</option>`).join('');
}

document.getElementById('btn-run-shortlist').addEventListener('click', () => {
    const driveId = document.getElementById('shortlist-drive-select').value;
    if (!driveId) {
        showToast('Please select a placement drive.', 'error');
        return;
    }
    triggerShortlisting(driveId);
});

async function triggerShortlisting(driveId) {
    try {
        const shortlist = await apiCall(`/shortlists/drive/${driveId}`);
        renderShortlist(shortlist);
    } catch(e) {
        showToast('Shortlisting compute failed: ' + e.message, 'error');
    }
}

function renderShortlist(data) {
    document.getElementById('shortlist-results-container').classList.remove('hidden');
    document.getElementById('result-drive-title').textContent = data.driveTitle;
    document.getElementById('result-company-name').textContent = data.companyName;
    
    const container = document.getElementById('shortlist-table');
    const tbody = container.querySelector('tbody');
    
    if (!data.shortlistedStudents || data.shortlistedStudents.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;">No students qualified matching criteria.</td></tr>`;
        return;
    }
    
    let excludedIds = [];
    
    function updateDownloadLinks() {
        document.getElementById('btn-download-pdf').onclick = () => {
            const query = excludedIds.length > 0 ? `&excludedIds=${excludedIds.join(',')}` : '';
            window.open(`${BASE_URL}/reports/drive/${data.driveId}/pdf?access_token=${state.token}${query}`, '_blank');
        };
        
        document.getElementById('btn-download-excel').onclick = () => {
            const query = excludedIds.length > 0 ? `?excludedIds=${excludedIds.join(',')}` : '';
            window.location.href = `${BASE_URL}/reports/drive/${data.driveId}/excel${query}`;
        };
    }
    
    function drawRows() {
        tbody.innerHTML = data.shortlistedStudents.map((s, idx) => {
            const isExcluded = excludedIds.includes(s.id);
            const isYellow = s.placementStatus === 'WAITING_FOR_RESULT';
            const rowClass = isYellow ? 'class="yellow-row"' : '';
            const statusLabel = isYellow ? ' <span class="badge badge-warning" style="font-size: 0.65rem; margin-left: 6px;">Pending Result</span>' : '';
            
            return `
                <tr ${rowClass}>
                    <td><input type="checkbox" class="chk-candidate" data-id="${s.id}" ${isExcluded ? '' : 'checked'}></td>
                    <td><strong>#${idx + 1}</strong></td>
                    <td>${s.rollNumber}</td>
                    <td>${s.firstName} ${s.lastName}${statusLabel}</td>
                    <td>${s.departmentName}</td>
                    <td>${s.batchName}</td>
                    <td>${s.cgpa}</td>
                    <td><strong style="color: var(--primary);">${calculateMockReadiness(s)}</strong></td>
                </tr>
            `;
        }).join('');
        
        // Rebind row checkboxes
        tbody.querySelectorAll('.chk-candidate').forEach(cb => {
            cb.addEventListener('change', (e) => {
                const sId = parseInt(cb.getAttribute('data-id'));
                if (cb.checked) {
                    excludedIds = excludedIds.filter(id => id !== sId);
                } else {
                    if (!excludedIds.includes(sId)) {
                        excludedIds.push(sId);
                    }
                }
                // Update select all checkbox state
                const allChecked = tbody.querySelectorAll('.chk-candidate:checked').length === data.shortlistedStudents.length;
                document.getElementById('chk-shortlist-all').checked = allChecked;
                updateDownloadLinks();
            });
        });
    }
    
    // Bind select all checkbox
    const chkAll = document.getElementById('chk-shortlist-all');
    chkAll.checked = true;
    chkAll.onchange = (e) => {
        if (chkAll.checked) {
            excludedIds = [];
        } else {
            excludedIds = data.shortlistedStudents.map(s => s.id);
        }
        drawRows();
        updateDownloadLinks();
    };
    
    drawRows();
    updateDownloadLinks();
}


// MODULE 8: AI JOB DESCRIPTION PARSER
document.getElementById('btn-ai-extract').addEventListener('click', async () => {
    const jdText = document.getElementById('ai-jd-input').value;
    if (!jdText) {
        showToast('Please paste a Job Description.', 'error');
        return;
    }
    
    document.getElementById('ai-loading').classList.remove('hidden');
    document.getElementById('ai-results-form').classList.add('hidden');
    
    try {
        const criteria = await apiCall('/companies/extract-criteria', {
            method: 'POST',
            body: jdText
        });
        
        let parsed = criteria;
        if (typeof criteria === 'string') {
            parsed = JSON.parse(criteria);
        }
        
        // Populate inputs
        document.getElementById('ai-company-name').value = parsed.companyName || 'Corporate Candidate';
        document.getElementById('ai-min-cgpa').value = parsed.minCgpa || 7.0;
        document.getElementById('ai-backlogs').value = parsed.backlogsAllowed !== undefined ? parsed.backlogsAllowed : 0;
        document.getElementById('ai-min-attendance').value = parsed.minAttendancePercentage || 75.0;
        document.getElementById('ai-required-skills').value = parsed.requiredSkills ? parsed.requiredSkills.join(', ') : 'Java, SQL';
        
        document.getElementById('ai-loading').classList.add('hidden');
        document.getElementById('ai-results-form').classList.remove('hidden');
        showToast('Criteria extracted successfully via AI Agent.');
    } catch(err) {
        document.getElementById('ai-loading').classList.add('hidden');
        document.getElementById('ai-results-form').classList.remove('hidden');
        showToast('Failed to extract criteria via AI: ' + err.message, 'error');
    }
});

document.getElementById('btn-ai-save-company').addEventListener('click', async () => {
    const name = document.getElementById('ai-company-name').value;
    const minCgpa = parseFloat(document.getElementById('ai-min-cgpa').value);
    const backlogsAllowed = parseInt(document.getElementById('ai-backlogs').value);
    const minAttendancePercentage = parseFloat(document.getElementById('ai-min-attendance').value);
    const requiredSkills = document.getElementById('ai-required-skills').value.split(',').map(s => s.trim()).filter(s => s);
    
    // Select first department as eligible fallback
    const eligibleDepartmentIds = state.departments.map(d => d.id);
    
    const payload = {
        name, industry: 'Technology', website: 'https://corporate.ai', contactEmail: 'hr@corporate.ai', 
        minCgpa, backlogsAllowed, minAttendancePercentage, eligibleDepartmentIds, requiredSkills
    };
    
    try {
        await apiCall('/companies', {
            method: 'POST',
            body: payload
        });
        showToast('Company saved successfully from AI extracted parameters.');
        switchTab('companies');
    } catch(e) {
        showToast('Failed to save company: ' + e.message, 'error');
    }
});


// MODULE 9: READINESS LEADERS RANKING
async function loadLeaderboard() {
    const deptId = document.getElementById('leaderboard-dept').value;
    const batchId = document.getElementById('leaderboard-batch').value;
    
    let path = '/students/leaderboard?';
    if (deptId) path += `departmentId=${deptId}&`;
    if (batchId) path += `batchId=${batchId}&`;
    
    try {
        const ranked = await apiCall(path);
        const tbody = document.querySelector('#leaderboard-table tbody');
        
        if (ranked.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No students record available.</td></tr>`;
            return;
        }
        
        tbody.innerHTML = ranked.map((s, idx) => `
            <tr>
                <td><strong>#${idx + 1}</strong></td>
                <td>${s.rollNumber}</td>
                <td>${s.firstName} ${s.lastName}</td>
                <td>${s.departmentName}</td>
                <td>${s.batchName}</td>
                <td><strong style="color: var(--success);">${calculateMockReadiness(s)}</strong></td>
                <td><span class="badge badge-primary">${s.placementStatus}</span></td>
            </tr>
        `).join('');
    } catch(e) {
        showToast('Failed to fetch Leaderboard ranking list', 'error');
    }
}

document.getElementById('btn-load-leaderboard').addEventListener('click', loadLeaderboard);


// MODULE 10: BULK EXCEL UPLOADS
document.getElementById('import-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const batchId = document.getElementById('import-batch-select').value;
    const fileInput = document.getElementById('import-file');
    
    if (!batchId || !fileInput.files[0]) {
        showToast('Please verify batch selection and file.', 'error');
        return;
    }
    
    const formData = new FormData();
    formData.append('file', fileInput.files[0]);
    
    try {
        const response = await fetch(`${BASE_URL}/files/import-excel?batchId=${batchId}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${state.token}`
            },
            body: formData
        });
        
        if (!response.ok) {
            throw new Error('Import upload failed');
        }
        
        showToast('Bulk student data imported successfully.');
        document.getElementById('import-file').value = '';
        switchTab('students');
    } catch(err) {
        showToast('Bulk import failed. Check console or file format rules.', 'error');
    }
});


// Core Modal Helpers
function openModal(id) {
    document.getElementById(id).classList.add('open');
}

function closeModal(id) {
    document.getElementById(id).classList.remove('open');
}

// Bind close events
document.querySelectorAll('.modal-close').forEach(closeBtn => {
    closeBtn.addEventListener('click', () => {
        closeBtn.closest('.modal').classList.remove('open');
    });
});

document.getElementById('btn-cancel-student').addEventListener('click', () => closeModal('modal-student'));
document.getElementById('btn-cancel-dept').addEventListener('click', () => closeModal('modal-dept'));
document.getElementById('btn-cancel-batch').addEventListener('click', () => closeModal('modal-batch'));
document.getElementById('btn-cancel-company').addEventListener('click', () => closeModal('modal-company'));
document.getElementById('btn-cancel-drive').addEventListener('click', () => closeModal('modal-drive'));

// Initial Bindings on DOM Content Loaded
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('btn-logout').addEventListener('click', handleLogout);
    document.getElementById('student-form').addEventListener('submit', submitStudentForm);
    document.getElementById('btn-refresh-data').addEventListener('click', () => {
        loadAllData();
        showToast('Dashboard stats updated.');
    });
    
    // Live date display
    document.getElementById('live-date').textContent = new Date().toLocaleDateString('en-US', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
    
    initTabNavigation();
    
    // Check initial state
    if (state.token) {
        setupAppView();
        loadAllData();
    } else {
        document.getElementById('login-container').classList.remove('hidden');
        document.getElementById('app-container').classList.add('hidden');
    }
});
