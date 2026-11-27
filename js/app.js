// ============================
// App State & Configuration
// ============================
const DEFAULT_CATEGORIES = ['Food', 'Transport', 'Fun'];

const APP_STATE = {
    transactions: [],
    categories: ['Food', 'Transport', 'Fun'],
    chart: null,
    currentSort: 'default'
};

const STORAGE_KEYS = {
    TRANSACTIONS: 'expenseTransactions',
    CATEGORIES: 'expenseCategories',
    THEME: 'expenseTheme'
};

// ============================
// Utility Functions
// ============================

/**
 * Format number to Indonesian Rupiah currency
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

/**
 * Generate unique ID for transactions
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Validate transaction input
 */
function validateTransaction(name, amount, category) {
    const errors = [];
    
    if (!name || name.trim() === '') {
        errors.push('Nama item tidak boleh kosong');
    }
    
    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
        errors.push('Jumlah harus berupa angka valid dan lebih dari 0');
    }
    
    if (!category || category.trim() === '') {
        errors.push('Kategori harus dipilih');
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
}

/**
 * Show notification/alert message
 */
function showNotification(message, type = 'info') {
    // Simple alert for now - can be enhanced with custom toast notifications
    if (type === 'error') {
        alert('Error: ' + message);
    } else {
        // For success messages, we'll just update silently
        console.log(message);
    }
}

// ============================
// LocalStorage Management
// ============================

/**
 * Load transactions from localStorage
 */
function loadTransactions() {
    const stored = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    return stored ? JSON.parse(stored) : [];
}

/**
 * Save transactions to localStorage
 */
function saveTransactions(transactions) {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
}

/**
 * Load categories from localStorage
 */
function loadCategories() {
    const stored = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    return stored ? JSON.parse(stored) : ['Food', 'Transport', 'Fun'];
}

/**
 * Save categories to localStorage
 */
function saveCategories(categories) {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
}

/**
 * Load theme preference from localStorage
 */
function loadTheme() {
    return localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
}

/**
 * Save theme preference to localStorage
 */
function saveTheme(theme) {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
}

// ============================
// Theme Management
// ============================

/**
 * Initialize theme on page load
 */
function initTheme() {
    const savedTheme = loadTheme();
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

/**
 * Toggle between light and dark theme
 */
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    saveTheme(newTheme);
    updateThemeIcon(newTheme);
    
    // Update chart colors if chart exists
    if (APP_STATE.chart) {
        updateChart();
    }
}

/**
 * Update theme toggle icon
 */
function updateThemeIcon(theme) {
    const icon = document.querySelector('.theme-icon');
    icon.textContent = theme === 'dark' ? '☀️' : '🌙';
}

// ============================
// Transaction Management
// ============================

/**
 * Add new transaction
 */
function addTransaction(name, amount, category) {
    const validation = validateTransaction(name, amount, category);
    
    if (!validation.isValid) {
        showNotification(validation.errors.join('\n'), 'error');
        return false;
    }
    
    const transaction = {
        id: generateId(),
        name: name.trim(),
        amount: parseFloat(amount),
        category: category,
        date: new Date().toISOString()
    };
    
    APP_STATE.transactions.push(transaction);
    saveTransactions(APP_STATE.transactions);
    
    return true;
}

/**
 * Delete transaction by ID
 */
function deleteTransaction(id) {
    APP_STATE.transactions = APP_STATE.transactions.filter(t => t.id !== id);
    saveTransactions(APP_STATE.transactions);
    renderTransactions();
    updateTotalBalance();
    updateChart();
}

/**
 * Calculate total balance
 */
function calculateTotal() {
    return APP_STATE.transactions.reduce((sum, t) => sum + t.amount, 0);
}

/**
 * Update total balance display
 */
function updateTotalBalance() {
    const total = calculateTotal();
    document.getElementById('totalBalance').textContent = formatCurrency(total);
}

/**
 * Sort transactions based on selected criteria
 */
function sortTransactions(sortBy) {
    const sorted = [...APP_STATE.transactions];
    
    switch (sortBy) {
        case 'amount-desc':
            sorted.sort((a, b) => b.amount - a.amount);
            break;
        case 'amount-asc':
            sorted.sort((a, b) => a.amount - b.amount);
            break;
        case 'category':
            sorted.sort((a, b) => a.category.localeCompare(b.category));
            break;
        default:
            // Default: most recent first
            sorted.sort((a, b) => new Date(b.date) - new Date(a.date));
    }
    
    return sorted;
}

// ============================
// Category Management
// ============================

/**
 * Add new custom category
 */
