// Global variables
let currentUser = null;
let authToken = null;
const API_BASE_URL = 'http://localhost:8080/Task_KPI';

// DOM elements
const logoutBtn = document.getElementById('logoutBtn');
const userName = document.getElementById('userName');
const managerUserName = document.getElementById('managerUserName');

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    initializeManagerPage();
    setupEventListeners();
});

function initializeManagerPage() {
    // Check authentication
    authToken = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
    console.log('Auth token found:', !!authToken);
    
    if (!authToken) {
        console.log('No auth token, redirecting to login');
        window.location.href = 'index.html';
        return;
    }

    // Get current user from sessionStorage
    const userData = sessionStorage.getItem('currentUser');
    if (userData) {
        currentUser = JSON.parse(userData);
        console.log('Current user loaded:', currentUser);
    } else {
        console.log('No user data in sessionStorage');
    }

    // Set current month as default for month inputs
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const currentMonthValue = `${year}-${month}`;

    const reportMonthInput = document.getElementById('reportMonth');
    if (reportMonthInput) {
        reportMonthInput.value = currentMonthValue;
    }

    const teamKpiMonthInput = document.getElementById('teamKpiMonth');
    if (teamKpiMonthInput) {
        teamKpiMonthInput.value = currentMonthValue;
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
    
    // Task creation form
    const createTaskForm = document.getElementById('createTaskForm');
    if (createTaskForm) {
        createTaskForm.addEventListener('submit', handleCreateTask);
        
        // Set min date for deadline input
        const deadlineInput = document.getElementById('taskDeadline');
        if (deadlineInput) {
            const now = new Date();
            const tomorrow = new Date(now);
            tomorrow.setDate(tomorrow.getDate() + 1);
            const minDate = tomorrow.toISOString().slice(0, 16);
            deadlineInput.min = minDate;
        }
        
        // Add character count validation
        const titleInput = document.getElementById('taskTitle');
        const descriptionInput = document.getElementById('taskDescription');
        
        if (titleInput) {
            titleInput.addEventListener('input', function() {
                validateFieldLength(this, 200, 'title');
            });
        }
        
        if (descriptionInput) {
            descriptionInput.addEventListener('input', function() {
                validateFieldLength(this, 1000, 'description');
            });
        }
    }
    
    // Task edit form
    const editTaskForm = document.getElementById('editTaskForm');
    if (editTaskForm) {
        editTaskForm.addEventListener('submit', handleEditTask);
        
        // Add character count validation for edit form
        const editTitleInput = document.getElementById('editTaskTitle');
        const editDescriptionInput = document.getElementById('editTaskDescription');
        
        if (editTitleInput) {
            editTitleInput.addEventListener('input', function() {
                validateFieldLength(this, 200, 'editTitle');
            });
        }
        
        if (editDescriptionInput) {
            editDescriptionInput.addEventListener('input', function() {
                validateFieldLength(this, 1000, 'editDescription');
            });
        }
    }
    
    // Add member form
    const addMemberForm = document.getElementById('addMemberForm');
    if (addMemberForm) {
        addMemberForm.addEventListener('submit', handleAddMember);
    }
}

function validateFieldLength(input, maxLength, fieldName) {
    const currentLength = input.value.length;
    const remaining = maxLength - currentLength;
    
    // Update help text
    const helpElement = input.parentNode.querySelector('.form-help');
    if (helpElement) {
        if (remaining < 0) {
            helpElement.textContent = `Vượt quá ${Math.abs(remaining)} ký tự`;
            helpElement.style.color = '#dc3545';
            input.style.borderColor = '#dc3545';
        } else if (remaining <= 50) {
            helpElement.textContent = `Còn lại ${remaining} ký tự`;
            helpElement.style.color = '#ffc107';
            input.style.borderColor = '#ffc107';
        } else {
            helpElement.textContent = `Tối đa ${maxLength} ký tự`;
            helpElement.style.color = '#666';
            input.style.borderColor = '#e1e5e9';
        }
    }
}

function updateUserInfo() {
    if (currentUser) {
        userName.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
        managerUserName.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
    } else {
        // If no currentUser, try to get from sessionStorage
        const userData = sessionStorage.getItem('currentUser');
        if (userData) {
            currentUser = JSON.parse(userData);
            userName.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
            managerUserName.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
        }
    }
}

function loadInitialData() {
    loadMyTeam();
    loadTeamTasks();
    loadTaskReport();
    loadTeamKpi();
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

// Manager functions
async function loadMyTeam() {
    try {
        const response = await fetch(`${API_BASE_URL}/teams/my-team`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            displayMyTeam(data.result);
            // Load team members for task assignment
            loadTeamMembers();
        } else {
            showError('Không thể tải thông tin nhóm: ' + (data.message || data.error || 'Lỗi không xác định'));
        }
    } catch (error) {
        showError('Lỗi kết nối: ' + error.message);
    }
}

function displayMyTeam(team) {
    const container = document.getElementById('myTeamData');
    
    // Format dates
    const createdAt = new Date(team.createdAt).toLocaleDateString('vi-VN');
    const updatedAt = new Date(team.updatedAt).toLocaleDateString('vi-VN');
    
    container.innerHTML = `
        <div class="team-info">
            <div class="team-header">
                <h3 class="team-name">${team.name}</h3>
                <span class="team-status ${team.isActive ? 'active' : 'inactive'}">
                    <i class="fas fa-circle"></i> ${team.isActive ? 'Hoạt động' : 'Không hoạt động'}
                </span>
            </div>
            
            <div class="team-description">
                <i class="fas fa-info-circle"></i> ${team.description || 'Không có mô tả'}
            </div>
            
            <div class="team-details">
                <div class="detail-section">
                    <h4><i class="fas fa-user-tie"></i> Quản lý nhóm</h4>
                    <div class="member-info">
                        <div class="member-avatar">
                            <i class="fas fa-user"></i>
                        </div>
                        <div class="member-details">
                            <div class="member-name">${team.manager.firstName} ${team.manager.lastName}</div>
                            <div class="member-email">${team.manager.email}</div>
                            <div class="member-role">${getRoleDisplayName(team.manager.role)}</div>
                        </div>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4><i class="fas fa-users"></i> Thành viên (${team.totalMembers})</h4>
                    <div class="members-list">
                        ${team.staffMembers.map(member => `
                            <div class="member-info">
                                <div class="member-avatar">
                                    <i class="fas fa-user"></i>
                                </div>
                                <div class="member-details">
                                    <div class="member-name">${member.firstName} ${member.lastName}</div>
                                    <div class="member-email">${member.email}</div>
                                    <div class="member-role">${getRoleDisplayName(member.role)}</div>
                                    <div class="member-status ${member.active ? 'active' : 'inactive'}">
                                        <i class="fas fa-circle"></i> ${member.active ? 'Hoạt động' : 'Không hoạt động'}
                                    </div>
                                    <button class="btn btn-sm btn-info" onclick="showStaffKpiModal('${member.id}', '${member.firstName} ${member.lastName}')">
                                        <i class='fas fa-chart-line'></i> Xem KPI
                                    </button>
                                </div>
                            </div>
                        `).join('')}
                        ${team.staffMembers.length === 0 ? '<p class="no-members">Chưa có thành viên nào</p>' : ''}
                    </div>
                </div>
                
                <div class="detail-section">
                    <h4><i class="fas fa-crown"></i> Người tạo nhóm</h4>
                    <div class="member-info">
                        <div class="member-avatar">
                            <i class="fas fa-user"></i>
                        </div>
                        <div class="member-details">
                            <div class="member-name">${team.createdBy.userName || team.createdBy.firstName || 'Admin'}</div>
                            <div class="member-email">${team.createdBy.email}</div>
                            <div class="member-role">${getRoleDisplayName(team.createdBy.role)}</div>
                        </div>
                    </div>
                </div>
                
                <div class="team-stats">
                    <div class="stat-item">
                        <div class="stat-value">${team.totalMembers}</div>
                        <div class="stat-label">Tổng thành viên</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${team.staffMembers.length}</div>
                        <div class="stat-label">Nhân viên</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${createdAt}</div>
                        <div class="stat-label">Ngày tạo</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${updatedAt}</div>
                        <div class="stat-label">Cập nhật lần cuối</div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

async function loadTeamMembers() {
    try {
        const response = await fetch(`${API_BASE_URL}/teams/my-team`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            // Populate assignee dropdown for task creation
            const assigneeSelect = document.getElementById('taskAssignee');
            if (assigneeSelect) {
                assigneeSelect.innerHTML = '<option value="">Chọn thành viên...</option>';
                
                // Add team members to dropdown
                data.result.staffMembers.forEach(member => {
                    const option = document.createElement('option');
                    option.value = member.id;
                    option.textContent = `${member.firstName} ${member.lastName} (${member.email})`;
                    assigneeSelect.appendChild(option);
                });
            }
            
            // Populate assignee dropdown for search
            const searchAssigneeSelect = document.getElementById('teamTaskAssignee');
            if (searchAssigneeSelect) {
                searchAssigneeSelect.innerHTML = '<option value="">Tất cả thành viên</option>';
                
                // Add team members to search dropdown
                data.result.staffMembers.forEach(member => {
                    const option = document.createElement('option');
                    option.value = member.id;
                    option.textContent = `${member.firstName} ${member.lastName}`;
                    searchAssigneeSelect.appendChild(option);
                });
            }
        }
    } catch (error) {
        console.error('Error loading team members:', error);
    }
}

async function loadTeamMembersForEdit() {
    try {
        const response = await fetch(`${API_BASE_URL}/teams/my-team`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            // Populate assignee dropdown for task edit
            const editAssigneeSelect = document.getElementById('editTaskAssignee');
            if (editAssigneeSelect) {
                editAssigneeSelect.innerHTML = '<option value="">Chọn thành viên...</option>';
                
                // Add team members to dropdown
                data.result.staffMembers.forEach(member => {
                    const option = document.createElement('option');
                    option.value = member.id;
                    option.textContent = `${member.firstName} ${member.lastName} (${member.email})`;
                    editAssigneeSelect.appendChild(option);
                });
            }
        }
    } catch (error) {
        console.error('Error loading team members for edit:', error);
    }
}

async function loadTeamTasks() {
    try {
        const response = await fetch(`${API_BASE_URL}/tasks/team`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            displayTeamTasks(data.result.data || []);
        } else {
            showError('Không thể tải công việc nhóm');
        }
    } catch (error) {
        showError('Lỗi kết nối: ' + error.message);
    }
}

async function searchTeamTasks() {
    try {
        showLoading();
        
        // Get search parameters
        const keyword = document.getElementById('teamTaskKeyword').value.trim();
        const status = document.getElementById('teamTaskStatus').value;
        const priority = document.getElementById('teamTaskPriority').value;
        const assigneeId = document.getElementById('teamTaskAssignee').value;
        const sortBy = document.getElementById('teamTaskSortBy').value;
        const sortDirection = document.getElementById('teamTaskSortDirection').value;
        
        // Build query parameters
        const params = new URLSearchParams();
        if (keyword) params.append('keyword', keyword);
        if (status) params.append('status', status);
        if (priority) params.append('priority', priority);
        if (assigneeId) params.append('assigneeId', assigneeId);
        if (sortBy) params.append('sortBy', sortBy);
        if (sortDirection) params.append('sortDirection', sortDirection);
        params.append('page', '1');
        params.append('size', '50');
        
        const response = await fetch(`${API_BASE_URL}/tasks/search/team?${params.toString()}`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            displayTeamTasks(data.result.data || []);
            showSuccess(`Tìm thấy ${data.result.data.length} công việc`);
        } else {
            showError('Không thể tìm kiếm công việc nhóm');
        }
    } catch (error) {
        showError('Lỗi kết nối: ' + error.message);
    } finally {
        hideLoading();
    }
}

function clearTeamSearch() {
    // Clear all search inputs
    document.getElementById('teamTaskKeyword').value = '';
    document.getElementById('teamTaskStatus').value = '';
    document.getElementById('teamTaskPriority').value = '';
    document.getElementById('teamTaskAssignee').value = '';
    document.getElementById('teamTaskSortBy').value = '';
    document.getElementById('teamTaskSortDirection').value = 'DESC';
    
    // Reload original tasks
    loadTeamTasks();
}

function displayTeamTasks(tasks) {
    const container = document.getElementById('teamTasksList');
    
    if (tasks.length === 0) {
        container.innerHTML = '<p class="text-center">Không có công việc nào</p>';
        return;
    }
    
    container.innerHTML = tasks.map(task => `
        <div class="task-item">
            <div class="task-header">
                <div>
                    <div class="task-title">${task.title}</div>
                    <div class="task-description">${task.description || 'Không có mô tả'}</div>
                </div>
                <div class="task-actions">
                    <button class="btn btn-sm btn-warning" onclick="openTaskEditModal('${task.id}', '${task.title}', '${task.description || ''}', '${task.status}', '${task.priority}', '${task.assignee.id}', '${task.deadline || ''}')">
                        <i class="fas fa-edit"></i> Chỉnh sửa
                    </button>
                    <button class="btn btn-sm btn-info" onclick="openTaskHistoryModal('${task.id}', '${task.title}')">
                        <i class="fas fa-history"></i> Lịch sử
                    </button>
                </div>
            </div>
            <div class="task-meta">
                <span class="status-${task.status.toLowerCase().replace('_', '-')}">
                    <i class="fas fa-circle"></i> ${getStatusDisplayName(task.status)}
                </span>
                <span class="priority-${task.priority.toLowerCase()}">
                    <i class="fas fa-exclamation-triangle"></i> ${getPriorityDisplayName(task.priority)}
                </span>
                <span>
                    <i class="fas fa-user"></i> ${task.assignee.firstName} ${task.assignee.lastName}
                </span>
                <span>
                    <i class="fas fa-calendar"></i> ${formatDate(task.deadline)}
                </span>
            </div>
        </div>
    `).join('');
}

async function loadTaskReport() {
    try {
        const monthInput = document.getElementById('reportMonth');
        const month = formatMonthParameter(monthInput.value);
        
        const response = await fetch(`${API_BASE_URL}/tasks/report?month=${month}`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            displayTaskReport(data.result);
        } else {
            showError('Không thể tải báo cáo');
        }
    } catch (error) {
        showError('Lỗi kết nối: ' + error.message);
    }
}

function displayTaskReport(report) {
    const container = document.getElementById('taskReportData');
    
    // Format generated date
    const generatedDate = new Date(report.generatedAt).toLocaleString('vi-VN');
    
    container.innerHTML = `
        <div class="report-header">
            <h4><i class="fas fa-chart-bar"></i> Báo cáo tháng ${report.monthYear}</h4>
            <p class="report-info">Nhóm: ${report.teamName} | Cập nhật: ${generatedDate}</p>
        </div>
        
        <div class="kpi-data">
            <div class="kpi-item">
                <div class="kpi-value">${report.totalTasks}</div>
                <div class="kpi-label">Tổng công việc</div>
            </div>
            <div class="kpi-item">
                <div class="kpi-value">${report.doneTasks}</div>
                <div class="kpi-label">Đã hoàn thành</div>
            </div>
            <div class="kpi-item">
                <div class="kpi-value">${formatPercentage(report.donePercentage)}</div>
                <div class="kpi-label">Tỷ lệ hoàn thành</div>
            </div>
            <div class="kpi-item">
                <div class="kpi-value">${formatPercentage(report.onTimePercentage)}</div>
                <div class="kpi-label">Tỷ lệ đúng hạn</div>
            </div>
        </div>
        
        <div class="report-sections">
            <div class="report-section">
                <h5><i class="fas fa-list"></i> Thống kê theo trạng thái</h5>
                <div class="status-stats">
                    <div class="stat-item">
                        <span class="status-todo">${report.todoTasks}</span>
                        <span class="stat-label">Chờ thực hiện</span>
                        <span class="stat-percentage">${formatPercentage(report.todoPercentage)}</span>
                    </div>
                    <div class="stat-item">
                        <span class="status-in-progress">${report.inProgressTasks}</span>
                        <span class="stat-label">Đang thực hiện</span>
                        <span class="stat-percentage">${formatPercentage(report.inProgressPercentage)}</span>
                    </div>
                    <div class="stat-item">
                        <span class="status-done">${report.doneTasks}</span>
                        <span class="stat-label">Hoàn thành</span>
                        <span class="stat-percentage">${formatPercentage(report.donePercentage)}</span>
                    </div>
                </div>
            </div>
            
            <div class="report-section">
                <h5><i class="fas fa-exclamation-triangle"></i> Thống kê theo độ ưu tiên</h5>
                <div class="priority-stats">
                    <div class="stat-item">
                        <span class="priority-low">${report.lowPriorityTasks}</span>
                        <span class="stat-label">Ưu tiên thấp</span>
                    </div>
                    <div class="stat-item">
                        <span class="priority-medium">${report.mediumPriorityTasks}</span>
                        <span class="stat-label">Ưu tiên trung bình</span>
                    </div>
                    <div class="stat-item">
                        <span class="priority-high">${report.highPriorityTasks}</span>
                        <span class="stat-label">Ưu tiên cao</span>
                    </div>
                </div>
            </div>
            
            <div class="report-section">
                <h5><i class="fas fa-clock"></i> Thống kê thời gian</h5>
                <div class="time-stats">
                    <div class="stat-item">
                        <span class="status-done">${report.onTimeTasks}</span>
                        <span class="stat-label">Đúng hạn</span>
                        <span class="stat-percentage">${formatPercentage(report.onTimePercentage)}</span>
                    </div>
                    <div class="stat-item">
                        <span class="status-overdue">${report.overdueTasks}</span>
                        <span class="stat-label">Quá hạn</span>
                        <span class="stat-percentage">${formatPercentage(100 - report.onTimePercentage)}</span>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="member-summaries">
            <h5><i class="fas fa-users"></i> Tóm tắt từng thành viên</h5>
            ${report.memberSummaries.map(member => `
                <div class="member-summary">
                    <div class="member-header">
                        <div class="member-info">
                            <h6>${member.memberName}</h6>
                            <p class="member-email">${member.email}</p>
                        </div>
                        <div class="member-stats">
                            <span class="stat-badge">${member.totalTasks} công việc</span>
                            <span class="stat-badge success">${member.completedTasks} hoàn thành</span>
                            <span class="stat-badge warning">${member.pendingTasks} đang làm</span>
                        </div>
                    </div>
                    <div class="member-details">
                        <div class="detail-row">
                            <span class="detail-label">Tỷ lệ hoàn thành:</span>
                            <span class="detail-value">${formatPercentage(member.completionRate)}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Đúng hạn:</span>
                            <span class="detail-value">${member.onTimeTasks}/${member.totalTasks} (${formatPercentage(member.onTimeRate)})</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Quá hạn:</span>
                            <span class="detail-value">${member.overdueTasks} công việc</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Ưu tiên cao:</span>
                            <span class="detail-value">${member.highPriorityCompleted}/${member.highPriorityTasks} hoàn thành</span>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

async function loadTeamKpi() {
    try {
        const monthInput = document.getElementById('teamKpiMonth');
        const month = formatMonthParameter(monthInput.value);
        
        const response = await fetch(`${API_BASE_URL}/kpi/team?month=${month}`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            displayTeamKpi(data.result);
        } else {
            showError('Không thể tải KPI nhóm');
        }
    } catch (error) {
        showError('Lỗi kết nối: ' + error.message);
    }
}

function displayTeamKpi(teamKpi) {
    const container = document.getElementById('teamKpiData');
    
    container.innerHTML = `
        <div class="kpi-data">
            <div class="kpi-item kpi-average">
                <div class="kpi-value">${teamKpi.averageKpiScore.toFixed(1)}</div>
                <div class="kpi-label">Điểm KPI trung bình</div>
            </div>
        </div>
        <div class="team-kpi-members">
            <h4><i class="fas fa-users"></i> KPI từng thành viên</h4>
            <div class="member-kpi-grid">
                ${teamKpi.memberKpis.map(kpi => `
                    <div class="member-kpi-item">
                        <div class="member-kpi-header">
                            <span class="member-name">${kpi.name}</span>
                            <span class="member-email">${kpi.email}</span>
                        </div>
                        <div class="member-kpi-body">
                            <div class="member-kpi-stat">
                                <b>KPI Score</b>
                                ${kpi.kpiScore.toFixed(1)}
                            </div>
                            <div class="member-kpi-stat">
                                <b>Hoàn thành</b>
                                ${formatPercentage(kpi.completionRate)}
                            </div>
                            <div class="member-kpi-stat">
                                <b>Đúng hạn</b>
                                ${formatPercentage(kpi.onTimeRate)}
                            </div>
                            <div class="member-kpi-stat">
                                <b>Ưu tiên cao</b>
                                ${formatPercentage(kpi.highPrioritySuccessRate)}
                            </div>
                            <div class="member-kpi-stat">
                                <b>Tính lúc</b>
                                ${formatDate(kpi.calculatedAt)}
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

// Modal functions
let currentHistoryTaskId = null;
let currentEditTaskId = null;

function openTaskHistoryModal(taskId, taskTitle) {
    currentHistoryTaskId = taskId;
    
    document.getElementById('taskHistoryTitle').textContent = taskTitle;
    document.getElementById('taskHistoryModal').style.display = 'flex';
    
    // Load task history
    loadTaskHistory(taskId);
}

function closeTaskHistoryModal() {
    document.getElementById('taskHistoryModal').style.display = 'none';
    currentHistoryTaskId = null;
}

function openTaskEditModal(taskId, taskTitle, taskDescription, taskStatus, taskPriority, taskAssigneeId, taskDeadline) {
    currentEditTaskId = taskId;
    
    // Populate form fields
    document.getElementById('editTaskTitle').value = taskTitle;
    document.getElementById('editTaskDescription').value = taskDescription;
    document.getElementById('editTaskStatus').value = taskStatus;
    document.getElementById('editTaskPriority').value = taskPriority;
    document.getElementById('editTaskAssignee').value = taskAssigneeId;
    
    // Handle deadline
    if (taskDeadline && taskDeadline !== 'null') {
        // Convert to datetime-local format
        const deadlineDate = new Date(taskDeadline);
        const localDateTime = new Date(deadlineDate.getTime() - deadlineDate.getTimezoneOffset() * 60000);
        document.getElementById('editTaskDeadline').value = localDateTime.toISOString().slice(0, 16);
    } else {
        document.getElementById('editTaskDeadline').value = '';
    }
    
    // Populate assignee dropdown if not already populated
    if (document.getElementById('editTaskAssignee').options.length <= 1) {
        loadTeamMembersForEdit();
    }
    
    document.getElementById('taskEditModal').style.display = 'flex';
}

function closeTaskEditModal() {
    document.getElementById('taskEditModal').style.display = 'none';
    currentEditTaskId = null;
    document.getElementById('editTaskForm').reset();
}

// Modal KPI cho staff
function showStaffKpiModal(userId, userName) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>KPI của ${userName}</h3>
                <span class="close" onclick="this.closest('.modal').remove()">&times;</span>
            </div>
            <div class="modal-body" id="staffKpiModalBody">
                <div class="loading">Đang tải KPI...</div>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    loadStaffKpi(userId);
}

async function loadStaffKpi(userId) {
    const modalBody = document.getElementById('staffKpiModalBody');
    try {
        const response = await fetch(`${API_BASE_URL}/kpi/${userId}`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        const data = await response.json();
        if (response.ok && data.result) {
            const kpi = data.result;
            modalBody.innerHTML = `
                <div class='kpi-modal-content'>
                    <div><b>Tháng:</b> ${kpi.month}-${kpi.year}</div>
                    <div><b>Tỷ lệ hoàn thành:</b> ${formatPercentage(kpi.completionRate)}</div>
                    <div><b>Tỷ lệ đúng hạn:</b> ${formatPercentage(kpi.onTimeRate)}</div>
                    <div><b>Tỷ lệ ưu tiên cao hoàn thành:</b> ${formatPercentage(kpi.highPrioritySuccessRate)}</div>
                    <div><b>KPI Score:</b> ${formatPercentage(kpi.kpiScore)}</div>
                    <div><b>Thời điểm tính:</b> ${formatDate(kpi.calculatedAt)}</div>
                </div>
            `;
        } else {
            modalBody.innerHTML = '<div class="error">Không thể tải KPI</div>';
        }
    } catch (error) {
        modalBody.innerHTML = '<div class="error">Lỗi kết nối</div>';
    }
}

// Task creation
async function handleCreateTask(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    
    // Validate required fields
    const title = formData.get('title');
    const assigneeId = formData.get('assigneeId');
    const description = formData.get('description');
    
    if (!title || !title.trim()) {
        showError('Tiêu đề công việc là bắt buộc');
        return;
    }
    
    if (title.length > 200) {
        showError('Tiêu đề không được vượt quá 200 ký tự');
        return;
    }
    
    if (description && description.length > 1000) {
        showError('Mô tả không được vượt quá 1000 ký tự');
        return;
    }
    
    if (!assigneeId) {
        showError('Vui lòng chọn người được giao');
        return;
    }
    
    // Format deadline if provided
    let deadline = formData.get('deadline');
    if (deadline) {
        // Convert datetime-local to ISO string
        const deadlineDate = new Date(deadline);
        if (deadlineDate <= new Date()) {
            showError('Deadline phải là thời gian trong tương lai');
            return;
        }
        deadline = deadlineDate.toISOString();
    }
    
    const taskData = {
        title: title.trim(),
        description: description || '',
        assigneeId: assigneeId,
        priority: formData.get('priority') || 'MEDIUM',
        deadline: deadline
    };
    
    // Remove deadline if not provided
    if (!deadline) {
        delete taskData.deadline;
    }
    
    try {
        showLoading();
        const response = await fetch(`${API_BASE_URL}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify(taskData)
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            showSuccess('Tạo công việc thành công!');
            e.target.reset();
            loadTeamTasks(); // Refresh task list
        } else {
            showError('Tạo công việc thất bại: ' + (data.message || 'Lỗi không xác định'));
        }
    } catch (error) {
        showError('Lỗi kết nối: ' + error.message);
    } finally {
        hideLoading();
    }
}

// Task edit
async function handleEditTask(e) {
    e.preventDefault();
    
    if (!currentEditTaskId) {
        showError('Không có công việc được chọn');
        return;
    }
    
    const formData = new FormData(e.target);
    
    // Validate required fields
    const title = formData.get('title');
    const assigneeId = formData.get('assigneeId');
    const description = formData.get('description');
    
    if (!title || !title.trim()) {
        showError('Tiêu đề công việc là bắt buộc');
        return;
    }
    
    if (title.length > 200) {
        showError('Tiêu đề không được vượt quá 200 ký tự');
        return;
    }
    
    if (description && description.length > 1000) {
        showError('Mô tả không được vượt quá 1000 ký tự');
        return;
    }
    
    if (!assigneeId) {
        showError('Vui lòng chọn người được giao');
        return;
    }
    
    // Format deadline if provided
    let deadline = formData.get('deadline');
    if (deadline) {
        // Convert datetime-local to ISO string
        const deadlineDate = new Date(deadline);
        deadline = deadlineDate.toISOString();
    }
    
    const taskData = {
        title: title.trim(),
        description: description || '',
        assigneeId: assigneeId,
        priority: formData.get('priority') || 'MEDIUM',
        status: formData.get('status') || 'TODO',
        deadline: deadline
    };
    
    // Remove deadline if not provided
    if (!deadline) {
        delete taskData.deadline;
    }
    
    try {
        showLoading();
        const response = await fetch(`${API_BASE_URL}/tasks/${currentEditTaskId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify(taskData)
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            showSuccess('Cập nhật công việc thành công!');
            closeTaskEditModal();
            loadTeamTasks(); // Refresh task list
        } else {
            showError('Cập nhật công việc thất bại: ' + (data.message || 'Lỗi không xác định'));
        }
    } catch (error) {
        showError('Lỗi kết nối: ' + error.message);
    } finally {
        hideLoading();
    }
}

// Task History functions
async function loadTaskHistory(taskId) {
    try {
        showLoading();
        const response = await fetch(`${API_BASE_URL}/tasks/${taskId}/history`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            displayTaskHistory(data.result);
        } else {
            showError('Không thể tải lịch sử công việc: ' + (data.message || data.error || 'Lỗi không xác định'));
        }
    } catch (error) {
        showError('Lỗi kết nối: ' + error.message);
    } finally {
        hideLoading();
    }
}

function displayTaskHistory(history) {
    const container = document.getElementById('taskHistoryList');
    
    if (history.length === 0) {
        container.innerHTML = '<p class="text-center">Không có lịch sử thay đổi</p>';
        return;
    }
    
    container.innerHTML = history.map(item => `
        <div class="history-item">
            <div class="history-header">
                <div class="history-user">
                    <i class="fas fa-user"></i>
                    ${item.changedBy.firstName} ${item.changedBy.lastName}
                </div>
                <div class="history-time">
                    <i class="fas fa-clock"></i>
                    ${formatDate(item.changedAt)}
                </div>
            </div>
            <div class="history-content">
                <div class="history-field">
                    <strong>${getFieldDisplayName(item.fieldName)}:</strong>
                </div>
                <div class="history-changes">
                    <span class="old-value">${item.oldValue || 'Không có'}</span>
                    <i class="fas fa-arrow-right"></i>
                    <span class="new-value">${item.newValue || 'Không có'}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// Utility functions - Now using utils.js
// All utility functions have been moved to utils.js

// Team Member Management Functions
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
    const memberId = formData.get('memberId');
    
    if (!memberId) {
        showError('Vui lòng chọn thành viên');
        return;
    }
    
    try {
        showLoading();
        
        // Get current user's team ID
        const teamResponse = await fetch(`${API_BASE_URL}/teams/my-team`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const teamData = await teamResponse.json();
        
        if (!teamResponse.ok || !teamData.result) {
            showError('Không thể lấy thông tin nhóm của bạn');
            return;
        }
        
        const teamId = teamData.result.id;
        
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
            loadMyTeam();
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
    loadStaffNoTeam();
    document.getElementById('addMemberModal').style.display = 'block';
}

function closeAddMemberModal() {
    document.getElementById('addMemberModal').style.display = 'none';
    document.getElementById('addMemberForm').reset();
}

// Update loadInitialData to include team member management
function loadInitialData() {
    loadMyTeam();
    loadTeamTasks();
    loadTaskReport();
    loadTeamKpi();
} 
