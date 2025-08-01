// Global variables
let currentUser = null;
let authToken = null;
const API_BASE_URL = 'http://localhost:8080/Task_KPI';

// DOM elements
const logoutBtn = document.getElementById('logoutBtn');
const userName = document.getElementById('userName');
const adminUserName = document.getElementById('adminUserName');

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    initializeAdminPage();
});

function initializeAdminPage() {
    // Check authentication
    authToken = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
    if (!authToken) {
        window.location.href = 'index.html';
        return;
    }

    // Get current user from sessionStorage
    const userData = sessionStorage.getItem('currentUser');
    if (userData) {
        currentUser = JSON.parse(userData);
    }

    // Set current month as default for KPI
    const kpiMonthInput = document.getElementById('adminMemberKpiMonth');
    if (kpiMonthInput) {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        kpiMonthInput.value = `${year}-${month}`;
    }

    setupEventListeners();
    updateUserInfo();
    
    // If no user info, try to get from API
    if (!currentUser) {
        console.log('No user data, trying to get from API');
        getUserInfoFromAPI();
    } else {
        loadInitialData();
    }
}
function setupEventListeners() {
    // Logout button
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
        console.log('Logout button event listener added');
    } else {
        console.error('Logout button not found');
    }
    
    // User creation form
    const createUserForm = document.getElementById('createUserForm');
    if (createUserForm) {
        createUserForm.addEventListener('submit', handleCreateUser);
    }
    
    // Team creation form
    const createTeamForm = document.getElementById('createTeamForm');
    if (createTeamForm) {
        createTeamForm.addEventListener('submit', handleCreateTeam);
    }
    
    // Add member form
    const addMemberForm = document.getElementById('addMemberForm');
    if (addMemberForm) {
        addMemberForm.addEventListener('submit', handleAddMember);
    }
}

function updateUserInfo() {
    if (currentUser) {
        userName.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
        adminUserName.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
    } else {
        // If no currentUser, try to get from sessionStorage
        const userData = sessionStorage.getItem('currentUser');
        if (userData) {
            currentUser = JSON.parse(userData);
            userName.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
            adminUserName.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
        }
    }
}

function loadInitialData() {
    loadAllUsers();
    loadAllTeams();
    loadSystemOverview();
    loadAllMemberKpis();
}

