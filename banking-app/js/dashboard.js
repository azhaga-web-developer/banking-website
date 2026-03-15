/**
 * Dashboard & Global App Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    // Sidebar Mobile Toggle
    const mobileMenuOpen = document.getElementById('mobileMenuOpen');
    const mobileMenuClose = document.getElementById('mobileMenuClose');
    const sidebar = document.getElementById('sidebar');

    if (mobileMenuOpen && sidebar) {
        mobileMenuOpen.addEventListener('click', () => {
            sidebar.classList.add('open');
        });
    }

    if (mobileMenuClose && sidebar) {
        mobileMenuClose.addEventListener('click', () => {
            sidebar.classList.remove('open');
        });
    }

    // Dropdown Logic
    const toggleDropdown = (btnId, menuId) => {
        const btn = document.getElementById(btnId);
        const menu = document.getElementById(menuId);
        if (btn && menu) {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                // Close others
                document.querySelectorAll('.dropdown-menu').forEach(m => {
                    if (m !== menu) m.classList.remove('show');
                });
                menu.classList.toggle('show');
            });
        }
    };

    toggleDropdown('notificationBtn', 'notificationMenu');
    toggleDropdown('userProfileBtn', 'profileMenu');

    // Close dropdowns on clicking outside
    document.addEventListener('click', () => {
        document.querySelectorAll('.dropdown-menu').forEach(menu => {
            menu.classList.remove('show');
        });
    });

    // Populate Data and Charts if on Dashboard
    populateHeader();
    
    if (document.getElementById('overviewChart')) {
        populateDashboardData();
        initDashboardChart();
    }

    // Date Display
    const dateDisplay = document.getElementById('currentDate');
    if (dateDisplay) {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateDisplay.innerHTML = `<i class="far fa-calendar-alt"></i> ` + new Date().toLocaleDateString('en-IN', options);
    }

    // Logout logic
    const logoutBtns = [document.getElementById('logoutBtn'), document.getElementById('dropdownLogoutBtn')];
    logoutBtns.forEach(btn => {
        if(btn) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                sessionStorage.removeItem('isAuthenticated');
                window.location.href = 'index.html';
            });
        }
    });
});

// Format Currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2
    }).format(amount);
}

function populateHeader() {
    const data = JSON.parse(localStorage.getItem('bankingData'));
    if (!data) return;

    const currentUser = data.user;
    const welcomeName = document.getElementById('welcomeName');
    const userNameLabel = document.getElementById('userNameLabel');
    const profileAvatar = document.querySelector('.user-profile .avatar');
    
    if(welcomeName && currentUser) welcomeName.textContent = currentUser.name.split(' ')[0];
    if(userNameLabel && currentUser) userNameLabel.textContent = currentUser.name;
    
    if(profileAvatar && currentUser) {
        const initials = currentUser.name.split(' ').map(n=>n[0]).join('').substring(0, 2).toUpperCase();
        profileAvatar.textContent = initials;
    }
}

// Populate Dashboard Logic
function populateDashboardData() {
    const data = JSON.parse(localStorage.getItem('bankingData'));
    if (!data) return;

    // Balances
    const totalBalance = data.accounts.reduce((sum, acc) => sum + acc.balance, 0);
    const balanceEl = document.getElementById('totalBalance');
    if (balanceEl) balanceEl.textContent = formatCurrency(totalBalance);

    // Mock stats
    const monthlyIncome = document.getElementById('monthlyIncome');
    const monthlyExpenses = document.getElementById('monthlyExpenses');
    if (monthlyIncome) monthlyIncome.textContent = formatCurrency(85000 + Math.random()*5000);
    if (monthlyExpenses) monthlyExpenses.textContent = formatCurrency(32000 + Math.random()*2000);

    // Recent Transactions list (preview)
    const txList = document.getElementById('recentTransactionsList');
    if (txList) {
        txList.innerHTML = '';
        // take first 4
        const recentTxs = data.transactions.slice(0, 4);
        
        recentTxs.forEach(tx => {
            const isCredit = tx.type === 'credit';
            const icon = isCredit ? 'fa-arrow-down' : 'fa-arrow-up';
            const sign = isCredit ? '+' : '-';
            
            const item = document.createElement('div');
            item.className = 'transaction-item';
            
            const txDate = new Date(tx.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });

            item.innerHTML = `
                <div class="tx-left">
                    <div class="tx-icon ${tx.type}">
                        <i class="fas ${icon}"></i>
                    </div>
                    <div class="tx-details">
                        <span class="tx-title">${tx.description}</span>
                        <span class="tx-date">${txDate} • ${tx.status}</span>
                    </div>
                </div>
                <div class="tx-right">
                    <span class="tx-amount ${tx.type}">${sign} ${formatCurrency(tx.amount).replace('₹', '')}</span>
                </div>
            `;
            txList.appendChild(item);
        });
    }
}

// Initialize Chart.js
let overviewChartInstance = null;
function initDashboardChart() {
    const ctx = document.getElementById('overviewChart').getContext('2d');
    
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#94a3b8' : '#64748b';
    const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';

    const chartData = {
        labels: ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
        datasets: [
            {
                label: 'Income',
                data: [65000, 70000, 80000, 85000, 82000, 95000],
                borderColor: '#10b981', // Success green
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                borderWidth: 2,
                tension: 0.4,
                fill: true
            },
            {
                label: 'Expenses',
                data: [35000, 45000, 30000, 50000, 32000, 38000],
                borderColor: '#ef4444', // Danger red
                backgroundColor: 'rgba(239, 68, 68, 0.0)',
                borderWidth: 2,
                tension: 0.4,
                fill: false,
                borderDash: [5, 5]
            }
        ]
    };

    if (overviewChartInstance) {
        overviewChartInstance.destroy();
    }

    overviewChartInstance = new Chart(ctx, {
        type: 'line',
        data: chartData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: { color: textColor, usePointStyle: true, boxWidth: 8 }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: isDark ? '#1e293b' : '#ffffff',
                    titleColor: isDark ? '#f8fafc' : '#1e293b',
                    bodyColor: isDark ? '#f8fafc' : '#1e293b',
                    borderColor: isDark ? '#334155' : '#e2e8f0',
                    borderWidth: 1,
                    padding: 10,
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) label += ': ';
                            if (context.parsed.y !== null) {
                                label += new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(context.parsed.y);
                            }
                            return label;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false, drawBorder: false },
                    ticks: { color: textColor }
                },
                y: {
                    grid: { color: gridColor, drawBorder: false },
                    ticks: {
                        color: textColor,
                        callback: function(value) {
                            return '₹' + value / 1000 + 'k';
                        }
                    }
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            }
        }
    });
}

// Re-draw chart on theme change to update colors
window.addEventListener('themeChanged', () => {
    if (document.getElementById('overviewChart')) {
        initDashboardChart();
    }
});
