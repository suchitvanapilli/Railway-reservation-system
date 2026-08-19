// ==========================================================================
// Railway Reservation System - My Bookings, Printable E-Tickets (ERS) & Cancellations
// ==========================================================================

const TicketsModule = {
    currentFilter: 'all',
    searchQuery: '',

    init() {
        this.bindEvents();
    },

    bindEvents() {
        const searchInput = document.getElementById('myBookingsSearchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchQuery = e.target.value.trim().toLowerCase();
                this.renderMyTickets();
            });
        }
    },

    setFilter(filter) {
        this.currentFilter = filter;
        document.querySelectorAll('.ticket-filter-btn').forEach(btn => {
            btn.classList.remove('bg-orange-600', 'text-white');
            btn.classList.add('bg-slate-100', 'text-slate-700');
        });
        const activeBtn = document.getElementById(`filterTickets_${filter}`);
        if (activeBtn) {
            activeBtn.classList.remove('bg-slate-100', 'text-slate-700');
            activeBtn.classList.add('bg-orange-600', 'text-white');
        }
        this.renderMyTickets();
    },

    renderMyTickets() {
        const container = document.getElementById('myTicketsListContainer');
        const currentUser = AuthService.currentUser;
        if (!container || !currentUser) return;

        let bookings = StorageService.getUserBookings(currentUser.id) || [];

        const now = new Date();
        if (this.currentFilter === 'upcoming') {
            bookings = bookings.filter(b => b.status !== 'cancelled' && new Date(b.date + 'T23:59:59') >= now);
        } else if (this.currentFilter === 'completed') {
            bookings = bookings.filter(b => b.status !== 'cancelled' && new Date(b.date + 'T23:59:59') < now);
        } else if (this.currentFilter === 'cancelled') {
            bookings = bookings.filter(b => b.status === 'cancelled');
        }

        if (this.searchQuery) {
            bookings = bookings.filter(b => 
                b.id.toLowerCase().includes(this.searchQuery) ||
                b.train.name.toLowerCase().includes(this.searchQuery) ||
                b.train.number.includes(this.searchQuery) ||
                b.from.toLowerCase().includes(this.searchQuery) ||
                b.to.toLowerCase().includes(this.searchQuery)
            );
        }

        if (bookings.length === 0) {
            container.innerHTML = `
                <div class="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
                    <div class="w-16 h-16 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center mx-auto mb-4 text-3xl">
                        🎫
                    </div>
                    <h4 class="text-lg font-bold text-slate-800 mb-1">No Tickets Found</h4>
                    <p class="text-xs text-slate-500 max-w-sm mx-auto mb-6">
                        ${this.searchQuery ? 'No bookings matched your search filter.' : 'You have no tickets in this category. Start planning your journey!'}
                    </p>
                    <button onclick="App.showTab('book')" class="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-md transition">
                        Book a Train Ticket
                    </button>
                </div>
            `;
            return;
        }

        container.innerHTML = bookings.map(ticket => {
            const isUpcoming = ticket.status !== 'cancelled' && new Date(ticket.date + 'T23:59:59') >= now;
            const journeyDate = new Date(ticket.date).toLocaleDateString('en-IN', {
                weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
            });

            return `
                <div class="bg-white rounded-3xl border border-slate-200 p-6 booking-card shadow-sm ${ticket.status === 'cancelled' ? 'opacity-80 bg-red-50/20' : ''}">
                    <!-- Card Header -->
                    <div class="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                        <div class="flex items-center gap-3">
                            <div class="w-10 h-10 rounded-2xl bg-orange-600 text-white flex items-center justify-center font-bold text-sm">
                                🚆
                            </div>
                            <div>
                                <h3 class="text-base font-bold text-slate-900">${ticket.train.name} <span class="font-mono text-xs text-slate-500 font-semibold">(#${ticket.train.number})</span></h3>
                                <div class="text-xs text-slate-500">Booking Date: ${new Date(ticket.bookingDate).toLocaleDateString()} &bull; PNR: <strong class="font-mono text-slate-900 font-bold">${ticket.id}</strong></div>
                            </div>
                        </div>
                        <div class="flex items-center gap-2">
                            <span class="px-3 py-1 rounded-full text-xs font-bold ${
                                ticket.status === 'cancelled' ? 'bg-rose-100 text-rose-800' :
                                isUpcoming ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                            }">
                                ${ticket.status === 'cancelled' ? '❌ Cancelled' : isUpcoming ? '🟢 Upcoming Journey' : '✓ Completed'}
                            </span>
                        </div>
                    </div>

                    <!-- Journey Details -->
                    <div class="grid grid-cols-1 md:grid-cols-3 items-center py-4 my-2 text-center bg-slate-50/80 rounded-2xl px-4 gap-4">
                        <div class="text-left">
                            <div class="text-lg font-bold text-slate-900">${ticket.train.departure}</div>
                            <div class="text-xs font-semibold text-slate-800">${ticket.from}</div>
                            <div class="text-[11px] text-slate-500">${journeyDate}</div>
                        </div>
                        <div>
                            <div class="text-xs text-orange-600 font-bold">${ticket.train.duration || 'Direct'}</div>
                            <div class="relative flex items-center justify-center my-1">
                                <div class="w-full h-0.5 bg-slate-300"></div>
                                <span class="absolute bg-white px-2 text-xs text-orange-600 font-bold">➔</span>
                            </div>
                            <div class="text-xs text-slate-500 font-medium">Class: <strong class="text-slate-800">${ticket.class}</strong> | Quota: <strong class="text-slate-800">${ticket.quota || 'GN'}</strong></div>
                        </div>
                        <div class="text-right">
                            <div class="text-lg font-bold text-slate-900">${ticket.train.arrival}</div>
                            <div class="text-xs font-semibold text-slate-800">${ticket.to}</div>
                            <div class="text-[11px] text-slate-500">${journeyDate}</div>
                        </div>
                    </div>

                    <!-- Passengers & Seats -->
                    <div class="py-3 flex flex-wrap items-center justify-between gap-4">
                        <div class="flex flex-wrap gap-2">
                            ${ticket.passengers.map((p, idx) => `
                                <span class="px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 flex items-center gap-1.5">
                                    <span>👤 ${p.name}</span>
                                    <span class="font-mono font-bold text-orange-600 bg-orange-50 px-1 rounded">${p.seat || ticket.seats[idx] || 'CNF'}</span>
                                </span>
                            `).join('')}
                        </div>
                        <div class="text-right">
                            <div class="text-xs text-slate-500">Total Fare Paid</div>
                            <div class="text-lg font-bold text-orange-600">₹${ticket.totalPrice.toLocaleString()}</div>
                        </div>
                    </div>

                    <!-- Action Buttons -->
                    <div class="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                        <div class="flex items-center gap-2">
                            <button onclick="TicketsModule.openPrintableTicket('${ticket.id}')" class="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-sm">
                                🖨️ Print / Download E-Ticket
                            </button>
                            <button onclick="LiveStatusModule.openTrainScheduleModal('${ticket.train.id}')" class="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition">
                                🕒 Track Schedule
                            </button>
                        </div>

                        ${isUpcoming ? `
                            <button onclick="TicketsModule.openCancellationModal('${ticket.id}')" class="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold rounded-xl transition">
                                ❌ Cancel Ticket & Refund
                            </button>
                        ` : ''}
                    </div>
                </div>
            `;
        }).join('');
    },

    showBookingSuccess(bookingRecord) {
        BookingModule.goToStep(1);
        App.showTab('tickets');
        this.openPrintableTicket(bookingRecord.id);
    },

    // -------------------------------------------------------------
    // Printable Electronic Reservation Slip (ERS)
    // -------------------------------------------------------------
    openPrintableTicket(pnr) {
        const ticket = StorageService.findBookingByPnr(pnr);
        if (!ticket) {
            Toast.error('Ticket not found.');
            return;
        }

        const modal = document.createElement('div');
        modal.id = 'printableTicketModal';
        modal.className = 'fixed inset-0 bg-black/70 backdrop-blur-sm z-[70] flex items-center justify-center p-4 overflow-y-auto';

        const journeyDate = new Date(ticket.date).toLocaleDateString('en-IN', {
            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
        });

        modal.innerHTML = `
            <div class="bg-white rounded-3xl shadow-2xl max-w-3xl w-full my-8 overflow-hidden border border-slate-200 animate-in fade-in zoom-in duration-200">
                <!-- Action Bar (Hidden on Print) -->
                <div class="bg-slate-900 text-white p-4 flex items-center justify-between no-print">
                    <span class="text-xs font-bold tracking-wider text-orange-400 uppercase">Railway Reservation System - Electronic Reservation Slip (ERS)</span>
                    <div class="flex items-center gap-3">
                        <button onclick="window.print()" class="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5">
                            🖨️ Print Ticket
                        </button>
                        <button onclick="document.getElementById('printableTicketModal').remove()" class="p-1.5 text-slate-400 hover:text-white">
                            ✕
                        </button>
                    </div>
                </div>

                <!-- Printable Voucher Content -->
                <div id="printableTicketContainer" class="p-8 bg-white text-slate-900">
                    <!-- Header -->
                    <div class="flex items-center justify-between pb-6 border-b-2 border-orange-600 mb-6">
                        <div class="flex items-center gap-3">
                            <div class="w-12 h-12 rounded-2xl bg-orange-600 text-white flex items-center justify-center font-extrabold text-xl">
                                🚆
                            </div>
                            <div>
                                <h2 class="text-xl font-extrabold tracking-tight text-slate-900">INDIAN RAILWAY RESERVATION SYSTEM</h2>
                                <div class="text-xs text-slate-500 font-semibold">Electronic Reservation Slip (ERS) &bull; Valid with Govt. ID Proof</div>
                            </div>
                        </div>
                        <div class="text-right">
                            <div class="text-xs text-slate-500">PNR NUMBER</div>
                            <div class="text-xl font-black font-mono text-orange-600">${ticket.id}</div>
                        </div>
                    </div>

                    <!-- Top Meta Grid -->
                    <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200 mb-6 text-xs">
                        <div>
                            <span class="text-slate-500">Train Number & Name</span>
                            <div class="font-bold text-slate-900">${ticket.train.number} / ${ticket.train.name}</div>
                        </div>
                        <div>
                            <span class="text-slate-500">Class & Quota</span>
                            <div class="font-bold text-slate-900">${ticket.class} &bull; ${ticket.quota || 'GN'}</div>
                        </div>
                        <div>
                            <span class="text-slate-500">Date of Journey</span>
                            <div class="font-bold text-slate-900">${journeyDate}</div>
                        </div>
                        <div>
                            <span class="text-slate-500">Booking Status</span>
                            <div class="font-bold ${ticket.status === 'cancelled' ? 'text-rose-600' : 'text-emerald-600'}">${ticket.status.toUpperCase()}</div>
                        </div>
                    </div>

                    <!-- Route Details -->
                    <div class="grid grid-cols-2 gap-6 p-4 border border-slate-200 rounded-2xl mb-6">
                        <div>
                            <span class="text-xs text-slate-500 font-semibold">FROM / DEPARTURE</span>
                            <div class="font-bold text-base text-slate-900">${ticket.from}</div>
                            <div class="text-xs text-orange-600 font-bold mt-0.5">Departure: ${ticket.train.departure}</div>
                        </div>
                        <div class="text-right">
                            <span class="text-xs text-slate-500 font-semibold">TO / DESTINATION</span>
                            <div class="font-bold text-base text-slate-900">${ticket.to}</div>
                            <div class="text-xs text-orange-600 font-bold mt-0.5">Arrival: ${ticket.train.arrival}</div>
                        </div>
                    </div>

                    <!-- Passenger Details Table -->
                    <div class="mb-6">
                        <div class="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Passenger Details</div>
                        <table class="w-full text-xs text-left border border-slate-200 rounded-xl overflow-hidden">
                            <thead class="bg-slate-100 text-slate-700 font-bold">
                                <tr>
                                    <th class="p-3">#</th>
                                    <th class="p-3">Passenger Name</th>
                                    <th class="p-3">Age / Gender</th>
                                    <th class="p-3">Booking Status</th>
                                    <th class="p-3">Coach / Berth</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-200">
                                ${ticket.passengers.map((p, idx) => `
                                    <tr>
                                        <td class="p-3 font-mono">${idx + 1}</td>
                                        <td class="p-3 font-bold">${p.name}</td>
                                        <td class="p-3">${p.age} Yrs / ${p.gender.toUpperCase()}</td>
                                        <td class="p-3 font-bold text-emerald-600">CONFIRMED (CNF)</td>
                                        <td class="p-3 font-mono font-bold text-orange-600">${p.seat || ticket.seats[idx] || 'B1-24'}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>

                    <!-- Fare Breakdown & Barcode -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-center p-4 bg-slate-50 rounded-2xl border border-slate-200 mb-6">
                        <div>
                            <div class="text-xs text-slate-500 mb-1">Security Barcode & Verification</div>
                            <div class="barcode-strip rounded"></div>
                            <div class="text-[10px] font-mono text-slate-400 mt-1">TOKEN: ${ticket.transactionId || 'RAILWAY-RESERVATION-VERIFIED'}</div>
                        </div>
                        <div class="text-right">
                            <div class="text-xs text-slate-500">Total Ticket Fare Paid</div>
                            <div class="text-2xl font-black text-slate-900">₹${ticket.totalPrice.toLocaleString()}</div>
                            <div class="text-[11px] text-emerald-600 font-semibold">Payment Completed via ${ticket.paymentMode || 'Online'}</div>
                        </div>
                    </div>

                    <!-- Instructions -->
                    <div class="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-[11px] text-amber-900 leading-relaxed">
                        <strong>Important Travel Instructions:</strong>
                        <ul class="list-disc list-inside mt-1 space-y-0.5 text-amber-800">
                            <li>Please carry original Govt. Photo ID proof during the journey.</li>
                            <li>Chart preparation time is typically 4 hours prior to train departure.</li>
                            <li>For cancellation rules and refund guidelines, visit the Railway Reservation policy.</li>
                        </ul>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    },

    // -------------------------------------------------------------
    // Cancellation & Refund Manager
    // -------------------------------------------------------------
    openCancellationModal(pnr) {
        const ticket = StorageService.findBookingByPnr(pnr);
        if (!ticket) return;

        const cancellationCharge = 120 * ticket.passengers.length;
        const refundAmount = Math.max(0, ticket.totalPrice - cancellationCharge);

        const modal = document.createElement('div');
        modal.id = 'cancelTicketModal';
        modal.className = 'fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4';

        modal.innerHTML = `
            <div class="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 border border-slate-100 animate-in fade-in zoom-in duration-200">
                <div class="text-center mb-6">
                    <div class="w-14 h-14 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3 text-2xl font-bold">
                        ⚠️
                    </div>
                    <h3 class="text-xl font-bold text-slate-900">Cancel Train Ticket</h3>
                    <p class="text-xs text-slate-500">PNR: <strong class="font-mono text-slate-800">${ticket.id}</strong> &bull; ${ticket.train.name}</p>
                </div>

                <div class="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs mb-6">
                    <div class="flex justify-between">
                        <span class="text-slate-500">Total Ticket Fare Paid:</span>
                        <span class="font-bold text-slate-900">₹${ticket.totalPrice.toLocaleString()}</span>
                    </div>
                    <div class="flex justify-between text-red-600 font-semibold">
                        <span>Cancellation Fee (${ticket.passengers.length} pax @ ₹120):</span>
                        <span>- ₹${cancellationCharge}</span>
                    </div>
                    <div class="pt-2 border-t border-slate-200 flex justify-between text-sm font-bold text-emerald-700">
                        <span>Instant Refund to Railway Wallet:</span>
                        <span>₹${refundAmount.toLocaleString()}</span>
                    </div>
                </div>

                <div class="mb-6">
                    <label class="block text-xs font-bold text-slate-700 mb-1">Reason for Cancellation</label>
                    <select id="cancellationReasonSelect" class="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm">
                        <option value="change_of_plans">Change of Travel Plans</option>
                        <option value="medical_emergency">Medical / Personal Emergency</option>
                        <option value="alternate_booking">Booked Alternate Transport</option>
                        <option value="other">Other</option>
                    </select>
                </div>

                <div class="flex gap-3">
                    <button type="button" onclick="document.getElementById('cancelTicketModal').remove()" class="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition">
                        Keep Ticket
                    </button>
                    <button type="button" onclick="TicketsModule.processCancellation('${ticket.id}')" class="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-lg transition">
                        Confirm Cancellation
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    },

    processCancellation(pnr) {
        const currentUser = AuthService.currentUser;
        if (!currentUser) return;

        const ticket = StorageService.findBookingByPnr(pnr);
        if (!ticket) return;

        const reason = document.getElementById('cancellationReasonSelect')?.value || 'Change of plans';
        const cancellationCharge = 120 * ticket.passengers.length;
        const refundAmount = Math.max(0, ticket.totalPrice - cancellationCharge);

        ticket.status = 'cancelled';
        ticket.cancellationReason = reason;
        ticket.cancellationDate = new Date().toISOString();
        ticket.refundAmount = refundAmount;

        StorageService.updateBooking(currentUser.id, ticket.id, ticket);

        const currentWallet = StorageService.getWalletBalance(currentUser.id);
        StorageService.updateWalletBalance(currentUser.id, currentWallet + refundAmount);

        const modal = document.getElementById('cancelTicketModal');
        if (modal) modal.remove();

        AuthService.updateUserHeader();
        this.renderMyTickets();

        Toast.success(`Ticket cancelled. ₹${refundAmount.toLocaleString()} refunded to your Railway Wallet.`);
    }
};