// Authentication
function handleLogout() {
    console.log('Logout function called');
    
    // Call logout API
    fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${authToken}`
        }
    }).catch(error => console.error('Logout API error:', error));
    
    // Clear all storage data
    sessionStorage.removeItem('currentUser');
    sessionStorage.removeItem('authToken');
    localStorage.removeItem('authToken');
    
    // Reset global variables
    authToken = null;
    currentUser = null;
    
    console.log('Storage cleared, redirecting to login');
    
    // Redirect to login
    window.location.href = 'index.html';
}

async function getUserInfoFromAPI() {
    try {
        console.log('Getting user info from API...');
        const response = await fetch(`${API_BASE_URL}/users/my-info`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            currentUser = data.result;
            sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
            updateUserInfo();
            loadInitialData();
            console.log('User info loaded from API:', currentUser);
        } else {
            console.error('Failed to get user info:', data);
            window.location.href = 'index.html';
        }
    } catch (error) {
        console.error('Error getting user info:', error);
        window.location.href = 'index.html';
    }
}

// Admin functions
async function loadAllUsers() {
    try {
        const response = await fetch(`${API_BASE_URL}/users`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            displayAllUsers(data.result.data || []);
        } else {
            showError('Không thể tải danh sách người dùng: ' + (data.message || data.error || 'Lỗi không xác định'));
        }
    } catch (error) {
        showError('Lỗi kết nối: ' + error.message);
    }
}

async function loadAllMemberKpis() {
    const listContainer = document.getElementById('adminMemberKpiList');
    listContainer.innerHTML = '<div class="loading">Đang tải...</div>';
    try {
        // Lấy tháng từ input và format đúng
        const monthInput = document.getElementById('adminMemberKpiMonth');
        const monthParam = formatMonthParameter(monthInput.value);
        
        // Lấy danh sách tất cả STAFF
        const usersRes = await fetch(`${API_BASE_URL}/users`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const usersData = await usersRes.json();
        if (!usersRes.ok || !usersData.result) {
            listContainer.innerHTML = '<div class="error">Không thể tải danh sách người dùng</div>';
            return;
        }
        
        // Lọc chỉ STAFF
        const staffMembers = usersData.result.data.filter(user => user.role === 'STAFF');
        if (!staffMembers || staffMembers.length === 0) {
            listContainer.innerHTML = '<div class="error">Không có STAFF nào trong hệ thống</div>';
            return;
        }
        
        // Lấy KPI từng STAFF (song song)
        const kpiPromises = staffMembers.map(async member => {
            let url = `${API_BASE_URL}/kpi/${member.id}`;
            if (monthParam) url += `?month=${monthParam}`;
            const res = await fetch(url, { headers: { 'Authorization': `Bearer ${authToken}` } });
            const data = await res.json();
            return { member, kpi: (res.ok && data.result) ? data.result : null };
        });
        const kpiResults = await Promise.all(kpiPromises);
        
        // Hiển thị
        listContainer.innerHTML = kpiResults.map(({member, kpi}) => `
            <div class="member-kpi-item">
                <div class="member-kpi-header">
                    <span class="member-name">${member.firstName} ${member.lastName}</span>
                    <span class="member-email">${member.email}</span>
                </div>
                <div class="member-kpi-body">
                    ${kpi ? `
                        <div class="member-kpi-stat"><b>Tháng:</b> ${kpi.month}-${kpi.year}</div>
                        <div class="member-kpi-stat"><b>Hoàn thành:</b> ${formatPercentage(kpi.completionRate)}</div>
                        <div class="member-kpi-stat"><b>Đúng hạn:</b> ${formatPercentage(kpi.onTimeRate)}</div>
                        <div class="member-kpi-stat"><b>Ưu tiên cao:</b> ${formatPercentage(kpi.highPrioritySuccessRate)}</div>
                        <div class="member-kpi-stat"><b>KPI Score:</b> ${formatPercentage(kpi.kpiScore)}</div>
                        <div class="member-kpi-stat"><b>Tính lúc:</b> ${formatDate(kpi.calculatedAt)}</div>
                    ` : '<div class="error">Không có dữ liệu KPI</div>'}
                </div>
            </div>
        `).join('');
    } catch (error) {
        listContainer.innerHTML = '<div class="error">Lỗi kết nối</div>';
    }
}

function displayAllUsers(users) {
    const container = document.getElementById('usersList');
    
    if (users.length === 0) {
        container.innerHTML = '<p class="text-center">Không có người dùng nào</p>';
        return;
    }
    
    container.innerHTML = users.map(user => `
        <div class="user-item">
            <div class="user-info-display">
                <div class="user-details">
                    <div class="user-name">${user.firstName} ${user.lastName}</div>
                    <div class="user-email">${user.email}</div>
                    <div class="user-role">Role: ${getRoleDisplayName(user.role)}</div>
                </div>
                <div class="user-actions">
                    <button class="btn btn-sm btn-primary" onclick="toggleUserStatus('${user.id}', ${user.active})">
                        <i class="fas fa-${user.active ? 'pause' : 'play'}"></i>
                        ${user.active ? 'Vô hiệu hóa' : 'Kích hoạt'}
                    </button>
                    <button class="btn btn-sm btn-secondary" onclick="deleteUser('${user.id}')">
                        <i class="fas fa-trash"></i> Xóa
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

async function loadAllTeams() {
    try {
        const response = await fetch(`${API_BASE_URL}/teams`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            displayAllTeams(data.result.data || []);
            // Load managers for team creation dropdown
            loadManagersForTeamCreation();
        } else {
            showError('Không thể tải danh sách nhóm');
        }
    } catch (error) {
        showError('Lỗi kết nối: ' + error.message);
    }
}

async function loadManagersForTeamCreation() {
    try {
        const response = await fetch(`${API_BASE_URL}/users`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            // Populate manager dropdown for team creation
            const managerSelect = document.getElementById('teamManager');
            if (managerSelect) {
                managerSelect.innerHTML = '<option value="">Chọn quản lý...</option>';
                
                // Add managers to dropdown
                data.result.data.filter(user => user.role === 'MANAGER').forEach(manager => {
                    const option = document.createElement('option');
                    option.value = manager.id;
                    option.textContent = `${manager.firstName} ${manager.lastName} (${manager.email})`;
                    managerSelect.appendChild(option);
                });
            }
        }
    } catch (error) {
        console.error('Error loading managers:', error);
    }
}

function displayAllTeams(teams) {
    const container = document.getElementById('teamsList');
    
    if (teams.length === 0) {
        container.innerHTML = '<p class="text-center">Không có nhóm nào</p>';
        return;
    }
    
    container.innerHTML = teams.map(team => `
        <div class="team-item">
            <div class="team-info-display">
                <div class="team-details">
                    <div class="team-name">${team.name}</div>
                    <div class="team-description">${team.description || 'Không có mô tả'}</div>
                    <div class="team-manager">Quản lý: ${team.manager.firstName} ${team.manager.lastName}</div>
                    <div class="team-members">Thành viên: ${team.totalMembers}</div>
                </div>
                <div class="team-actions">
                    <button class="btn btn-sm btn-secondary" onclick="viewTeamDetails('${team.id}')">
                        <i class="fas fa-eye"></i> Xem chi tiết
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

async function loadSystemOverview() {
    try {
        // This would be a custom API endpoint for system overview
        // For now, we'll create a mock overview
        const overview = {
            totalUsers: 25,
            totalTeams: 5,
            totalTasks: 150,
            activeTasks: 45
        };
        
        displaySystemOverview(overview);
    } catch (error) {
        showError('Lỗi kết nối: ' + error.message);
    }
}

function displaySystemOverview(overview) {
    const container = document.getElementById('systemOverview');
    
    container.innerHTML = `
        <div class="overview-item">
            <div class="overview-value">${overview.totalUsers}</div>
            <div class="overview-label">Tổng người dùng</div>
        </div>
        <div class="overview-item">
            <div class="overview-value">${overview.totalTeams}</div>
            <div class="overview-label">Tổng nhóm</div>
        </div>
        <div class="overview-item">
            <div class="overview-value">${overview.totalTasks}</div>
            <div class="overview-label">Tổng công việc</div>
        </div>
        <div class="overview-item">
            <div class="overview-value">${overview.activeTasks}</div>
            <div class="overview-label">Công việc đang thực hiện</div>
        </div>
    `;
}

// User management
async function handleCreateUser(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const userData = {
        email: formData.get('email'),
        firstName: formData.get('firstName'),
        lastName: formData.get('lastName'),
        password: formData.get('password'),
        role: formData.get('role')
    };
    
    try {
        showLoading();
        
        // Determine which registration endpoint to use based on role
        let endpoint = '';
        switch(userData.role) {
            case 'STAFF':
                endpoint = '/users/register/staff';
                break;
            case 'MANAGER':
                endpoint = '/users/register/manager';
                break;
            case 'ADMIN':
                endpoint = '/users/register/admin';
                break;
            default:
                showError('Role không hợp lệ');
                return;
        }
        
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify(userData)
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            showSuccess('Tạo người dùng thành công!');
            e.target.reset();
            loadAllUsers(); // Refresh user list
        } else {
            showError('Tạo người dùng thất bại: ' + (data.message || 'Lỗi không xác định'));
        }
    } catch (error) {
        showError('Lỗi kết nối: ' + error.message);
    } finally {
        hideLoading();
    }
}

async function toggleUserStatus(userId, currentStatus) {
    try {
        showLoading();
        const endpoint = currentStatus ? 'deactivate' : 'activate';
        
        const response = await fetch(`${API_BASE_URL}/users/${userId}/${endpoint}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            showSuccess(`Người dùng đã được ${currentStatus ? 'vô hiệu hóa' : 'kích hoạt'} thành công!`);
            loadAllUsers(); // Refresh user list
        } else {
            showError('Thao tác thất bại: ' + (data.message || 'Lỗi không xác định'));
        }
    } catch (error) {
        showError('Lỗi kết nối: ' + error.message);
    } finally {
        hideLoading();
    }
}

