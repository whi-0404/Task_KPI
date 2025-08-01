// Global variables
let currentUser = null;
let authToken = localStorage.getItem('authToken');
const API_BASE_URL = 'http://localhost:8080/Task_KPI';

// DOM elements
const authSection = document.getElementById('authSection');
const loginSection = document.getElementById('loginSection');
const registerSection = document.getElementById('registerSection');
const dashboardSelection = document.getElementById('dashboardSelection');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const logoutBtn = document.getElementById('logoutBtn');
const userInfo = document.getElementById('userInfo');
const userName = document.getElementById('userName');
const userRole = document.getElementById('userRole');
const welcomeUserName = document.getElementById('welcomeUserName');

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
});

function initializeApp() {
    if (authToken) {
        // Check if token is still valid
        checkTokenValidity();
    } else {
        showLoginSection();
    }
}

function setupEventListeners() {
    // Auth tabs
    const authTabs = document.querySelectorAll('.auth-tab');
    authTabs.forEach(tab => {
        tab.addEventListener('click', () => switchAuthTab(tab.dataset.tab));
    });

    // Registration tabs
    const registerTabs = document.querySelectorAll('.register-tab');
    registerTabs.forEach(tab => {
        tab.addEventListener('click', () => switchRegisterTab(tab.dataset.role));
    });

    // Login form
    loginForm.addEventListener('submit', handleLogin);
    
    // Registration form
    registerForm.addEventListener('submit', handleRegister);
    
    // Logout button
    logoutBtn.addEventListener('click', handleLogout);
}

// Tab switching functions
function switchAuthTab(tabName) {
    // Update auth tabs
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    // Update auth content
    document.querySelectorAll('.auth-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${tabName}Section`).classList.add('active');
}

function switchRegisterTab(role) {
    // Update registration tabs
    document.querySelectorAll('.register-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelector(`[data-role="${role}"]`).classList.add('active');

    // Update role select
    document.getElementById('registerRole').value = role;
}

// Registration function
async function handleRegister(e) {
    e.preventDefault();
    
    const formData = new FormData(registerForm);
    const registerData = {
        email: formData.get('email'),
        password: formData.get('password'),
        firstName: formData.get('firstName'),
        lastName: formData.get('lastName')
    };
    
    const role = formData.get('role');
    
    if (!role) {
        showRegisterError('Vui lòng chọn vai trò');
        return;
    }
    
    try {
        showLoading();
        
        const response = await fetch(`${API_BASE_URL}/users/register/${role}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(registerData)
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            showRegisterSuccess('Đăng ký thành công! Bạn có thể đăng nhập ngay bây giờ.');
            registerForm.reset();
            // Switch to login tab
            switchAuthTab('login');
        } else {
            showRegisterError('Đăng ký thất bại: ' + (data.message || data.error || 'Lỗi không xác định'));
        }
    } catch (error) {
        showRegisterError('Lỗi kết nối: ' + error.message);
    } finally {
        hideLoading();
    }
}

// Authentication functions
async function handleLogin(e) {
    e.preventDefault();
    
    const formData = new FormData(loginForm);
    const loginData = {
        email: formData.get('email'),
        password: formData.get('password')
    };
    
    try {
        showLoading();
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(loginData)
        });
        
        const data = await response.json();
        
        if (response.ok && data.result && data.result.token) {
            authToken = data.result.token;
            localStorage.setItem('authToken', authToken);
            
            // Get user info and auto-navigate based on role
            await getUserInfoAndNavigate();
        } else {
            showLoginError('Đăng nhập thất bại: ' + (data.message || data.error || 'Lỗi không xác định'));
        }
    } catch (error) {
        showLoginError('Lỗi kết nối: ' + error.message);
    } finally {
        hideLoading();
    }
}

async function getUserInfoAndNavigate() {
    try {
        const response = await fetch(`${API_BASE_URL}/users/my-info`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            currentUser = data.result;
            
            // Auto-navigate based on role
            autoNavigateByRole(currentUser.role);
        } else {
            throw new Error(data.message || 'Không thể lấy thông tin người dùng');
        }
    } catch (error) {
        console.error('Error getting user info:', error);
        handleLogout();
    }
}

function autoNavigateByRole(role) {
    // Store user info in sessionStorage for other pages
    sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
    sessionStorage.setItem('authToken', authToken);
    
    // Navigate to appropriate page based on role
    switch(role) {
        case 'STAFF':
            window.location.href = 'staff.html';
            break;
        case 'MANAGER':
            window.location.href = 'manager.html';
            break;
        case 'ADMIN':
            window.location.href = 'admin.html';
            break;
        default:
            // If role is not recognized, show selection page
            showDashboardSelection();
    }
}

async function getUserInfo() {
    try {
        const response = await fetch(`${API_BASE_URL}/users/my-info`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.result) {
            currentUser = data.result;
            showDashboardSelection();
        } else {
            throw new Error(data.message || 'Không thể lấy thông tin người dùng');
        }
    } catch (error) {
        console.error('Error getting user info:', error);
        handleLogout();
    }
}

async function checkTokenValidity() {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/introspect`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ token: authToken })
        });
        
        const data = await response.json();
        
        if (response.ok && data.result && data.result.valid) {
            await getUserInfoAndNavigate();
        } else {
            handleLogout();
        }
    } catch (error) {
        console.error('Token validation error:', error);
        handleLogout();
    }
}

function handleLogout() {
    // Call logout API
    fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${authToken}`
        }
    }).catch(error => console.error('Logout API error:', error));
    
    // Clear local data
    authToken = null;
    currentUser = null;
    localStorage.removeItem('authToken');
    sessionStorage.removeItem('currentUser');
    sessionStorage.removeItem('authToken');
    
    showLoginSection();
}

// Navigation functions
function navigateToRole(role) {
    if (!currentUser) {
        showError('Vui lòng đăng nhập trước');
        return;
    }
    
    // Store user info in sessionStorage for other pages
    sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
    sessionStorage.setItem('authToken', authToken);
    
    // Navigate to appropriate page
    switch(role) {
        case 'staff':
            window.location.href = 'staff.html';
            break;
        case 'manager':
            window.location.href = 'manager.html';
            break;
        case 'admin':
            window.location.href = 'admin.html';
            break;
        default:
            showError('Role không hợp lệ');
    }
}

// UI functions
function showLoginSection() {
    authSection.style.display = 'flex';
    dashboardSelection.style.display = 'none';
    logoutBtn.style.display = 'none';
    userName.textContent = 'Chưa đăng nhập';
    userRole.textContent = '';
}

function showDashboardSelection() {
    authSection.style.display = 'none';
    dashboardSelection.style.display = 'block';
    logoutBtn.style.display = 'inline-flex';
    
    // Update user info
    if (currentUser) {
        userName.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
        userRole.textContent = getRoleDisplayName(currentUser.role);
        welcomeUserName.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
    }
}

function getRoleDisplayName(role) {
    const roleNames = {
        'ADMIN': 'Quản trị viên',
        'MANAGER': 'Quản lý',
        'STAFF': 'Nhân viên'
    };
    return roleNames[role] || role;
}

// Error and success message functions
function showLoginError(message) {
    const errorDiv = document.getElementById('loginError');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 5000);
}

function showRegisterError(message) {
    const errorDiv = document.getElementById('registerError');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 5000);
}

function showRegisterSuccess(message) {
    const successDiv = document.getElementById('registerSuccess');
    successDiv.textContent = message;
    successDiv.style.display = 'block';
    
    setTimeout(() => {
        successDiv.style.display = 'none';
    }, 5000);
}

// Utility functions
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