function addCategory(categoryName) {
    if (!categoryName || categoryName.trim() === '') {
        showNotification('Nama kategori tidak boleh kosong', 'error');
        return false;
    }
    
    const trimmedName = categoryName.trim();
    
    if (APP_STATE.categories.includes(trimmedName)) {
        showNotification('Kategori sudah ada', 'error');
        return false;
    }
    
    APP_STATE.categories.push(trimmedName);
    saveCategories(APP_STATE.categories);
    updateCategorySelect();
    
    return true;
}

/**
 * Delete custom category and reassign transactions
 */
function deleteCategory(categoryName) {
    // Prevent deletion of default categories
    if (DEFAULT_CATEGORIES.includes(categoryName)) {
        showNotification('Kategori default tidak dapat dihapus', 'error');
        return false;
    }
    
    // Remove category from list
    APP_STATE.categories = APP_STATE.categories.filter(cat => cat !== categoryName);
    saveCategories(APP_STATE.categories);
    
    // Reassign transactions from deleted category to first default category
    APP_STATE.transactions = APP_STATE.transactions.map(transaction => {
        if (transaction.category === categoryName) {
            return { ...transaction, category: DEFAULT_CATEGORIES[0] };
        }
        return transaction;
    });
    saveTransactions(APP_STATE.transactions);
    
    // Update UI
    updateCategorySelect();
    refreshUI();
    
    return true;
}

/**
 * Update category select dropdown
 */
function updateCategorySelect() {
    const select = document.getElementById('category');
    select.innerHTML = '';
    
    APP_STATE.categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        select.appendChild(option);
    });
    
    // Also update category list display
    renderCategoryList();
}

/**
 * Render category list with delete buttons
 */
function renderCategoryList() {
    const container = document.getElementById('categoryList');
    if (!container) return;
    
    container.innerHTML = '';
    
    APP_STATE.categories.forEach(category => {
        const isDefault = DEFAULT_CATEGORIES.includes(category);
        const tag = document.createElement('div');
        tag.className = isDefault ? 'category-tag default' : 'category-tag';
        
        tag.innerHTML = `
            <span class="category-tag-name">${category}</span>
            ${!isDefault ? `<button class="category-tag-delete" data-delete-category="${category}" title="Hapus kategori">×</button>` : ''}
        `;
        
        container.appendChild(tag);
    });
}

// ============================
// Chart Management
// ============================

/**
 * Calculate category totals for chart
 */
function calculateCategoryTotals() {
    const totals = {};
    
    APP_STATE.categories.forEach(category => {
        totals[category] = 0;
    });
    
    APP_STATE.transactions.forEach(transaction => {
        if (totals.hasOwnProperty(transaction.category)) {
            totals[transaction.category] += transaction.amount;
        }
    });
    
    return totals;
}

/**
 * Generate chart colors
 */
function getChartColors() {
    const colors = [
        '#667eea', // Purple
        '#48bb78', // Green
        '#f56565', // Red
        '#ed8936', // Orange
        '#4299e1', // Blue
        '#ed64a6', // Pink
        '#38b2ac', // Teal
        '#9f7aea', // Purple
        '#ecc94b', // Yellow
        '#a0aec0'  // Gray
    ];
    
    return colors.slice(0, APP_STATE.categories.length);
}

/**
 * Initialize or update chart
 */
