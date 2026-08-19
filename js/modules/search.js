// ==========================================================================
// Railway Reservation System - Search & Station Autocomplete Module
// ==========================================================================

const SearchModule = {
    init() {
        this.setupDatePickers();
        this.setupAutocomplete();
        this.setupSwapButton();
        this.renderPopularRoutes();
        this.bindEvents();
    },

    setupDatePickers() {
        const dateInput = document.getElementById('searchDepartureDate');
        if (!dateInput) return;

        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const yyyy = tomorrow.getFullYear();
        const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
        const dd = String(tomorrow.getDate()).padStart(2, '0');

        dateInput.min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        dateInput.value = `${yyyy}-${mm}-${dd}`;
    },

    setDateShortcut(offsetDays) {
        const dateInput = document.getElementById('searchDepartureDate');
        if (!dateInput) return;

        const target = new Date();
        target.setDate(target.getDate() + offsetDays);

        const yyyy = target.getFullYear();
        const mm = String(target.getMonth() + 1).padStart(2, '0');
        const dd = String(target.getDate()).padStart(2, '0');

        dateInput.value = `${yyyy}-${mm}-${dd}`;

        document.querySelectorAll('.date-shortcut-btn').forEach(btn => {
            btn.classList.remove('bg-orange-600', 'text-white');
            btn.classList.add('bg-slate-100', 'text-slate-700');
        });

        const activeBtn = document.querySelector(`.date-shortcut-btn[data-days="${offsetDays}"]`);
        if (activeBtn) {
            activeBtn.classList.remove('bg-slate-100', 'text-slate-700');
            activeBtn.classList.add('bg-orange-600', 'text-white');
        }
    },

    setupAutocomplete() {
        this.bindAutocomplete('fromStationInput', 'fromStationDropdown');
        this.bindAutocomplete('toStationInput', 'toStationDropdown');
    },

    bindAutocomplete(inputId, dropdownId) {
        const input = document.getElementById(inputId);
        const dropdown = document.getElementById(dropdownId);
        if (!input || !dropdown) return;

        input.addEventListener('input', (e) => {
            const query = e.target.value.trim().toLowerCase();
            if (query.length < 1) {
                dropdown.classList.add('hidden');
                return;
            }

            const matches = STATIONS_DATA.filter(st => 
                st.code.toLowerCase().includes(query) ||
                st.name.toLowerCase().includes(query) ||
                st.city.toLowerCase().includes(query) ||
                st.state.toLowerCase().includes(query)
            ).slice(0, 10);

            if (matches.length === 0) {
                dropdown.innerHTML = `<div class="p-3 text-xs text-slate-400 text-center">No matching stations found</div>`;
                dropdown.classList.remove('hidden');
                return;
            }

            dropdown.innerHTML = matches.map(st => `
                <div class="autocomplete-item p-3 border-b border-slate-100 cursor-pointer flex items-center justify-between transition-colors"
                     onclick="SearchModule.selectStation('${inputId}', '${dropdownId}', '${st.code}', '${st.name}', '${st.city}')">
                    <div>
                        <div class="font-bold text-slate-800 text-xs">${st.name} <span class="text-slate-500 font-normal">(${st.city})</span></div>
                        <div class="text-[10px] text-slate-400">${st.state} &bull; ${st.zone} Zone</div>
                    </div>
                    <span class="font-mono font-bold text-xs bg-orange-100 text-orange-800 px-2 py-0.5 rounded">${st.code}</span>
                </div>
            `).join('');

            dropdown.classList.remove('hidden');
        });

        document.addEventListener('click', (e) => {
            if (!input.contains(e.target) && !dropdown.contains(e.target)) {
                dropdown.classList.add('hidden');
            }
        });
    },

    selectStation(inputId, dropdownId, code, name, city) {
        const input = document.getElementById(inputId);
        const dropdown = document.getElementById(dropdownId);
        if (input) {
            input.value = `${code} - ${name} (${city})`;
        }
        if (dropdown) {
            dropdown.classList.add('hidden');
        }
    },

    setupSwapButton() {
        const swapBtn = document.getElementById('stationSwapBtn');
        if (!swapBtn) return;

        swapBtn.addEventListener('click', () => {
            const fromInput = document.getElementById('fromStationInput');
            const toInput = document.getElementById('toStationInput');

            if (fromInput && toInput) {
                const temp = fromInput.value;
                fromInput.value = toInput.value;
                toInput.value = temp;

                swapBtn.style.transform = 'rotate(180deg)';
                setTimeout(() => {
                    swapBtn.style.transform = 'rotate(0deg)';
                }, 300);

                Toast.info('Swapped Origin and Destination');
            }
        });
    },

    renderPopularRoutes() {
        const container = document.getElementById('popularRoutesChips');
        if (!container) return;

        container.innerHTML = POPULAR_ROUTES.map(route => {
            const fromStation = STATIONS_DATA.find(s => s.code === route.from);
            const toStation = STATIONS_DATA.find(s => s.code === route.to);
            return `
                <button type="button" onclick="SearchModule.applyQuickRoute('${route.from}', '${route.to}')"
                        class="px-3 py-1.5 bg-slate-100 hover:bg-orange-50 hover:text-orange-600 border border-slate-200 hover:border-orange-300 rounded-xl text-xs font-semibold text-slate-700 transition">
                    ${route.label}
                </button>
            `;
        }).join('');
    },

    applyQuickRoute(fromCode, toCode) {
        const fromSt = STATIONS_DATA.find(s => s.code === fromCode);
        const toSt = STATIONS_DATA.find(s => s.code === toCode);

        const fromInput = document.getElementById('fromStationInput');
        const toInput = document.getElementById('toStationInput');

        if (fromInput && fromSt) fromInput.value = `${fromSt.code} - ${fromSt.name} (${fromSt.city})`;
        if (toInput && toSt) toInput.value = `${toSt.code} - ${toSt.name} (${toSt.city})`;

        Toast.info(`Route set: ${fromCode} ➔ ${toCode}`);
    },

    bindEvents() {
        const form = document.getElementById('trainSearchForm');
        if (form) {
            form.addEventListener('submit', (e) => this.handleSearchSubmit(e));
        }
    },

    handleSearchSubmit(e) {
        e.preventDefault();

        const fromVal = document.getElementById('fromStationInput').value.trim();
        const toVal = document.getElementById('toStationInput').value.trim();
        const dateVal = document.getElementById('searchDepartureDate').value;
        const passengersVal = parseInt(document.getElementById('searchPassengers').value) || 1;
        const quotaVal = document.getElementById('searchQuota').value;

        if (!fromVal || !toVal || !dateVal) {
            Toast.error('Please enter from station, to station, and departure date.');
            return;
        }

        if (fromVal.toLowerCase() === toVal.toLowerCase()) {
            Toast.error('Origin and Destination stations cannot be identical.');
            return;
        }

        BookingModule.startBookingFlow({
            from: fromVal,
            to: toVal,
            date: dateVal,
            passengers: passengersVal,
            quota: quotaVal
        });
    }
};
