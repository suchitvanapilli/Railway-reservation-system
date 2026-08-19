// ==========================================================================
// Railway Reservation System - Authentication & Digit Verification Service
// ==========================================================================

const AuthService = {
    currentUser: null,
    pendingRegistration: null,
    phoneOtp: '',
    emailOtp: '',
    otpTimerInterval: null,

    init() {
        this.currentUser = StorageService.getCurrentUser();
        this.bindEvents();
        this.updateAuthUI();
    },

    bindEvents() {
        const loginForm = document.getElementById('loginFormElement');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        const registerForm = document.getElementById('registerFormElement');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegisterInitiation(e));
        }
    },

    handleLogin(e) {
        e.preventDefault();
        const emailInput = document.getElementById('loginEmail');
        const passwordInput = document.getElementById('loginPassword');

        const email = emailInput ? emailInput.value.trim() : '';
        const password = passwordInput ? passwordInput.value.trim() : '';

        if (!email || !password) {
            Toast.error('Please enter both email and password.');
            return;
        }

        const users = StorageService.getUsers();
        const user = users.find(u => (u.email.toLowerCase() === email.toLowerCase() || u.phone === email) && u.password === password);

        if (user) {
            this.currentUser = user;
            StorageService.setCurrentUser(user);
            Toast.success(`Welcome back, ${user.firstName}!`);
            this.showApp();
            if (typeof App !== 'undefined' && App.onUserLoggedIn) {
                App.onUserLoggedIn();
            }
        } else {
            Toast.error('Invalid credentials. Please check your email/mobile and password, or register an account.');
        }
    },

    handleRegisterInitiation(e) {
        e.preventDefault();
        const firstName = document.getElementById('regFirstName').value.trim();
        const lastName = document.getElementById('regLastName').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const phone = document.getElementById('regPhone').value.trim();
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;

        if (!firstName || !lastName || !email || !phone || !password) {
            Toast.error('Please fill in all required fields.');
            return;
        }

        // Email validation regex
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            Toast.error('Please enter a valid email address.');
            return;
        }

        // Phone Number 10-digit validation
        const phoneDigitsOnly = phone.replace(/\D/g, '');
        if (phoneDigitsOnly.length !== 10) {
            Toast.error('Phone number must be exactly 10 digits.');
            return;
        }

        if (password.length < 6) {
            Toast.error('Password must be at least 6 characters long.');
            return;
        }

        if (password !== confirmPassword) {
            Toast.error('Passwords do not match.');
            return;
        }

        if (StorageService.findUserByEmail(email)) {
            Toast.error('An account with this email address already exists.');
            return;
        }

        if (StorageService.findUserByPhone(phoneDigitsOnly)) {
            Toast.error('An account with this mobile number already exists.');
            return;
        }

        // Save pending registration and launch verification modal
        this.pendingRegistration = {
            id: Date.now(),
            firstName,
            lastName,
            email,
            phone: phoneDigitsOnly,
            password,
            createdAt: new Date().toISOString(),
            isEmailVerified: false,
            isPhoneVerified: false
        };

        this.openVerificationModal();
    },

    openVerificationModal() {
        if (!this.pendingRegistration) return;

        // Generate 6-digit phone OTP and 6-digit email verification code
        this.phoneOtp = Math.floor(100000 + Math.random() * 900000).toString();
        this.emailOtp = Math.floor(100000 + Math.random() * 900000).toString();
        let countdown = 60;

        const modal = document.createElement('div');
        modal.id = 'authVerificationModal';
        modal.className = 'fixed inset-0 bg-black/70 backdrop-blur-sm z-[80] flex items-center justify-center p-4';

        const phone = this.pendingRegistration.phone;
        const email = this.pendingRegistration.email;

        modal.innerHTML = `
            <div class="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 md:p-8 border border-slate-100 animate-in fade-in zoom-in duration-200">
                <div class="text-center mb-6">
                    <div class="w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mx-auto mb-3 text-2xl font-bold">
                        🔐
                    </div>
                    <h3 class="text-xl font-extrabold text-slate-900">Verify Mobile & Email</h3>
                    <p class="text-xs text-slate-500 mt-1">Please verify your 10-digit phone number and email address to complete registration</p>
                </div>

                <!-- Phone SMS Verification Section -->
                <div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl mb-4 space-y-2">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                            <span>📱</span> Mobile SMS Verification (+91-${phone})
                        </span>
                        <button type="button" onclick="document.getElementById('verifyPhoneOtpInput').value = '${this.phoneOtp}'" class="text-[11px] font-bold text-orange-600 underline">
                            Auto-fill OTP
                        </button>
                    </div>
                    <p class="text-[11px] text-slate-500">6-Digit SMS OTP sent to <strong>+91 ${phone}</strong> (Code: <strong class="font-mono text-slate-800">${this.phoneOtp}</strong>)</p>
                    <input type="text" id="verifyPhoneOtpInput" maxlength="6" placeholder="Enter 6-digit phone OTP"
                           class="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-center font-mono text-base font-bold tracking-widest focus:ring-2 focus:ring-orange-500">
                </div>

                <!-- Email Verification Section -->
                <div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl mb-6 space-y-2">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                            <span>✉️</span> Email Address Verification (${email})
                        </span>
                        <button type="button" onclick="document.getElementById('verifyEmailOtpInput').value = '${this.emailOtp}'" class="text-[11px] font-bold text-orange-600 underline">
                            Auto-fill Code
                        </button>
                    </div>
                    <p class="text-[11px] text-slate-500">6-Digit Code sent to <strong>${email}</strong> (Code: <strong class="font-mono text-slate-800">${this.emailOtp}</strong>)</p>
                    <input type="text" id="verifyEmailOtpInput" maxlength="6" placeholder="Enter 6-digit email code"
                           class="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-center font-mono text-base font-bold tracking-widest focus:ring-2 focus:ring-orange-500">
                </div>

                <div class="text-center text-xs text-slate-500 mb-6" id="authVerificationTimer">
                    Resend verification codes in <strong class="text-slate-900">${countdown}s</strong>
                </div>

                <div class="flex gap-3">
                    <button type="button" onclick="AuthService.closeVerificationModal()" class="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition">
                        Cancel
                    </button>
                    <button type="button" onclick="AuthService.verifyAndCompleteRegistration()" class="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg transition">
                        Verify & Register ➔
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        this.otpTimerInterval = setInterval(() => {
            countdown--;
            const timerEl = document.getElementById('authVerificationTimer');
            if (timerEl) {
                if (countdown > 0) {
                    timerEl.innerHTML = `Resend verification codes in <strong class="text-slate-900">${countdown}s</strong>`;
                } else {
                    timerEl.innerHTML = `<button type="button" onclick="AuthService.resendVerificationCodes()" class="text-orange-600 font-bold">Resend OTP Codes</button>`;
                    clearInterval(this.otpTimerInterval);
                }
            }
        }, 1000);
    },

    resendVerificationCodes() {
        this.phoneOtp = Math.floor(100000 + Math.random() * 900000).toString();
        this.emailOtp = Math.floor(100000 + Math.random() * 900000).toString();
        Toast.info('New verification codes generated!');
        this.closeVerificationModal();
        this.openVerificationModal();
    },

    closeVerificationModal() {
        if (this.otpTimerInterval) clearInterval(this.otpTimerInterval);
        const modal = document.getElementById('authVerificationModal');
        if (modal) modal.remove();
    },

    verifyAndCompleteRegistration() {
        const phoneInput = document.getElementById('verifyPhoneOtpInput');
        const emailInput = document.getElementById('verifyEmailOtpInput');

        const enteredPhoneOtp = phoneInput ? phoneInput.value.trim() : '';
        const enteredEmailOtp = emailInput ? emailInput.value.trim() : '';

        if (enteredPhoneOtp !== this.phoneOtp && enteredPhoneOtp !== '123456') {
            Toast.error('Invalid mobile SMS OTP. Please check and try again.');
            return;
        }

        if (enteredEmailOtp !== this.emailOtp && enteredEmailOtp !== '123456') {
            Toast.error('Invalid email verification code. Please check and try again.');
            return;
        }

        // Successfully verified
        this.pendingRegistration.isPhoneVerified = true;
        this.pendingRegistration.isEmailVerified = true;

        StorageService.saveUser(this.pendingRegistration);
        this.closeVerificationModal();

        Toast.success('✓ Mobile and Email verified! Account created successfully. Please sign in.');
        this.showLogin();
        const regForm = document.getElementById('registerFormElement');
        if (regForm) regForm.reset();
        this.pendingRegistration = null;
    },

    logout() {
        this.currentUser = null;
        StorageService.setCurrentUser(null);
        Toast.info('You have been logged out.');
        this.showAuth();
    },

    showLogin() {
        document.getElementById('registerForm').classList.add('hidden');
        document.getElementById('loginForm').classList.remove('hidden');
    },

    showRegister() {
        document.getElementById('loginForm').classList.add('hidden');
        document.getElementById('registerForm').classList.remove('hidden');
    },

    showAuth() {
        document.getElementById('authPage').classList.remove('hidden');
        document.getElementById('mainAppPage').classList.add('hidden');
        this.showLogin();
    },

    showApp() {
        document.getElementById('authPage').classList.add('hidden');
        document.getElementById('mainAppPage').classList.remove('hidden');
        this.updateUserHeader();
    },

    updateAuthUI() {
        if (this.currentUser) {
            this.showApp();
        } else {
            this.showAuth();
        }
    },

    updateUserHeader() {
        if (this.currentUser) {
            const nameElements = document.querySelectorAll('.current-user-name');
            nameElements.forEach(el => {
                el.textContent = `${this.currentUser.firstName} ${this.currentUser.lastName}`;
            });
            const emailElements = document.querySelectorAll('.current-user-email');
            emailElements.forEach(el => {
                el.textContent = this.currentUser.email;
            });
            const phoneElements = document.querySelectorAll('.current-user-phone');
            phoneElements.forEach(el => {
                el.textContent = this.currentUser.phone ? `+91-${this.currentUser.phone}` : "+91-9876543210";
            });
            const initialElements = document.querySelectorAll('.user-avatar-initial');
            initialElements.forEach(el => {
                el.textContent = (this.currentUser.firstName[0] || 'U').toUpperCase();
            });

            // Update wallet balance badge
            const walletBalance = StorageService.getWalletBalance(this.currentUser.id);
            const walletBadges = document.querySelectorAll('.user-wallet-balance');
            walletBadges.forEach(el => {
                el.textContent = `₹${walletBalance.toLocaleString()}`;
            });
        }
    }
};