function updateChart() {
    // Check if Chart.js is available
    if (typeof Chart === 'undefined') {
        console.warn('Chart.js is not available');
        showChartUnavailableMessage();
        return;
    }
    
    const canvas = document.getElementById('expenseChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const totals = calculateCategoryTotals();
    
    // Filter out categories with zero amount
    const labels = [];
    const data = [];
    
    Object.keys(totals).forEach(category => {
        if (totals[category] > 0) {
            labels.push(category);
            data.push(totals[category]);
        }
    });
    
    // If no data, show empty state
    if (data.length === 0) {
        if (APP_STATE.chart) {
            APP_STATE.chart.destroy();
            APP_STATE.chart = null;
        }
        return;
    }
    
    const chartConfig = {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: getChartColors(),
                borderWidth: 2,
                borderColor: getComputedStyle(document.documentElement)
                    .getPropertyValue('--bg-card').trim()
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: {
                            size: 12
                        },
                        color: getComputedStyle(document.documentElement)
                            .getPropertyValue('--text-primary').trim()
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = formatCurrency(context.parsed);
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                            return `${label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    };
    
    if (APP_STATE.chart) {
        APP_STATE.chart.destroy();
    }
    
    APP_STATE.chart = new Chart(ctx, chartConfig);
}

/**
 * Show message when Chart.js is unavailable
 */
function showChartUnavailableMessage() {
    const chartContainer = document.querySelector('.chart-container');
    if (!chartContainer) return;
    
    const totals = calculateCategoryTotals();
    const hasData = Object.values(totals).some(value => value > 0);
    
    if (hasData) {
        chartContainer.innerHTML = '<p class="empty-state">Grafik tidak dapat dimuat (Chart.js tidak tersedia).</p>';
    } else {
        chartContainer.innerHTML = '<canvas id="expenseChart"></canvas>';
    }
}

// ============================
// UI Rendering
// ============================

/**
 * Render transaction list
 */
function renderTransactions() {
    const container = document.getElementById('transactionList');
    const sortedTransactions = sortTransactions(APP_STATE.currentSort);
    
    if (sortedTransactions.length === 0) {
        container.innerHTML = '<p class="empty-state">Belum ada transaksi. Tambahkan transaksi pertama Anda!</p>';
        return;
    }
    
    container.innerHTML = '';
    
    sortedTransactions.forEach(transaction => {
        const item = document.createElement('div');
        item.className = 'transaction-item';
        
        item.innerHTML = `
            <div class="transaction-info">
                <div class="transaction-name">${transaction.name}</div>
                <div class="transaction-details">
                    <span class="transaction-amount">${formatCurrency(transaction.amount)}</span>
                    <span class="transaction-category">${transaction.category}</span>
                </div>
            </div>
            <button class="btn btn-delete" onclick="handleDeleteTransaction('${transaction.id}')">
                Hapus
            </button>
        `;
        
        container.appendChild(item);
    });
}

/**
 * Handle delete transaction button click
 */
function handleDeleteTransaction(id) {
    if (confirm('Yakin ingin menghapus transaksi ini?')) {
        deleteTransaction(id);
    }
}

/**
 * Handle delete category button click
 */
function handleDeleteCategory(categoryName) {
    // Delete without confirmation as requested
    deleteCategory(categoryName);
}

/**
 * Refresh all UI components
 */
function refreshUI() {
    updateTotalBalance();
    renderTransactions();
    updateChart();
}

// ============================
// Event Handlers
// ============================

/**
 * Handle form submission
 */
function handleFormSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('itemName').value;
    const amount = document.getElementById('amount').value;
    const category = document.getElementById('category').value;
    
    if (addTransaction(name, amount, category)) {
        // Reset form
        document.getElementById('transactionForm').reset();
        
        // Refresh UI
        refreshUI();
    }
}

/**
 * Handle sort change
 */
function handleSortChange(e) {
    APP_STATE.currentSort = e.target.value;
    renderTransactions();
}

/**
 * Handle add category button click
 */
function handleAddCategoryClick() {
    const modal = document.getElementById('categoryModal');
    modal.classList.add('active');
    document.getElementById('newCategoryInput').focus();
}

/**
 * Handle save category button click
 */
function handleSaveCategoryClick() {
    const input = document.getElementById('newCategoryInput');
    const categoryName = input.value;
    
    if (addCategory(categoryName)) {
        input.value = '';
        closeModal();
    }
}

/**
 * Handle cancel category button click
 */
function handleCancelCategoryClick() {
    document.getElementById('newCategoryInput').value = '';
    closeModal();
}

/**
 * Close category modal
 */
function closeModal() {
    const modal = document.getElementById('categoryModal');
    modal.classList.remove('active');
}

/**
 * Handle modal background click (close modal)
 */
function handleModalClick(e) {
    const modal = document.getElementById('categoryModal');
    if (e.target === modal) {
        closeModal();
    }
}

// ============================
// Initialization
// ============================

/**
 * Initialize the application
 */
function initApp() {
    // Load data from localStorage
    APP_STATE.transactions = loadTransactions();
    APP_STATE.categories = loadCategories();
    
    // Initialize theme
    initTheme();
    
    // Update category select
    updateCategorySelect();
    
    // Render initial UI
    refreshUI();
    
    // Setup event listeners
    document.getElementById('transactionForm').addEventListener('submit', handleFormSubmit);
    document.getElementById('sortBy').addEventListener('change', handleSortChange);
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    document.getElementById('addCategoryBtn').addEventListener('click', handleAddCategoryClick);
    document.getElementById('saveCategoryBtn').addEventListener('click', handleSaveCategoryClick);
    document.getElementById('cancelCategoryBtn').addEventListener('click', handleCancelCategoryClick);
    document.getElementById('categoryModal').addEventListener('click', handleModalClick);
    
    // Allow Enter key to save category in modal
    document.getElementById('newCategoryInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSaveCategoryClick();
        }
    });
    
    // Setup delete category event delegation
    document.addEventListener('click', (e) => {
        if (e.target.matches('[data-delete-category]')) {
            const categoryName = e.target.getAttribute('data-delete-category');
            handleDeleteCategory(categoryName);
        }
    });
    
    console.log('✅ Expense & Budget Visualizer initialized successfully!');
}

// Start the app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

// Make functions available globally for onclick
window.handleDeleteTransaction = handleDeleteTransaction;
window.handleDeleteCategory = handleDeleteCategory;