async function deleteUser(userId) {
    if (!confirm('Bạn có chắc chắn muốn xóa người dùng này?')) {
        return;
    }
    
    try {
        showLoading();
        const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            showSuccess('Xóa người dùng thành công!');
            loadAllUsers(); // Refresh user list
        } else {
            showError('Xóa người dùng thất bại: ' + (data.message || 'Lỗi không xác định'));
        }
    } catch (error) {
        showError('Lỗi kết nối: ' + error.message);
    } finally {
        hideLoading();
    }
}

// Team management
async function handleCreateTeam(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const teamData = {
        name: formData.get('name'),
        description: formData.get('description'),
        managerId: formData.get('managerId')
    };
    
    try {
        showLoading();
        const response = await fetch(`${API_BASE_URL}/teams`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify(teamData)
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            showSuccess('Tạo nhóm thành công!');
            e.target.reset();
            loadAllTeams(); // Refresh team list
        } else {
            showError('Tạo nhóm thất bại: ' + (data.message || 'Lỗi không xác định'));
        }
    } catch (error) {
        showError('Lỗi kết nối: ' + error.message);
    } finally {
        hideLoading();
    }
}

async function viewTeamDetails(teamId) {
    // Open modal
    document.getElementById('teamDetailsModal').style.display = 'flex';
    
    // Load team details
    await loadTeamDetails(teamId);
}

