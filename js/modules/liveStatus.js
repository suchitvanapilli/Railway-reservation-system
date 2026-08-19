// ==========================================================================
// Railway Reservation System - Live Train Running Status & Schedule Viewer
// ==========================================================================

const LiveStatusModule = {
    init() {
        const form = document.getElementById('liveTrainSearchForm');
        if (form) {
            form.addEventListener('submit', (e) => this.handleTrainSearch(e));
        }
    },

    handleTrainSearch(e) {
        e.preventDefault();
        const input = document.getElementById('liveTrainInput');
        const query = input ? input.value.trim().toLowerCase() : '';

        if (!query) {
            Toast.error('Please enter a train number or name.');
            return;
        }

        const match = TRAINS_DATA.find(t => 
            t.number.includes(query) || 
            t.name.toLowerCase().includes(query) ||
            t.id.includes(query)
        );

        if (match) {
            this.openTrainScheduleModal(match.id);
        } else {
            Toast.error('Train not found. Try searching with "12952", "22436", "Rajdhani" or "Shatabdi".');
        }
    },

    openTrainScheduleModal(trainId) {
        const train = TRAINS_DATA.find(t => t.id === trainId);
        if (!train) return;

        const liveDelay = getLiveTrainDelay(train.id);

        const modal = document.createElement('div');
        modal.id = 'trainScheduleModal';
        modal.className = 'fixed inset-0 bg-black/70 backdrop-blur-sm z-[70] flex items-center justify-center p-4 overflow-y-auto';

        const stopsHtml = train.stops.map((stop, idx) => {
            const isFirst = idx === 0;
            const isLast = idx === train.stops.length - 1;
            const isCurrentPassing = idx === Math.min(2, train.stops.length - 1);

            return `
                <div class="timeline-point flex items-start gap-4 pb-6">
                    <div class="w-4 h-4 rounded-full ${isCurrentPassing ? 'bg-orange-600 ring-4 ring-orange-200' : isFirst || isLast ? 'bg-blue-900' : 'bg-slate-300'} flex-shrink-0 mt-1 z-10"></div>
                    <div class="flex-1 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                        <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
                            <div class="font-bold text-slate-900 text-sm flex items-center gap-2">
                                <span>${stop.name}</span>
                                <span class="bg-slate-200 text-slate-800 text-[10px] font-mono px-1.5 py-0.5 rounded font-bold">${stop.station}</span>
                            </div>
                            <span class="text-xs bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded">Platform ${stop.platform}</span>
                        </div>
                        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-600 mt-2">
                            <div>Arr: <strong class="text-slate-900">${stop.arr}</strong></div>
                            <div>Dep: <strong class="text-slate-900">${stop.dep}</strong></div>
                            <div>Halt: <strong class="text-slate-900">${stop.halt}</strong></div>
                            <div>Distance: <strong class="text-slate-900">${stop.dist} km</strong></div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        modal.innerHTML = `
            <div class="bg-white rounded-3xl shadow-2xl max-w-3xl w-full my-8 overflow-hidden border border-slate-200 animate-in fade-in zoom-in duration-200">
                <!-- Header -->
                <div class="bg-gradient-to-r from-[#0b2545] to-[#134074] p-6 text-white flex items-center justify-between">
                    <div>
                        <div class="flex items-center gap-2 mb-1">
                            <span class="bg-orange-600 text-white font-mono text-xs font-bold px-2 py-0.5 rounded">#${train.number}</span>
                            <span class="text-xs uppercase tracking-wider text-orange-300 font-bold">${train.type}</span>
                        </div>
                        <h3 class="text-xl font-bold">${train.name}</h3>
                        <div class="text-xs text-blue-200 mt-0.5">${train.fromCity} (${train.from}) ➔ ${train.toCity} (${train.to})</div>
                    </div>
                    <button onclick="document.getElementById('trainScheduleModal').remove()" class="text-white/80 hover:text-white p-2">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>

                <!-- Live Running Banner -->
                <div class="p-4 bg-emerald-50 border-b border-emerald-100 flex flex-wrap items-center justify-between gap-4">
                    <div class="flex items-center gap-2">
                        <span class="relative flex h-3 w-3">
                            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span class="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                        </span>
                        <span class="text-xs font-bold text-emerald-900">Live Status: ${liveDelay.statusText}</span>
                    </div>
                    <div class="text-xs text-slate-600">
                        Avg Speed: <strong class="text-slate-900">${train.speed}</strong> &bull; Total Distance: <strong class="text-slate-900">${train.distance}</strong>
                    </div>
                </div>

                <!-- Schedule Body -->
                <div class="p-6 max-h-[60vh] overflow-y-auto">
                    <div class="text-xs font-bold text-slate-700 uppercase tracking-wider mb-4">Complete Station Time Table & Halts</div>
                    <div>
                        ${stopsHtml}
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }
};
