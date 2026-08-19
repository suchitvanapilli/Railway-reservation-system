// ==========================================================================
// Railway Reservation System - Payment Gateway Simulation & Verification
// ==========================================================================

const PaymentModule = {
    selectedMethod: 'upi',
    currentOtp: '',
    otpTimerInterval: null,

    openPaymentModal() {
        const fare = BookingModule.bookingData.fareSummary;
        const currentUser = AuthService.currentUser;
        const walletBalance = currentUser ? StorageService.getWalletBalance(currentUser.id) : 0;

        const modal = document.createElement('div');
        modal.id = 'paymentGatewayModal';
        modal.className = 'fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4';

        modal.innerHTML = `
            <div class="bg-white rounded-3xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-100 animate-in fade-in zoom-in duration-200">
                <!-- Modal Header -->
                <div class="bg-gradient-to-r from-[#0b2545] to-[#134074] p-6 text-white flex items-center justify-between">
                    <div>
                        <div class="text-xs uppercase tracking-widest text-orange-400 font-bold">Secure Payment Gateway</div>
                        <h3 class="text-xl font-bold">Pay ₹${fare.grandTotal.toLocaleString()}</h3>
                    </div>
                    <button onclick="PaymentModule.closePaymentModal()" class="text-white/80 hover:text-white p-1">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>

                <!-- Payment Methods Navigation -->
                <div class="p-6">
                    <div class="grid grid-cols-4 gap-2 mb-6 p-1.5 bg-slate-100 rounded-2xl">
                        <button type="button" onclick="PaymentModule.setPaymentMethod('upi')" id="payTab_upi" class="pay-method-tab active py-2.5 px-3 rounded-xl text-xs font-bold transition-all bg-white shadow-sm text-orange-600">
                            UPI / QR
                        </button>
                        <button type="button" onclick="PaymentModule.setPaymentMethod('card')" id="payTab_card" class="pay-method-tab py-2.5 px-3 rounded-xl text-xs font-bold transition-all text-slate-600 hover:text-slate-900">
                            Card
                        </button>
                        <button type="button" onclick="PaymentModule.setPaymentMethod('netbanking')" id="payTab_netbanking" class="pay-method-tab py-2.5 px-3 rounded-xl text-xs font-bold transition-all text-slate-600 hover:text-slate-900">
                            NetBanking
                        </button>
                        <button type="button" onclick="PaymentModule.setPaymentMethod('wallet')" id="payTab_wallet" class="pay-method-tab py-2.5 px-3 rounded-xl text-xs font-bold transition-all text-slate-600 hover:text-slate-900">
                            Railway Wallet
                        </button>
                    </div>

                    <!-- Payment Body: UPI -->
                    <div id="payContent_upi" class="pay-method-content space-y-4">
                        <div class="p-4 bg-orange-50/70 border border-orange-200 rounded-2xl flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                            <div class="w-32 h-32 bg-white p-2 border-2 border-dashed border-orange-300 rounded-2xl flex items-center justify-center flex-shrink-0">
                                <div class="w-full h-full bg-slate-900 rounded-xl flex flex-col items-center justify-center text-white text-[10px] p-2">
                                    <span class="font-mono text-xs">📱 SCAN QR</span>
                                    <span class="text-[8px] text-orange-400 mt-1">BHIM / GPay / Paytm</span>
                                </div>
                            </div>
                            <div>
                                <div class="font-bold text-slate-900 text-sm">Scan with any UPI App</div>
                                <div class="text-xs text-slate-500 mt-1">Open Google Pay, PhonePe, Paytm or BHIM to complete ₹${fare.grandTotal.toLocaleString()} payment</div>
                            </div>
                        </div>

                        <div>
                            <label class="block text-xs font-bold text-slate-700 mb-1">Or Enter Virtual Payment Address (VPA / UPI ID)</label>
                            <input type="text" id="upiVpaInput" placeholder="yourname@okhdfcbank" value="user@okhdfcbank"
                                   class="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-orange-500 focus:bg-white">
                        </div>
                    </div>

                    <!-- Payment Body: Card -->
                    <div id="payContent_card" class="pay-method-content hidden space-y-4">
                        <div>
                            <label class="block text-xs font-bold text-slate-700 mb-1">Card Number</label>
                            <input type="text" maxlength="19" placeholder="4532 •••• •••• 8892" value="4532 8910 2489 8892"
                                   class="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono focus:ring-2 focus:ring-orange-500 focus:bg-white">
                        </div>
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <label class="block text-xs font-bold text-slate-700 mb-1">Expiry Date (MM/YY)</label>
                                <input type="text" maxlength="5" placeholder="08/28" value="12/28"
                                       class="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono focus:ring-2 focus:ring-orange-500 focus:bg-white">
                            </div>
                            <div>
                                <label class="block text-xs font-bold text-slate-700 mb-1">CVV</label>
                                <input type="password" maxlength="3" placeholder="•••" value="892"
                                       class="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono focus:ring-2 focus:ring-orange-500 focus:bg-white">
                            </div>
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-slate-700 mb-1">Name on Card</label>
                            <input type="text" placeholder="Cardholder Name" value="${AuthService.currentUser?.firstName || 'User'} ${AuthService.currentUser?.lastName || ''}"
                                   class="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-orange-500 focus:bg-white">
                        </div>
                    </div>

                    <!-- Payment Body: Net Banking -->
                    <div id="payContent_netbanking" class="pay-method-content hidden space-y-4">
                        <label class="block text-xs font-bold text-slate-700 mb-2">Select Popular Bank</label>
                        <div class="grid grid-cols-3 gap-2 mb-3">
                            <button type="button" class="p-3 border border-orange-400 bg-orange-50/50 rounded-xl text-xs font-bold text-slate-900 text-center">
                                🏛️ State Bank of India
                            </button>
                            <button type="button" class="p-3 border border-slate-200 hover:border-orange-300 rounded-xl text-xs font-bold text-slate-900 text-center">
                                🏛️ HDFC Bank
                            </button>
                            <button type="button" class="p-3 border border-slate-200 hover:border-orange-300 rounded-xl text-xs font-bold text-slate-900 text-center">
                                🏛️ ICICI Bank
                            </button>
                        </div>
                        <select class="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm">
                            <option>Axis Bank</option>
                            <option>Punjab National Bank</option>
                            <option>Bank of Baroda</option>
                            <option>Kotak Mahindra Bank</option>
                            <option>Canara Bank</option>
                        </select>
                    </div>

                    <!-- Payment Body: Railway Wallet -->
                    <div id="payContent_wallet" class="pay-method-content hidden space-y-4">
                        <div class="p-5 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl flex items-center justify-between">
                            <div>
                                <div class="text-xs text-blue-700 font-bold uppercase">Railway Wallet Balance</div>
                                <div class="text-2xl font-extrabold text-blue-950 mt-1">₹${walletBalance.toLocaleString()}</div>
                            </div>
                            <div class="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-xl font-bold">
                                💳
                            </div>
                        </div>
                        ${walletBalance < fare.grandTotal ? `
                            <div class="text-xs text-red-600 bg-red-50 p-3 rounded-xl border border-red-200">
                                ⚠️ Insufficient wallet balance. Please choose another payment method or recharge wallet in Profile.
                            </div>
                        ` : `
                            <div class="text-xs text-emerald-700 bg-emerald-50 p-3 rounded-xl border border-emerald-200">
                                ✓ Sufficient balance available. 1-click instant booking without OTP!
                            </div>
                        `}
                    </div>

                    <!-- Pay Button -->
                    <div class="mt-8 pt-4 border-t border-slate-100">
                        <button onclick="PaymentModule.triggerOtpOrProcess()" class="w-full py-4 bg-orange-600 hover:bg-orange-700 text-white font-bold text-base rounded-2xl shadow-lg transition-all pulse-glow flex items-center justify-center gap-2">
                            <span>Authorize & Pay ₹${fare.grandTotal.toLocaleString()}</span>
                            <span>➔</span>
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    },

    closePaymentModal() {
        const modal = document.getElementById('paymentGatewayModal');
        if (modal) modal.remove();
    },

    setPaymentMethod(method) {
        this.selectedMethod = method;

        document.querySelectorAll('.pay-method-tab').forEach(tab => {
            tab.classList.remove('active', 'bg-white', 'shadow-sm', 'text-orange-600');
            tab.classList.add('text-slate-600');
        });
        const activeTab = document.getElementById(`payTab_${method}`);
        if (activeTab) {
            activeTab.classList.add('active', 'bg-white', 'shadow-sm', 'text-orange-600');
            activeTab.classList.remove('text-slate-600');
        }

        document.querySelectorAll('.pay-method-content').forEach(c => c.classList.add('hidden'));
        const activeContent = document.getElementById(`payContent_${method}`);
        if (activeContent) activeContent.classList.remove('hidden');
    },

    triggerOtpOrProcess() {
        const fare = BookingModule.bookingData.fareSummary;
        const currentUser = AuthService.currentUser;

        if (this.selectedMethod === 'wallet') {
            const walletBalance = currentUser ? StorageService.getWalletBalance(currentUser.id) : 0;
            if (walletBalance < fare.grandTotal) {
                Toast.error('Insufficient wallet balance.');
                return;
            }
            StorageService.updateWalletBalance(currentUser.id, walletBalance - fare.grandTotal);
            this.closePaymentModal();
            this.finalizeBooking('Railway Wallet');
            return;
        }

        this.openOtpModal();
    },

    openOtpModal() {
        this.currentOtp = Math.floor(100000 + Math.random() * 900000).toString();
        let secondsLeft = 60;

        const otpModal = document.createElement('div');
        otpModal.id = 'otpSimulationModal';
        otpModal.className = 'fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-center justify-center p-4';

        otpModal.innerHTML = `
            <div class="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 text-center border border-slate-100 animate-in fade-in zoom-in duration-200">
                <div class="w-16 h-16 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                    🔒
                </div>
                <h3 class="text-xl font-bold text-slate-900 mb-1">Bank 2-Factor Authentication</h3>
                <p class="text-xs text-slate-500 mb-4">
                    Enter the 6-digit OTP sent to your registered mobile (Code: <strong class="font-mono text-slate-800">${this.currentOtp}</strong>)
                </p>

                <div class="mb-4">
                    <input type="text" id="otpInput" maxlength="6" placeholder="• • • • • •"
                           class="w-full text-center tracking-widest text-2xl font-bold py-3 bg-slate-50 border border-slate-300 rounded-2xl font-mono focus:ring-2 focus:ring-orange-500 focus:bg-white">
                </div>

                <div class="text-xs text-slate-500 mb-6" id="otpTimerDisplay">
                    Resend code in <strong class="text-slate-900">${secondsLeft}s</strong>
                </div>

                <div class="flex gap-3">
                    <button type="button" onclick="PaymentModule.closeOtpModal()" class="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition">
                        Cancel
                    </button>
                    <button type="button" onclick="PaymentModule.verifyOtpAndComplete()" class="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg transition">
                        Verify & Complete
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(otpModal);

        this.otpTimerInterval = setInterval(() => {
            secondsLeft--;
            const timerEl = document.getElementById('otpTimerDisplay');
            if (timerEl) {
                if (secondsLeft > 0) {
                    timerEl.innerHTML = `Resend code in <strong class="text-slate-900">${secondsLeft}s</strong>`;
                } else {
                    timerEl.innerHTML = `<button type="button" onclick="PaymentModule.openOtpModal()" class="text-orange-600 font-bold">Resend OTP</button>`;
                    clearInterval(this.otpTimerInterval);
                }
            }
        }, 1000);
    },

    closeOtpModal() {
        if (this.otpTimerInterval) clearInterval(this.otpTimerInterval);
        const modal = document.getElementById('otpSimulationModal');
        if (modal) modal.remove();
    },

    verifyOtpAndComplete() {
        const input = document.getElementById('otpInput');
        const val = input ? input.value.trim() : '';

        if (val !== this.currentOtp && val !== '123456') {
            Toast.error('Invalid OTP. Please enter the correct code.');
            return;
        }

        this.closeOtpModal();
        this.closePaymentModal();
        this.finalizeBooking('Online Payment');
    },

    finalizeBooking(paymentMode) {
        const currentUser = AuthService.currentUser;
        if (!currentUser) return;

        const bookingData = BookingModule.bookingData;
        const pnrNumber = 'PNR' + Math.floor(10000000 + Math.random() * 90000000);
        const txnId = 'TXN' + Date.now();

        const bookingRecord = {
            id: pnrNumber,
            userId: currentUser.id,
            train: {
                id: bookingData.selectedTrain.id,
                number: bookingData.selectedTrain.number,
                name: bookingData.selectedTrain.name,
                type: bookingData.selectedTrain.type,
                from: bookingData.selectedTrain.from,
                to: bookingData.selectedTrain.to,
                departure: bookingData.selectedTrain.departure,
                arrival: bookingData.selectedTrain.arrival,
                duration: bookingData.selectedTrain.duration,
                price: bookingData.selectedTrain.baseFare
            },
            from: bookingData.from,
            to: bookingData.to,
            date: bookingData.date,
            passengers: bookingData.passengersList,
            seats: bookingData.selectedSeats,
            class: bookingData.selectedClass,
            coach: bookingData.selectedCoach,
            quota: bookingData.quota,
            totalPrice: bookingData.fareSummary.grandTotal,
            bookingDate: new Date().toISOString(),
            status: 'confirmed',
            cateringOpted: bookingData.cateringCost > 0,
            transactionId: txnId,
            paymentMode: paymentMode,
            fareSummary: bookingData.fareSummary
        };

        StorageService.saveBooking(currentUser.id, bookingRecord);
        AuthService.updateUserHeader();

        Toast.success(`🎉 Booking Confirmed! PNR: ${pnrNumber}`);
        TicketsModule.showBookingSuccess(bookingRecord);
    }
};