async function loadTeamDetails(teamId) {
    try {
        showLoading();
        const response = await fetch(`${API_BASE_URL}/teams/${teamId}`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            displayTeamDetails(data.result);
        } else {
            showError('Không thể tải chi tiết nhóm: ' + (data.message || data.error || 'Lỗi không xác định'));
            closeTeamDetailsModal();
        }
    } catch (error) {
        showError('Lỗi kết nối: ' + error.message);
        closeTeamDetailsModal();
    } finally {
        hideLoading();
    }
}

function displayTeamDetails(team) {
    const container = document.getElementById('teamDetailsContent');
    
    // Format dates
    const createdAt = new Date(team.createdAt).toLocaleDateString('vi-VN');
    const updatedAt = new Date(team.updatedAt).toLocaleDateString('vi-VN');
    
    container.innerHTML = `
        <div class="team-details-info">
            <div class="team-details-header">
                <div class="team-details-name">${team.name}</div>
                <span class="team-details-status ${team.isActive ? 'active' : 'inactive'}">
                    <i class="fas fa-circle"></i> ${team.isActive ? 'Hoạt động' : 'Không hoạt động'}
                </span>
            </div>
            
            <div class="team-details-description">
                <i class="fas fa-info-circle"></i> ${team.description || 'Không có mô tả'}
            </div>
            
            <div class="team-details-stats">
                <div class="team-details-stat">
                    <div class="team-details-stat-value">${team.totalMembers}</div>
                    <div class="team-details-stat-label">Tổng thành viên</div>
                </div>
                <div class="team-details-stat">
                    <div class="team-details-stat-value">${team.staffMembers ? team.staffMembers.length : 0}</div>
                    <div class="team-details-stat-label">Nhân viên</div>
                </div>
                <div class="team-details-stat">
                    <div class="team-details-stat-value">${createdAt}</div>
                    <div class="team-details-stat-label">Ngày tạo</div>
                </div>
                <div class="team-details-stat">
                    <div class="team-details-stat-value">${updatedAt}</div>
                    <div class="team-details-stat-label">Cập nhật lần cuối</div>
                </div>
            </div>
        </div>
        
        <div class="team-details-section">
            <h4><i class="fas fa-user-tie"></i> Quản lý nhóm</h4>
            <div class="team-details-member">
                <div class="team-details-member-info">
                    <div class="team-details-member-avatar">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="team-details-member-details">
                        <h5>${team.manager.firstName} ${team.manager.lastName}</h5>
                        <p>${team.manager.email}</p>
                    </div>
                </div>
                <div class="team-details-member-role manager">
                    ${getRoleDisplayName(team.manager.role)}
                </div>
            </div>
        </div>
        
        <div class="team-details-section">
            <h4><i class="fas fa-users"></i> Thành viên nhóm (${team.staffMembers ? team.staffMembers.length : 0})</h4>
            <div class="team-details-members">
                ${team.staffMembers && team.staffMembers.length > 0 ? 
                    team.staffMembers.map(member => `
                        <div class="team-details-member">
                            <div class="team-details-member-info">
                                <div class="team-details-member-avatar">
                                    <i class="fas fa-user"></i>
                                </div>
                                <div class="team-details-member-details">
                                    <h5>${member.firstName} ${member.lastName}</h5>
                                    <p>${member.email}</p>
                                </div>
                            </div>
                            <div class="team-details-member-role staff">
                                ${getRoleDisplayName(member.role)}
                            </div>
                        </div>
                    `).join('') : 
                    '<p class="text-center" style="color: #6c757d; font-style: italic;">Chưa có thành viên nào</p>'
                }
            </div>
        </div>
        
        ${team.createdBy ? `
        <div class="team-details-section">
            <h4><i class="fas fa-crown"></i> Người tạo nhóm</h4>
            <div class="team-details-member">
                <div class="team-details-member-info">
                    <div class="team-details-member-avatar">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="team-details-member-details">
                        <h5>${team.createdBy.firstName || team.createdBy.userName || 'Admin'} ${team.createdBy.lastName || ''}</h5>
                        <p>${team.createdBy.email}</p>
                    </div>
                </div>
                <div class="team-details-member-role ${team.createdBy.role ? team.createdBy.role.toLowerCase() : 'admin'}">
                    ${getRoleDisplayName(team.createdBy.role || 'ADMIN')}
                </div>
            </div>
        </div>
        ` : ''}
    `;
}

