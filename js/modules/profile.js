// ==========================================================================
// Railway Reservation System - Profile, Master Passenger List & Wallet Manager
// ==========================================================================

const ProfileModule = {
    init() {
        this.bindEvents();
    },

    bindEvents() {
        const profileForm = document.getElementById('userProfileEditForm');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => this.handleProfileSave(e));
        }

        const walletRechargeForm = document.getElementById('walletRechargeForm');
        if (walletRechargeForm) {
            walletRechargeForm.addEventListener('submit', (e) => this.handleWalletRecharge(e));
        }
    },

    renderProfilePage() {
        const currentUser = AuthService.currentUser;
        if (!currentUser) return;

        const fnInput = document.getElementById('profileFirstNameInput');
        const lnInput = document.getElementById('profileLastNameInput');
        const emailInput = document.getElementById('profileEmailInput');
        const phoneInput = document.getElementById('profilePhoneInput');

        if (fnInput) fnInput.value = currentUser.firstName || '';
        if (lnInput) lnInput.value = currentUser.lastName || '';
        if (emailInput) emailInput.value = currentUser.email || '';
        if (phoneInput) phoneInput.value = currentUser.phone || '';

        // Update Statistics
        const userBookings = StorageService.getUserBookings(currentUser.id) || [];
        const totalBookingsCount = userBookings.length;
        const activeTripsCount = userBookings.filter(b => b.status !== 'cancelled' && new Date(b.date + 'T23:59:59') >= new Date()).length;
        const cancelledCount = userBookings.filter(b => b.status === 'cancelled').length;
        const totalSpent = userBookings.reduce((sum, b) => b.status !== 'cancelled' ? sum + (b.totalPrice || 0) : sum, 0);

        const statTotal = document.getElementById('statTotalBookings');
        const statActive = document.getElementById('statActiveTrips');
        const statCancelled = document.getElementById('statCancelledTrips');
        const statSpent = document.getElementById('statTotalSpent');

        if (statTotal) statTotal.textContent = totalBookingsCount;
        if (statActive) statActive.textContent = activeTripsCount;
        if (statCancelled) statCancelled.textContent = cancelledCount;
        if (statSpent) statSpent.textContent = `₹${totalSpent.toLocaleString()}`;

        this.renderMasterPassengers();
    },

    renderMasterPassengers() {
        const container = document.getElementById('masterPassengersListContainer');
        const currentUser = AuthService.currentUser;
        if (!container || !currentUser) return;

        const passengers = StorageService.getSavedPassengers(currentUser.id);

        if (passengers.length === 0) {
            container.innerHTML = `
                <div class="text-center py-8 text-slate-500 text-xs">
                    No saved co-passengers in your list yet. Add frequent family & friends for 1-click booking!
                </div>
            `;
            return;
        }

        container.innerHTML = passengers.map(p => `
            <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between gap-4">
                <div>
                    <div class="font-bold text-slate-900 text-sm flex items-center gap-2">
                        <span>👤 ${p.name}</span>
                        <span class="text-xs bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full font-medium">${p.age} Yrs &bull; ${p.gender}</span>
                    </div>
                    <div class="text-xs text-slate-500 mt-1">📱 ${p.mobile || 'No Mobile'} &bull; ✉️ ${p.email || 'No Email'}</div>
                </div>
                <button type="button" onclick="ProfileModule.deletePassenger('${p.id}')" class="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-xl transition" title="Remove Passenger">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
            </div>
        `).join('');
    },

    openAddPassengerModal() {
        const modal = document.createElement('div');
        modal.id = 'addMasterPassengerModal';
        modal.className = 'fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4';

        modal.innerHTML = `
            <div class="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 border border-slate-100 animate-in fade-in zoom-in duration-200">
                <div class="flex items-center justify-between mb-4">
                    <h3 class="text-lg font-bold text-slate-900">Add Co-Passenger to Master List</h3>
                    <button onclick="document.getElementById('addMasterPassengerModal').remove()" class="text-slate-400 hover:text-slate-700">✕</button>
                </div>
                <form id="masterPassengerAddForm" class="space-y-4">
                    <div>
                        <label class="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                        <input type="text" id="mpName" required placeholder="Passenger Full Name"
                               class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-orange-500 focus:bg-white">
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-xs font-bold text-slate-700 mb-1">Age *</label>
                            <input type="number" id="mpAge" min="1" max="120" required placeholder="Age"
                                   class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-orange-500 focus:bg-white">
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-slate-700 mb-1">Gender *</label>
                            <select id="mpGender" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-orange-500 focus:bg-white">
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="transgender">Other</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-700 mb-1">10-Digit Mobile Number</label>
                        <input type="tel" id="mpMobile" maxlength="10" placeholder="10-digit mobile"
                               class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-orange-500 focus:bg-white">
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                        <input type="email" id="mpEmail" placeholder="email@domain.com"
                               class="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-orange-500 focus:bg-white">
                    </div>
                    <div class="pt-4 flex gap-3">
                        <button type="button" onclick="document.getElementById('addMasterPassengerModal').remove()" class="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition">
                            Cancel
                        </button>
                        <button type="submit" class="flex-1 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow transition">
                            Save Passenger
                        </button>
                    </div>
                </form>
            </div>
        `;

        document.body.appendChild(modal);

        document.getElementById('masterPassengerAddForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('mpName').value.trim();
            const age = document.getElementById('mpAge').value.trim();
            const gender = document.getElementById('mpGender').value;
            const mobile = document.getElementById('mpMobile').value.trim();
            const email = document.getElementById('mpEmail').value.trim();

            if (!name || !age) {
                Toast.error('Please enter passenger name and age.');
                return;
            }

            if (mobile && mobile.replace(/\D/g, '').length !== 10) {
                Toast.error('Phone number must be exactly 10 digits.');
                return;
            }

            StorageService.savePassenger({
                id: 'p_' + Date.now(),
                userId: AuthService.currentUser.id,
                name,
                age,
                gender,
                mobile: mobile.replace(/\D/g, ''),
                email
            });

            document.getElementById('addMasterPassengerModal').remove();
            this.renderMasterPassengers();
            Toast.success(`Added ${name} to Master Passenger List!`);
        });
    },

    deletePassenger(passengerId) {
        StorageService.deletePassenger(passengerId);
        this.renderMasterPassengers();
        Toast.info('Passenger removed from Master List.');
    },

    handleProfileSave(e) {
        e.preventDefault();
        const currentUser = AuthService.currentUser;
        if (!currentUser) return;

        const firstName = document.getElementById('profileFirstNameInput').value.trim();
        const lastName = document.getElementById('profileLastNameInput').value.trim();
        const phone = document.getElementById('profilePhoneInput').value.trim();

        if (!firstName || !lastName) {
            Toast.error('First name and Last name are required.');
            return;
        }

        const phoneDigits = phone.replace(/\D/g, '');
        if (phoneDigits.length !== 10) {
            Toast.error('Mobile number must be exactly 10 digits.');
            return;
        }

        const updated = StorageService.updateUserProfile(currentUser.id, {
            firstName,
            lastName,
            phone: phoneDigits
        });

        if (updated) {
            AuthService.currentUser = updated;
            AuthService.updateUserHeader();
            Toast.success('Profile updated successfully!');
        }
    },

    handleWalletRecharge(e) {
        e.preventDefault();
        const currentUser = AuthService.currentUser;
        if (!currentUser) return;

        const amountInput = document.getElementById('walletRechargeAmountInput');
        const amount = parseInt(amountInput ? amountInput.value : 0) || 0;

        if (amount < 100) {
            Toast.error('Minimum recharge amount is ₹100.');
            return;
        }

        const currentBalance = StorageService.getWalletBalance(currentUser.id);
        const newBalance = currentBalance + amount;
        StorageService.updateWalletBalance(currentUser.id, newBalance);

        AuthService.updateUserHeader();
        if (amountInput) amountInput.value = '';

        Toast.success(`💳 Added ₹${amount.toLocaleString()} to Railway Wallet! New Balance: ₹${newBalance.toLocaleString()}`);
    }
};
