// ==========================================================================
// Railway Reservation System - Live PNR Status Tracker Module
// ==========================================================================

const PnrModule = {
    init() {
        const form = document.getElementById('pnrStatusForm');
        if (form) {
            form.addEventListener('submit', (e) => this.handlePnrLookup(e));
        }
    },

    handlePnrLookup(e) {
        e.preventDefault();
        const input = document.getElementById('pnrNumberInput');
        const pnr = input ? input.value.trim().toUpperCase() : '';

        if (!pnr) {
            Toast.error('Please enter a PNR number.');
            return;
        }

        this.lookupPnr(pnr);
    },

    lookupPnr(pnr) {
        const container = document.getElementById('pnrStatusResultContainer');
        if (!container) return;

        // First check in local storage bookings
        let booking = StorageService.findBookingByPnr(pnr);

        // If not found in local bookings, generate a realistic simulated status
        if (!booking) {
            const train = TRAINS_DATA[Math.floor(Math.random() * TRAINS_DATA.length)];
            booking = {
                id: pnr,
                train: {
                    number: train.number,
                    name: train.name,
                    departure: train.departure,
                    arrival: train.arrival
                },
                from: `${train.stops[0].name} (${train.stops[0].station})`,
                to: `${train.stops[train.stops.length - 1].name} (${train.stops[train.stops.length - 1].station})`,
                date: new Date().toISOString().split('T')[0],
                class: '3A',
                coach: 'B2',
                quota: 'GN',
                status: 'confirmed',
                passengers: [
                    { name: 'Passenger 1', age: 32, gender: 'Male', seat: 'B2-21 LB' },
                    { name: 'Passenger 2', age: 29, gender: 'Female', seat: 'B2-22 MB' }
                ]
            };
        }

        const journeyDate = new Date(booking.date).toLocaleDateString('en-IN', {
            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
        });

        container.classList.remove('hidden');
        container.innerHTML = `
            <div class="bg-white rounded-3xl shadow-xl border border-slate-200 p-6 md:p-8 booking-card animate-in fade-in duration-300">
                <!-- Status Top -->
                <div class="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
                    <div>
                        <div class="text-xs text-slate-500 font-semibold uppercase tracking-wider">PNR STATUS ENQUIRY</div>
                        <div class="text-2xl font-black text-slate-900 font-mono tracking-tight">${booking.id}</div>
                    </div>
                    <div class="text-right">
                        <span class="px-3.5 py-1.5 rounded-full text-xs font-bold ${
                            booking.status === 'cancelled' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                        }">
                            ${booking.status === 'cancelled' ? '❌ CANCELLED' : '✓ CHART PREPARED'}
                        </span>
                        <div class="text-xs text-slate-500 mt-1">Class: <strong class="text-slate-800 font-bold">${booking.class}</strong> &bull; Quota: <strong class="text-slate-800 font-bold">${booking.quota || 'GN'}</strong></div>
                    </div>
                </div>

                <!-- Train & Route Banner -->
                <div class="grid grid-cols-1 md:grid-cols-3 items-center py-6 my-4 text-center bg-slate-50 rounded-2xl px-6 gap-4">
                    <div class="text-left">
                        <div class="text-xs text-slate-500 uppercase font-bold">Departure</div>
                        <div class="text-xl font-black text-slate-900">${booking.train.departure}</div>
                        <div class="text-xs font-bold text-slate-800 mt-0.5">${booking.from}</div>
                    </div>
                    <div>
                        <div class="text-sm font-bold text-orange-600">${booking.train.name}</div>
                        <div class="text-xs font-mono text-slate-500 font-semibold">#${booking.train.number}</div>
                        <div class="text-xs text-slate-400 mt-1">${journeyDate}</div>
                    </div>
                    <div class="text-right">
                        <div class="text-xs text-slate-500 uppercase font-bold">Arrival</div>
                        <div class="text-xl font-black text-slate-900">${booking.train.arrival}</div>
                        <div class="text-xs font-bold text-slate-800 mt-0.5">${booking.to}</div>
                    </div>
                </div>

                <!-- Passenger Details Table -->
                <div class="mb-6">
                    <div class="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">Passenger Current Status</div>
                    <div class="space-y-2">
                        ${booking.passengers.map((p, idx) => `
                            <div class="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs">
                                <div>
                                    <span class="font-bold text-slate-900 font-mono mr-2">#${idx + 1}</span>
                                    <span class="font-semibold text-slate-800">${p.name} (${p.age || '30'}y)</span>
                                </div>
                                <div class="flex items-center gap-4">
                                    <span class="text-slate-500">Booking: <strong class="text-slate-800">CNF</strong></span>
                                    <span class="font-bold font-mono px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                                        Current: ${p.seat || booking.seats?.[idx] || 'B2-24 LB'}
                                    </span>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <!-- Print Action Button -->
                <div class="flex justify-end pt-4 border-t border-slate-100">
                    <button onclick="TicketsModule.openPrintableTicket('${booking.id}')" class="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow transition">
                        🖨️ View Full E-Ticket
                    </button>
                </div>
            </div>
        `;

        Toast.success(`PNR ${pnr} Status Retrieved!`);
    }
};
