// Global variables
let currentUser = null;
let authToken = null;
const API_BASE_URL = 'http://localhost:8080/Task_KPI';

// DOM elements
const logoutBtn = document.getElementById('logoutBtn');
const userName = document.getElementById('userName');
const staffUserName = document.getElementById('staffUserName');

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    initializeStaffPage();
    setupEventListeners();
});

function initializeStaffPage() {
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
    const kpiMonthInput = document.getElementById('kpiMonth');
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
    
    // Task update form
    const updateTaskForm = document.getElementById('updateTaskForm');
    if (updateTaskForm) {
        updateTaskForm.addEventListener('submit', handleUpdateTaskStatus);
    }
}

function updateUserInfo() {
    if (currentUser) {
        userName.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
        staffUserName.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
    } else {
        // If no currentUser, try to get from sessionStorage
        const userData = sessionStorage.getItem('currentUser');
        if (userData) {
            currentUser = JSON.parse(userData);
            userName.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
            staffUserName.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
        }
    }
}

function loadInitialData() {
    loadMyTasks();
    loadMyKpi();
    loadKpiHistory();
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

// Staff functions
async function loadMyTasks() {
    try {
        showLoading();
        const response = await fetch(`${API_BASE_URL}/tasks/mine`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            displayMyTasks(data.result.data || []);
        } else {
            showError('Không thể tải danh sách công việc: ' + (data.message || data.error || 'Lỗi không xác định'));
        }
    } catch (error) {
        showError('Lỗi kết nối: ' + error.message);
    } finally {
        hideLoading();
    }
}

async function searchMyTasks() {
    try {
        showLoading();
        
        // Get search parameters
        const keyword = document.getElementById('taskKeyword').value.trim();
        const status = document.getElementById('taskStatus').value;
        const priority = document.getElementById('taskPriority').value;
        const sortBy = document.getElementById('taskSortBy').value;
        const sortDirection = document.getElementById('taskSortDirection').value;
        
        // Build query parameters
        const params = new URLSearchParams();
        if (keyword) params.append('keyword', keyword);
        if (status) params.append('status', status);
        if (priority) params.append('priority', priority);
        if (sortBy) params.append('sortBy', sortBy);
        if (sortDirection) params.append('sortDirection', sortDirection);
        params.append('page', '1');
        params.append('size', '50');
        
        const response = await fetch(`${API_BASE_URL}/tasks/search/mine?${params.toString()}`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            displayMyTasks(data.result.data || []);
            showSuccess(`Tìm thấy ${data.result.data.length} công việc`);
        } else {
            showError('Không thể tìm kiếm công việc');
        }
    } catch (error) {
        showError('Lỗi kết nối: ' + error.message);
    } finally {
        hideLoading();
    }
}

function clearSearch() {
    // Clear all search inputs
    document.getElementById('taskKeyword').value = '';
    document.getElementById('taskStatus').value = '';
    document.getElementById('taskPriority').value = '';
    document.getElementById('taskSortBy').value = '';
    document.getElementById('taskSortDirection').value = 'DESC';
    
    // Reload original tasks
    loadMyTasks();
}

function displayMyTasks(tasks) {
    const container = document.getElementById('myTasksList');
    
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
                    <button class="btn btn-sm btn-info" onclick="openTaskHistoryModal('${task.id}', '${task.title}')">
                        <i class="fas fa-history"></i> Lịch sử
                    </button>
                    <button class="btn btn-sm btn-primary" onclick="openTaskModal('${task.id}', '${task.title}', '${task.status}')">
                        <i class="fas fa-edit"></i> Cập nhật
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
                    <i class="fas fa-calendar"></i> ${formatDate(task.deadline)}
                </span>
            </div>
        </div>
    `).join('');
}

async function loadMyKpi() {
    try {
        const monthInput = document.getElementById('kpiMonth');
        const month = formatMonthParameter(monthInput.value);
        
        const response = await fetch(`${API_BASE_URL}/kpi/mine?month=${month}`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            displayMyKpi(data.result);
        } else {
            showError('Không thể tải KPI');
        }
    } catch (error) {
        showError('Lỗi kết nối: ' + error.message);
    }
}

function displayMyKpi(kpi) {
    const container = document.getElementById('myKpiData');
    
    container.innerHTML = `
        <div class="kpi-item">
            <div class="kpi-value">${formatPercentage(kpi.completionRate)}</div>
            <div class="kpi-label">Tỷ lệ hoàn thành</div>
        </div>
        <div class="kpi-item">
            <div class="kpi-value">${formatPercentage(kpi.onTimeRate)}</div>
            <div class="kpi-label">Tỷ lệ đúng hạn</div>
        </div>
        <div class="kpi-item">
            <div class="kpi-value">${formatPercentage(kpi.highPrioritySuccessRate)}</div>
            <div class="kpi-label">Tỷ lệ ưu tiên cao</div>
        </div>
        <div class="kpi-item">
            <div class="kpi-value">${kpi.kpiScore.toFixed(1)}</div>
            <div class="kpi-label">Điểm KPI</div>
        </div>
    `;
}

async function loadKpiHistory() {
    try {
        const response = await fetch(`${API_BASE_URL}/kpi/history`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            displayKpiHistory(data.result.data || []);
        } else {
            showError('Không thể tải lịch sử KPI');
        }
    } catch (error) {
        showError('Lỗi kết nối: ' + error.message);
    }
}

function displayKpiHistory(history) {
    const container = document.getElementById('kpiHistoryList');
    
    if (history.length === 0) {
        container.innerHTML = '<p class="text-center">Không có lịch sử KPI</p>';
        return;
    }
    
    container.innerHTML = history.map(kpi => `
        <div class="kpi-item">
            <div class="kpi-value">${kpi.kpiScore.toFixed(1)}</div>
            <div class="kpi-label">Tháng ${kpi.month}/${kpi.year}</div>
            <div style="font-size: 0.8rem; margin-top: 0.5rem;">
                Hoàn thành: ${(kpi.completionRate * 100).toFixed(1)}% | 
                Đúng hạn: ${(kpi.onTimeRate * 100).toFixed(1)}%
            </div>
        </div>
    `).join('');
}

// Modal functions
let currentTaskId = null;
let currentHistoryTaskId = null;

function openTaskModal(taskId, taskTitle, currentStatus) {
    currentTaskId = taskId;
    
    document.getElementById('modalTaskTitle').value = taskTitle;
    document.getElementById('modalTaskStatus').value = currentStatus;
    
    document.getElementById('taskModal').style.display = 'flex';
}

function closeTaskModal() {
    document.getElementById('taskModal').style.display = 'none';
    currentTaskId = null;
}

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

async function handleUpdateTaskStatus(e) {
    e.preventDefault();
    
    if (!currentTaskId) {
        showError('Không có công việc được chọn');
        return;
    }
    
    const formData = new FormData(e.target);
    const newStatus = formData.get('status');
    
    try {
        showLoading();
        const response = await fetch(`${API_BASE_URL}/tasks/${currentTaskId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ status: newStatus })
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            showSuccess('Cập nhật trạng thái thành công!');
            closeTaskModal();
            loadMyTasks(); // Refresh task list
        } else {
            showError('Cập nhật thất bại: ' + (data.message || 'Lỗi không xác định'));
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