// Utility functions for the entire application

/**
 * Format percentage value correctly
 * @param {number} value - The percentage value
 * @returns {string} Formatted percentage string
 */
function formatPercentage(value) {
    // If value is already a percentage (0-1), convert to percentage
    if (value >= 0 && value <= 1) {
        return (value * 100).toFixed(1) + '%';
    }
    // If value is already a percentage (0-100), just add %
    else if (value >= 0 && value <= 100) {
        return value.toFixed(1) + '%';
    }
    // If value is already a percentage but > 100, cap it at 100%
    else if (value > 100) {
        return '100.0%';
    }
    // Default case
    return value.toFixed(1) + '%';
}

/**
 * Get status display name in Vietnamese
 * @param {string} status - The status value
 * @returns {string} Vietnamese display name
 */
function getStatusDisplayName(status) {
    const statusNames = {
        'TODO': 'Chờ thực hiện',
        'IN_PROGRESS': 'Đang thực hiện',
        'DONE': 'Hoàn thành'
    };
    return statusNames[status] || status;
}

/**
 * Get priority display name in Vietnamese
 * @param {string} priority - The priority value
 * @returns {string} Vietnamese display name
 */
function getPriorityDisplayName(priority) {
    const priorityNames = {
        'LOW': 'Thấp',
        'MEDIUM': 'Trung bình',
        'HIGH': 'Cao'
    };
    return priorityNames[priority] || priority;
}

/**
 * Get role display name in Vietnamese
 * @param {string} role - The role value
 * @returns {string} Vietnamese display name
 */
function getRoleDisplayName(role) {
    const roleNames = {
        'ADMIN': 'Quản trị viên',
        'MANAGER': 'Quản lý',
        'STAFF': 'Nhân viên'
    };
    return roleNames[role] || role;
}

/**
 * Get field display name in Vietnamese
 * @param {string} fieldName - The field name
 * @returns {string} Vietnamese display name
 */
function getFieldDisplayName(fieldName) {
    const fieldNames = {
        'status': 'Trạng thái',
        'priority': 'Độ ưu tiên',
        'title': 'Tiêu đề',
        'description': 'Mô tả',
        'deadline': 'Hạn chót',
        'assignee': 'Người được giao'
    };
    return fieldNames[fieldName] || fieldName;
}

/**
 * Format date to Vietnamese locale
 * @param {string} dateString - The date string
 * @returns {string} Formatted date
 */
function formatDate(dateString) {
    if (!dateString) return 'Không có deadline';
    return new Date(dateString).toLocaleDateString('vi-VN');
}

/**
 * Get current month in MM-YYYY format
 * @returns {string} Current month string
 */
function getCurrentMonth() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    return `${month}-${year}`;
}

/**
 * Convert month format from YYYY-MM to MM-YYYY for API requests
 * @param {string} monthInput - Month input from HTML (YYYY-MM format)
 * @returns {string} Month in MM-YYYY format
 */
function formatMonthForAPI(monthInput) {
    if (!monthInput) {
        return getCurrentMonth();
    }
    
    // If already in MM-YYYY format, return as is
    if (monthInput.match(/^\d{2}-\d{4}$/)) {
        return monthInput;
    }
    
    // Convert from YYYY-MM to MM-YYYY
    if (monthInput.match(/^\d{4}-\d{2}$/)) {
        const [year, month] = monthInput.split('-');
        return `${month}-${year}`;
    }
    
    // Fallback to current month
    return getCurrentMonth();
}

/**
 * Simple month format helper (fallback)
 * @param {string} monthInput - Month input from HTML
 * @returns {string} Month in MM-YYYY format
 */
function simpleFormatMonth(monthInput) {
    if (!monthInput) {
        return getCurrentMonth();
    }
    
    // Convert from YYYY-MM to MM-YYYY
    if (monthInput.includes('-')) {
        const parts = monthInput.split('-');
        if (parts.length === 2) {
            const [year, month] = parts;
            return `${month}-${year}`;
        }
    }
    
    return getCurrentMonth();
}

/**
 * Universal month formatter for API requests
 * This function ensures all month parameters are in MM-YYYY format
 * @param {string} monthInput - Month input from HTML
 * @returns {string} Month in MM-YYYY format
 */
function formatMonthParameter(monthInput) {
    if (!monthInput) {
        return getCurrentMonth();
    }
    
    // If already in MM-YYYY format, return as is
    if (monthInput.match(/^\d{2}-\d{4}$/)) {
        return monthInput;
    }
    
    // Convert from YYYY-MM to MM-YYYY
    if (monthInput.match(/^\d{4}-\d{2}$/)) {
        const [year, month] = monthInput.split('-');
        return `${month}-${year}`;
    }
    
    // Fallback to current month
    return getCurrentMonth();
}

/**
 * Show loading overlay
 */
function showLoading() {
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (loadingOverlay) {
        loadingOverlay.style.display = 'flex';
    }
}

/**
 * Hide loading overlay
 */
function hideLoading() {
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (loadingOverlay) {
        loadingOverlay.style.display = 'none';
    }
}

/**
 * Show success message
 * @param {string} message - The message to show
 */
function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.textContent = message;
    document.body.appendChild(successDiv);
    
    setTimeout(() => {
        successDiv.remove();
    }, 3000);
}

/**
 * Show error message
 * @param {string} message - The message to show
 */
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}

// Export functions for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        formatPercentage,
        getStatusDisplayName,
        getPriorityDisplayName,
        getRoleDisplayName,
        formatDate,
        getCurrentMonth,
        formatMonthForAPI,
        simpleFormatMonth,
        formatMonthParameter,
        showLoading,
        hideLoading,
        showSuccess,
        showError
    };
}

// Make functions globally available for browser environment
if (typeof window !== 'undefined') {
    window.formatPercentage = formatPercentage;
    window.getStatusDisplayName = getStatusDisplayName;
    window.getPriorityDisplayName = getPriorityDisplayName;
    window.getRoleDisplayName = getRoleDisplayName;
    window.getFieldDisplayName = getFieldDisplayName;
    window.formatDate = formatDate;
    window.getCurrentMonth = getCurrentMonth;
    window.formatMonthForAPI = formatMonthForAPI;
    window.simpleFormatMonth = simpleFormatMonth;
    window.formatMonthParameter = formatMonthParameter;
    window.showLoading = showLoading;
    window.hideLoading = hideLoading;
    window.showSuccess = showSuccess;
    window.showError = showError;
    
    // Debug: Log to confirm functions are loaded
    console.log('Utils.js loaded successfully');
    console.log('formatMonthForAPI available:', typeof window.formatMonthForAPI);
    console.log('simpleFormatMonth available:', typeof window.simpleFormatMonth);
    console.log('formatMonthParameter available:', typeof window.formatMonthParameter);
    
    // Test format conversion
    console.log('Test format conversion:');
    console.log('2025-07 -> formatMonthForAPI:', formatMonthForAPI('2025-07'));
    console.log('2025-07 -> simpleFormatMonth:', simpleFormatMonth('2025-07'));
    console.log('2025-07 -> formatMonthParameter:', formatMonthParameter('2025-07'));
} 