/**
 * Main Application Script for FinTrust Bank
 * Handles global state, theme toggling, toasts, mock data initialization, and Login logic.
 */

// --- Global Utilities & State ---

// Initialize dark mode based on localStorage or system preference
function initTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const savedTheme = localStorage.getItem('theme');
    
    const isDark = savedTheme === 'dark' || (!savedTheme && prefersDark);
    
    if (isDark) {
        document.documentElement.setAttribute('data-theme', 'dark');
        if(themeToggle) themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    } else {
        document.documentElement.setAttribute('data-theme', 'light');
        if(themeToggle) themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    }

    if(themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            if (currentTheme === 'dark') {
                document.documentElement.setAttribute('data-theme', 'light');
                localStorage.setItem('theme', 'light');
                themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
            } else {
                document.documentElement.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
                themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
            }
            
            // Dispatch event for charts to redraw if needed
            window.dispatchEvent(new Event('themeChanged'));
        });
    }
}

// Toast Notification System
const Toast = {
    show: function(message, type = 'success', duration = 3000) {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        let icon = 'check-circle';
        if(type === 'error') icon = 'exclamation-circle';
        if(type === 'warning') icon = 'exclamation-triangle';

        toast.innerHTML = `
            <i class="fas fa-${icon}"></i>
            <span class="toast-message">${message}</span>
        `;
        
        container.appendChild(toast);
        
        // Trigger reflow to animate
        setTimeout(() => toast.classList.add('show'), 10);

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300); // Wait for transition out
        }, duration);
    }
};

// Mock Data Initialization
function generateRandomData(customerId) {
    const firstNames = ["Alex", "Sam", "Jordan", "Casey", "Taylor", "Morgan", "Riley", "Jamie", "Chris", "Pat"];
    const lastNames = ["Johnson", "Smith", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Martinez", "Lopez"];
    
    const randomName = `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
    
    const mockData = {
        user: {
            name: randomName,
            customerId: customerId || "123456",
            lastLogin: new Date().toISOString(),
            phone: "+91 " + Math.floor(9000000000 + Math.random() * 999999999),
            email: `${randomName.replace(' ', '.').toLowerCase()}@example.com`
        },
        accounts: [
            { id: "SAV-" + Math.floor(100000 + Math.random() * 899999), type: "Savings", balance: Math.floor(Math.random() * 400000) + 10000, currency: "₹" },
            { id: "CUR-" + Math.floor(100000 + Math.random() * 899999), type: "Current", balance: Math.floor(Math.random() * 200000) + 5000, currency: "₹" }
        ],
        transactions: [
            { id: "TXN1001", date: new Date(Date.now() - 86400000).toISOString(), type: "credit", amount: Math.floor(Math.random() * 50000) + 5000, description: "Salary Credit", status: "Completed" },
            { id: "TXN1002", date: new Date(Date.now() - 172800000).toISOString(), type: "debit", amount: Math.floor(Math.random() * 5000) + 100, description: "Amazon.in", status: "Completed" },
            { id: "TXN1003", date: new Date(Date.now() - 259200000).toISOString(), type: "debit", amount: Math.floor(Math.random() * 8000) + 500, description: "Electricity Bill", status: "Completed" },
            { id: "TXN1004", date: new Date(Date.now() - 345600000).toISOString(), type: "credit", amount: Math.floor(Math.random() * 20000) + 1000, description: "Fund Transfer In", status: "Completed" }
        ],
        cards: [
            { id: "CARD1", type: "Credit", number: "**** **** **** " + Math.floor(1000 + Math.random() * 8999), expiry: "12/26", network: "Visa", limit: 200000, available: 145000, frozen: false },
            { id: "CARD2", type: "Debit", number: "**** **** **** " + Math.floor(1000 + Math.random() * 8999), expiry: "08/28", network: "Mastercard", limit: 50000, available: 50000, frozen: false }
        ]
    };
    localStorage.setItem('bankingData', JSON.stringify(mockData));
    localStorage.setItem('bankingDataInitialized', 'true');
}

function initMockData() {
    if (!localStorage.getItem('bankingDataInitialized')) {
        generateRandomData("123456");
    }
}

// --- Login & Registration Page Logic ---
function initLoginPage() {
    const loginForm = document.getElementById('loginForm');
    
    if (!loginForm) return; // Not on login page

    // Password Toggles
    const togglePassword = (toggleBtnId, inputId) => {
        const toggleBtn = document.getElementById(toggleBtnId);
        const input = document.getElementById(inputId);
        if (toggleBtn && input) {
            toggleBtn.addEventListener('click', () => {
                const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
                input.setAttribute('type', type);
                toggleBtn.innerHTML = type === 'password' ? '<i class="far fa-eye"></i>' : '<i class="far fa-eye-slash"></i>';
            });
        }
    };
    
    togglePassword('passwordToggle', 'password');

    // Login Form Submission
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const customerId = document.getElementById('customerId').value.trim();
            const password = document.getElementById('password').value;
            let isValid = true;

            // Simple reset
            loginForm.querySelectorAll('.error-message').forEach(el => el.textContent = '');
            loginForm.querySelectorAll('.input-group').forEach(el => el.classList.remove('error'));

            if (!customerId) {
                document.getElementById('customerError').textContent = 'Customer ID is required';
                document.getElementById('customerId').closest('.input-group').classList.add('error');
                isValid = false;
            }
            if (!password) {
                document.getElementById('passwordError').textContent = 'Password is required';
                document.getElementById('password').closest('.input-group').classList.add('error');
                isValid = false;
            }

            if (isValid) {
                const btnText = loginForm.querySelector('.btn-text');
                const btnIcon = loginForm.querySelector('.btn-icon');
                const loader = document.getElementById('loginLoader');
                const submitBtn = loginForm.querySelector('button[type="submit"]');

                btnText.classList.add('default-hidden');
                btnIcon.classList.add('default-hidden');
                loader.classList.remove('default-hidden');
                submitBtn.disabled = true;

                // Generate fresh mock data on new login
                generateRandomData(customerId);

                // Mock Login Delay
                setTimeout(() => {
                    Toast.show('Login successful! Redirecting...', 'success');
                    
                    // Remember me
                    if (document.getElementById('rememberMe').checked) {
                        localStorage.setItem('rememberedCustomerId', customerId);
                    } else {
                        localStorage.removeItem('rememberedCustomerId');
                    }

                    sessionStorage.setItem('isAuthenticated', 'true');
                    window.location.href = 'dashboard.html';
                }, 1000);
            }
        });
    }



    // Populate ID if remembered
    if(localStorage.getItem('rememberedCustomerId') && loginForm) {
        document.getElementById('customerId').value = localStorage.getItem('rememberedCustomerId');
        document.getElementById('rememberMe').checked = true;
    }
}

// --- Global Logout Logic ---
function initLogout() {
    const logoutBtns = document.querySelectorAll('#logoutBtn, #dropdownLogoutBtn');
    logoutBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            sessionStorage.removeItem('isAuthenticated');
            window.location.href = 'index.html';
        });
    });
}

// --- Global DOMContentLoaded ---
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initMockData();
    initLoginPage();
    initLogout();
});