function closeTeamDetailsModal() {
    document.getElementById('teamDetailsModal').style.display = 'none';
}

// Utility functions
function getRoleDisplayName(role) {
    const roleNames = {
        'ADMIN': 'Quản trị viên',
        'MANAGER': 'Quản lý',
        'STAFF': 'Nhân viên'
    };
    return roleNames[role] || role;
}

function showLoading() {
    document.getElementById('loadingOverlay').style.display = 'flex';
}

function hideLoading() {
    document.getElementById('loadingOverlay').style.display = 'none';
}

function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.textContent = message;
    document.body.appendChild(successDiv);
    
    setTimeout(() => {
        successDiv.remove();
    }, 3000);
}

function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}

// Team Member Management Functions
async function loadTeamsForMemberSelection() {
    try {
        const response = await fetch(`${API_BASE_URL}/teams?page=1&size=100`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            const teamSelect = document.getElementById('memberTeamSelect');
            teamSelect.innerHTML = '<option value="">Chọn nhóm...</option>';
            
            data.result.data.forEach(team => {
                const option = document.createElement('option');
                option.value = team.id;
                option.textContent = `${team.name} (${team.totalMembers || 0} thành viên)`;
                teamSelect.appendChild(option);
            });
        } else {
            console.error('Failed to load teams:', data);
            showError('Không thể tải danh sách nhóm');
        }
    } catch (error) {
        console.error('Error loading teams:', error);
        showError('Lỗi khi tải danh sách nhóm');
    }
}

async function loadStaffNoTeam() {
    try {
        const response = await fetch(`${API_BASE_URL}/teams/staff_no_team`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            const userSelect = document.getElementById('memberUserSelect');
            userSelect.innerHTML = '<option value="">Chọn thành viên...</option>';
            
            data.result.forEach(user => {
                const option = document.createElement('option');
                option.value = user.id;
                option.textContent = `${user.firstName} ${user.lastName} (${user.email})`;
                userSelect.appendChild(option);
            });
            
            if (data.result.length === 0) {
                const option = document.createElement('option');
                option.value = "";
                option.textContent = "Không có nhân viên nào khả dụng";
                option.disabled = true;
                userSelect.appendChild(option);
            }
        } else {
            console.error('Failed to load staff no team:', data);
            showError('Không thể tải danh sách nhân viên');
        }
    } catch (error) {
        console.error('Error loading staff no team:', error);
        showError('Lỗi khi tải danh sách nhân viên');
    }
}

async function handleAddMember(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const teamId = formData.get('teamId');
    const memberId = formData.get('memberId');
    
    if (!teamId || !memberId) {
        showError('Vui lòng chọn nhóm và thành viên');
        return;
    }
    
    try {
        showLoading();
        
        const response = await fetch(`${API_BASE_URL}/teams/${teamId}/members`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'Authorization': `Bearer ${authToken}`
            },
            body: `memberId=${memberId}`
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showSuccess('Thêm thành viên vào nhóm thành công!');
            closeAddMemberModal();
            
            // Refresh the data
            loadAllTeams();
        } else {
            console.error('Failed to add team member:', data);
            showError(data.message || 'Không thể thêm thành viên vào nhóm');
        }
    } catch (error) {
        console.error('Error adding team member:', error);
        showError('Lỗi khi thêm thành viên vào nhóm');
    } finally {
        hideLoading();
    }
}

// Modal functions
function showAddMemberModal() {
    loadTeamsForMemberSelection();
    loadStaffNoTeam();
    document.getElementById('addMemberModal').style.display = 'block';
}

function closeAddMemberModal() {
    document.getElementById('addMemberModal').style.display = 'none';
    document.getElementById('addMemberForm').reset();
}

// Update loadInitialData to include team member management
function loadInitialData() {
    loadAllUsers();
    loadAllTeams();
    loadSystemOverview();
    loadAllMemberKpis();
} 
