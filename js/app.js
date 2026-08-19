// ==========================================================================
// Railway Reservation System - Main Application Orchestrator
// ==========================================================================

const App = {
    activeTab: 'book',

    init() {
        StorageService.init();
        Toast.init();
        AuthService.init();
        SearchModule.init();
        TicketsModule.init();
        PnrModule.init();
        LiveStatusModule.init();
        ProfileModule.init();

        this.bindGlobalEvents();

        if (AuthService.currentUser) {
            this.showTab('book');
        }
    },

    bindGlobalEvents() {
        document.querySelectorAll('[data-nav-tab]').forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.getAttribute('data-nav-tab');
                this.showTab(tab);
            });
        });

        const userMenuBtn = document.getElementById('userMenuDropdownBtn');
        const userMenu = document.getElementById('userMenuDropdown');
        if (userMenuBtn && userMenu) {
            userMenuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                userMenu.classList.toggle('hidden');
            });
            document.addEventListener('click', () => userMenu.classList.add('hidden'));
        }

        const mobileMenuBtn = document.getElementById('mobileMenuToggleBtn');
        const mobileDrawer = document.getElementById('mobileNavDrawer');
        if (mobileMenuBtn && mobileDrawer) {
            mobileMenuBtn.addEventListener('click', () => {
                mobileDrawer.classList.toggle('hidden');
            });
        }
    },

    showTab(tabName) {
        this.activeTab = tabName;

        document.querySelectorAll('.app-tab-view').forEach(view => {
            view.classList.add('hidden');
        });

        const targetView = document.getElementById(`tabView_${tabName}`);
        if (targetView) {
            targetView.classList.remove('hidden');
        }

        document.querySelectorAll('[data-nav-tab]').forEach(btn => {
            const tab = btn.getAttribute('data-nav-tab');
            if (tab === tabName) {
                btn.classList.add('bg-orange-600', 'text-white', 'shadow-sm');
                btn.classList.remove('text-slate-700', 'hover:bg-slate-100');
            } else {
                btn.classList.remove('bg-orange-600', 'text-white', 'shadow-sm');
                btn.classList.add('text-slate-700', 'hover:bg-slate-100');
            }
        });

        const mobileDrawer = document.getElementById('mobileNavDrawer');
        if (mobileDrawer) mobileDrawer.classList.add('hidden');

        if (tabName === 'tickets') {
            TicketsModule.renderMyTickets();
        } else if (tabName === 'profile') {
            ProfileModule.renderProfilePage();
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    onUserLoggedIn() {
        this.showTab('book');
        TicketsModule.renderMyTickets();
        ProfileModule.renderProfilePage();
    }
};

document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
