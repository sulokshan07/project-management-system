// Utility functions for the frontend

window.utils = {
    // Show alerts
    showAlert: (message, type = 'success') => {
        let container = document.getElementById('alert-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'alert-container';
            document.body.appendChild(container);
        }

        const alert = document.createElement('div');
        alert.className = `alert ${type}`;
        alert.textContent = message;

        container.appendChild(alert);

        setTimeout(() => {
            alert.style.animation = 'slideIn 0.3s reverse forwards';
            setTimeout(() => alert.remove(), 300);
        }, 3000);
    },

    // Format Dates
    formatDate: (dateString) => {
        if (!dateString) return 'N/A';
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    },

    // Show/Hide Modals
    openModal: (modalId) => {
        document.getElementById(modalId).classList.add('active');
    },
    
    closeModal: (modalId) => {
        document.getElementById(modalId).classList.remove('active');
    },

    // Theme toggling
    initTheme: () => {
        const theme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', theme);
        
        const toggleBtn = document.getElementById('theme-toggle');
        if(toggleBtn) {
            toggleBtn.innerHTML = theme === 'dark' ? '☀️' : '🌙';
            toggleBtn.addEventListener('click', () => {
                const currentTheme = document.documentElement.getAttribute('data-theme');
                const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
                document.documentElement.setAttribute('data-theme', newTheme);
                localStorage.setItem('theme', newTheme);
                toggleBtn.innerHTML = newTheme === 'dark' ? '☀️' : '🌙';
            });
        }
    },

    // Load Sidebar
    renderSidebar: (activeItem) => {
        const sidebar = `
            <div class="sidebar glass">
                <div class="brand">
                    <span>🚀</span> ProjecTrack
                </div>
                <ul class="nav-links">
                    <li><a href="/dashboard.html" class="${activeItem === 'dashboard' ? 'active' : ''}">📊 Dashboard</a></li>
                    <li><a href="/projects.html" class="${activeItem === 'projects' ? 'active' : ''}">📁 Projects</a></li>
                </ul>
                <div style="margin-top: auto;">
                    <button class="nav-links" style="width: 100%; text-align: left; background: none; border: none; padding: 0;">
                        <a href="#" id="logout-btn" style="color: var(--danger);">🚪 Logout</a>
                    </button>
                </div>
            </div>
        `;
        document.getElementById('sidebar-container').innerHTML = sidebar;

        document.getElementById('logout-btn').addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/index.html';
        });
    },

    checkAuth: () => {
        const token = localStorage.getItem('token');
        if (!token) {
            window.location.href = '/index.html';
        }
        return JSON.parse(localStorage.getItem('user'));
    }
};

// Initialize theme on load
document.addEventListener('DOMContentLoaded', utils.initTheme);
