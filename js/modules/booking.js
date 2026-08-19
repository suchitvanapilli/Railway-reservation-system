// ==========================================================================
// Railway Reservation System - Booking Flow & Coach Berth Matrix
// ==========================================================================

const BookingModule = {
    currentStep: 1,
    bookingData: {
        from: '',
        to: '',
        date: '',
        passengers: 1,
        quota: 'GN',
        selectedTrain: null,
        selectedClass: '3A',
        selectedCoach: 'B1',
        selectedSeats: [],
        passengersList: [],
        cateringCost: 0,
        fareSummary: {}
    },

    startBookingFlow(searchParams) {
        this.bookingData = {
            ...this.bookingData,
            ...searchParams,
            selectedTrain: null,
            selectedClass: '3A',
            selectedCoach: 'B1',
            selectedSeats: [],
            passengersList: [],
            cateringCost: 0
        };

        this.goToStep(2);
        this.renderAvailableTrains();
    },

    goToStep(stepNumber) {
        this.currentStep = stepNumber;
        this.updateStepUI();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    updateStepUI() {
        document.querySelectorAll('.booking-step-pane').forEach(el => el.classList.add('hidden'));
        const activePane = document.getElementById(`bookingStep${this.currentStep}`);
        if (activePane) {
            activePane.classList.remove('hidden');
        }

        document.querySelectorAll('.step-item').forEach((item, index) => {
            const step = index + 1;
            item.classList.remove('active', 'completed', 'inactive');
            if (step < this.currentStep) {
                item.classList.add('completed');
            } else if (step === this.currentStep) {
                item.classList.add('active');
            } else {
                item.classList.add('inactive');
            }
        });
    },

    // -------------------------------------------------------------
    // Step 2: Render Available Trains
    // -------------------------------------------------------------
    renderAvailableTrains() {
        const container = document.getElementById('trainsResultsList');
        const headerInfo = document.getElementById('trainsSearchHeaderInfo');
        if (!container) return;

        if (headerInfo) {
            const formattedDate = new Date(this.bookingData.date).toLocaleDateString('en-IN', {
                weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
            });
            headerInfo.innerHTML = `
                <div class="flex flex-wrap items-center justify-between gap-4 p-4 bg-orange-50 border border-orange-200 rounded-2xl mb-6">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center font-bold">
                            🚆
                        </div>
                        <div>
                            <div class="font-bold text-slate-900 text-base md:text-lg flex items-center gap-2">
                                <span>${this.bookingData.from.split('(')[0]}</span>
                                <span class="text-orange-600">➔</span>
                                <span>${this.bookingData.to.split('(')[0]}</span>
                            </div>
                            <div class="text-xs text-slate-600">
                                Date: <strong class="text-slate-900">${formattedDate}</strong> | Quota: <strong class="text-slate-900">${this.bookingData.quota}</strong> | Passengers: <strong class="text-slate-900">${this.bookingData.passengers}</strong>
                            </div>
                        </div>
                    </div>
                    <button onclick="BookingModule.goToStep(1)" class="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl shadow-sm transition">
                        Modify Search
                    </button>
                </div>
            `;
        }

        let matchedTrains = TRAINS_DATA;

        container.innerHTML = matchedTrains.map(train => {
            const runningDaysBadges = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(d => {
                const runs = train.runningDays.includes(d);
                return `<span class="text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${runs ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-400'}">${d}</span>`;
            }).join('');

            const liveDelay = getLiveTrainDelay(train.id);

            const classesHtml = train.classes.map(clsCode => {
                const classMeta = TRAIN_CLASSES[clsCode];
                const avail = getTrainAvailability(train.id, clsCode, this.bookingData.date, this.bookingData.quota);
                const fare = train.baseFare + classMeta.surcharge;

                let availBadgeClass = 'badge-available';
                if (avail.type === 'rac') availBadgeClass = 'badge-rac';
                if (avail.type === 'wl') availBadgeClass = 'badge-wl';

                return `
                    <div onclick="BookingModule.selectTrainAndClass('${train.id}', '${clsCode}')"
                         class="cursor-pointer border-2 border-slate-200 hover:border-orange-500 rounded-2xl p-3 bg-white hover:bg-orange-50/50 transition-all flex flex-col justify-between shadow-sm">
                        <div class="flex items-center justify-between mb-1">
                            <span class="font-bold text-slate-900 text-sm">${clsCode}</span>
                            <span class="font-bold text-orange-600 text-sm">₹${fare}</span>
                        </div>
                        <div class="text-[11px] text-slate-500 truncate mb-2">${classMeta.name}</div>
                        <div class="px-2 py-1 rounded text-xs font-bold text-center ${availBadgeClass}">
                            ${avail.text}
                        </div>
                    </div>
                `;
            }).join('');

            return `
                <div class="bg-white rounded-3xl border border-slate-200 p-5 md:p-6 booking-card shadow-sm">
                    <div class="flex flex-col lg:flex-row lg:items-center justify-between pb-4 border-b border-slate-100 gap-4">
                        <div>
                            <div class="flex items-center gap-3 mb-1">
                                <h3 class="text-lg font-bold text-slate-900">${train.name}</h3>
                                <span class="bg-orange-100 text-orange-800 text-xs font-mono font-bold px-2 py-0.5 rounded-full">#${train.number}</span>
                                <span class="bg-slate-100 text-slate-700 text-xs px-2 py-0.5 rounded-md font-medium">${train.type}</span>
                            </div>
                            <div class="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                                <span>Runs on: <span class="inline-flex gap-1 ml-1">${runningDaysBadges}</span></span>
                                <span>Pantry: <strong class="${train.pantry ? 'text-emerald-600' : 'text-slate-400'}">${train.pantry ? '✓ Available' : '✗ Not Available'}</strong></span>
                                <span class="px-2 py-0.5 rounded text-xs font-semibold ${liveDelay.badge}">${liveDelay.statusText}</span>
                            </div>
                        </div>
                        <div class="flex items-center gap-2">
                            <button onclick="LiveStatusModule.openTrainScheduleModal('${train.id}')" class="text-xs font-semibold text-blue-600 hover:text-blue-800 bg-blue-50 px-3 py-1.5 rounded-xl border border-blue-200 transition">
                                🕒 View Route & Schedule
                            </button>
                        </div>
                    </div>

                    <!-- Timings & Route -->
                    <div class="grid grid-cols-3 items-center py-4 my-2 text-center bg-slate-50/80 rounded-2xl px-4">
                        <div class="text-left">
                            <div class="text-xl font-bold text-slate-900">${train.departure}</div>
                            <div class="text-xs font-medium text-slate-700">${train.fromCity} (${train.from})</div>
                            <div class="text-[11px] text-slate-500">Platform ${train.stops[0]?.platform || '1'}</div>
                        </div>
                        <div>
                            <div class="text-xs text-slate-500 font-medium">${train.duration}</div>
                            <div class="relative flex items-center justify-center my-1">
                                <div class="w-full h-0.5 bg-slate-300"></div>
                                <span class="absolute bg-white px-2 text-xs text-orange-600 font-bold">➔</span>
                            </div>
                            <div class="text-[10px] text-slate-400 font-mono">${train.distance}</div>
                        </div>
                        <div class="text-right">
                            <div class="text-xl font-bold text-slate-900">${train.arrival}</div>
                            <div class="text-xs font-medium text-slate-700">${train.toCity} (${train.to})</div>
                            <div class="text-[11px] text-slate-500">Platform ${train.stops[train.stops.length - 1]?.platform || '1'}</div>
                        </div>
                    </div>

                    <!-- Available Classes Matrix -->
                    <div class="mt-4">
                        <div class="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Select Class & Availability</div>
                        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                            ${classesHtml}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    },

    selectTrainAndClass(trainId, classCode) {
        const train = TRAINS_DATA.find(t => t.id === trainId);
        if (!train) return;

        this.bookingData.selectedTrain = train;
        this.bookingData.selectedClass = classCode;
        this.bookingData.selectedCoach = train.coaches[0] || 'B1';

        Toast.success(`Selected ${train.name} (${classCode})`);
        this.goToStep(3);
        this.renderPassengerForms();
    },

    // -------------------------------------------------------------
    // Step 3: Passenger Management & Meals
    // -------------------------------------------------------------
    renderPassengerForms() {
        const container = document.getElementById('passengersInputContainer');
        const savedContainer = document.getElementById('savedPassengersQuickSelect');
        const currentUser = AuthService.currentUser;

        if (!container) return;

        // Render Saved Frequent Passengers
        if (savedContainer && currentUser) {
            const saved = StorageService.getSavedPassengers(currentUser.id);
            if (saved.length > 0) {
                savedContainer.innerHTML = `
                    <div class="mb-6 p-4 bg-blue-50/70 border border-blue-200 rounded-2xl">
                        <div class="text-xs font-bold text-blue-900 uppercase tracking-wider mb-2 flex items-center justify-between">
                            <span>⚡ Quick Add from Master Passenger List</span>
                            <span class="text-[11px] text-blue-700 font-normal">Click to add to trip</span>
                        </div>
                        <div class="flex flex-wrap gap-2">
                            ${saved.map(p => `
                                <button type="button" onclick="BookingModule.addSavedPassengerToTrip('${p.id}')"
                                        class="px-3 py-1.5 bg-white border border-blue-300 hover:border-blue-500 rounded-xl text-xs font-medium text-slate-800 shadow-sm transition flex items-center gap-1.5">
                                    <span>+ ${p.name}</span>
                                    <span class="text-[10px] text-slate-500">(${p.age}y, ${p.gender})</span>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                `;
            } else {
                savedContainer.innerHTML = '';
            }
        }

        this.renderCurrentTripPassengers();
    },

    addSavedPassengerToTrip(savedId) {
        const currentUser = AuthService.currentUser;
        if (!currentUser) return;

        const savedList = StorageService.getSavedPassengers(currentUser.id);
        const item = savedList.find(p => p.id == savedId);

        if (!item) return;

        if (this.bookingData.passengersList.length >= this.bookingData.passengers) {
            Toast.warning(`You have reached the maximum limit of ${this.bookingData.passengers} passenger(s).`);
            return;
        }

        if (this.bookingData.passengersList.some(p => p.name.toLowerCase() === item.name.toLowerCase())) {
            Toast.warning('Passenger is already added.');
            return;
        }

        this.bookingData.passengersList.push({
            id: 'p_' + Date.now() + Math.random().toString(36).substr(2, 4),
            name: item.name,
            age: item.age,
            gender: item.gender,
            mobile: item.mobile || currentUser.phone || '',
            email: item.email || currentUser.email || '',
            berthPreference: 'none',
            meal: 'none'
        });

        Toast.success(`Added ${item.name}`);
        this.renderCurrentTripPassengers();
    },

    addNewPassengerRow() {
        if (this.bookingData.passengersList.length >= this.bookingData.passengers) {
            Toast.warning(`Maximum ${this.bookingData.passengers} passenger(s) allowed for this booking.`);
            return;
        }

        this.bookingData.passengersList.push({
            id: 'p_' + Date.now() + Math.random().toString(36).substr(2, 4),
            name: '',
            age: '',
            gender: 'male',
            mobile: AuthService.currentUser?.phone || '',
            email: AuthService.currentUser?.email || '',
            berthPreference: 'none',
            meal: 'none'
        });

        this.renderCurrentTripPassengers();
    },

    removePassengerRow(index) {
        this.bookingData.passengersList.splice(index, 1);
        this.renderCurrentTripPassengers();
    },

    renderCurrentTripPassengers() {
        const container = document.getElementById('passengersInputContainer');
        if (!container) return;

        if (this.bookingData.passengersList.length === 0) {
            this.addNewPassengerRow();
            return;
        }

        container.innerHTML = this.bookingData.passengersList.map((passenger, index) => {
            return `
                <div class="p-5 bg-slate-50 border border-slate-200 rounded-2xl mb-4 relative" id="passengerCard_${index}">
                    <div class="flex items-center justify-between mb-3">
                        <span class="text-sm font-bold text-slate-800 flex items-center gap-2">
                            <span class="w-6 h-6 rounded-full bg-orange-600 text-white text-xs flex items-center justify-center font-mono">${index + 1}</span>
                            Passenger ${index + 1}
                        </span>
                        ${this.bookingData.passengersList.length > 1 ? `
                            <button type="button" onclick="BookingModule.removePassengerRow(${index})" class="text-xs text-red-600 hover:text-red-800 font-semibold">
                                Remove
                            </button>
                        ` : ''}
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                            <input type="text" value="${passenger.name}" oninput="BookingModule.updatePassengerField(${index}, 'name', this.value)"
                                   placeholder="Full name as per Govt. ID" required
                                   class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent">
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Age *</label>
                            <input type="number" min="1" max="120" value="${passenger.age}" oninput="BookingModule.updatePassengerField(${index}, 'age', this.value)"
                                   placeholder="Age" required
                                   class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent">
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Gender *</label>
                            <select onchange="BookingModule.updatePassengerField(${index}, 'gender', this.value)"
                                    class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent">
                                <option value="male" ${passenger.gender === 'male' ? 'selected' : ''}>Male</option>
                                <option value="female" ${passenger.gender === 'female' ? 'selected' : ''}>Female</option>
                                <option value="transgender" ${passenger.gender === 'transgender' ? 'selected' : ''}>Transgender</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Berth Preference</label>
                            <select onchange="BookingModule.updatePassengerField(${index}, 'berthPreference', this.value)"
                                    class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent">
                                <option value="none" ${passenger.berthPreference === 'none' ? 'selected' : ''}>No Preference</option>
                                <option value="LB" ${passenger.berthPreference === 'LB' ? 'selected' : ''}>Lower Berth (LB)</option>
                                <option value="MB" ${passenger.berthPreference === 'MB' ? 'selected' : ''}>Middle Berth (MB)</option>
                                <option value="UB" ${passenger.berthPreference === 'UB' ? 'selected' : ''}>Upper Berth (UB)</option>
                                <option value="SL" ${passenger.berthPreference === 'SL' ? 'selected' : ''}>Side Lower (SL)</option>
                                <option value="SU" ${passenger.berthPreference === 'SU' ? 'selected' : ''}>Side Upper (SU)</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">Food / e-Catering Choice</label>
                            <select onchange="BookingModule.updatePassengerField(${index}, 'meal', this.value)"
                                    class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent">
                                ${MEAL_OPTIONS.map(m => `
                                    <option value="${m.id}" ${passenger.meal === m.id ? 'selected' : ''}>
                                        ${m.icon} ${m.name} ${m.price > 0 ? '(+₹' + m.price + ')' : ''}
                                    </option>
                                `).join('')}
                            </select>
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-1">10-Digit Mobile</label>
                            <input type="tel" maxlength="10" value="${passenger.mobile}" oninput="BookingModule.updatePassengerField(${index}, 'mobile', this.value)"
                                   placeholder="10-digit mobile"
                                   class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent">
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        const addMoreBtn = document.getElementById('addPassengerBtn');
        if (addMoreBtn) {
            addMoreBtn.style.display = this.bookingData.passengersList.length < this.bookingData.passengers ? 'inline-flex' : 'none';
        }
    },

    updatePassengerField(index, field, value) {
        if (this.bookingData.passengersList[index]) {
            this.bookingData.passengersList[index][field] = value;
        }
    },

    validateAndProceedToSeatSelection() {
        for (let i = 0; i < this.bookingData.passengersList.length; i++) {
            const p = this.bookingData.passengersList[i];
            if (!p.name.trim() || !p.age) {
                Toast.error(`Please complete name and age for Passenger ${i + 1}.`);
                return;
            }
        }

        // Calculate catering
        let totalCatering = 0;
        this.bookingData.passengersList.forEach(p => {
            const mealObj = MEAL_OPTIONS.find(m => m.id === p.meal);
            if (mealObj) totalCatering += mealObj.price;
        });
        this.bookingData.cateringCost = totalCatering;

        // Auto save to Master Passenger list
        const currentUser = AuthService.currentUser;
        if (currentUser) {
            this.bookingData.passengersList.forEach(p => {
                const saved = StorageService.getSavedPassengers(currentUser.id);
                if (!saved.some(s => s.name.toLowerCase() === p.name.toLowerCase())) {
                    StorageService.savePassenger({
                        id: 'p_' + Date.now() + Math.random().toString(36).substr(2, 4),
                        userId: currentUser.id,
                        name: p.name,
                        age: p.age,
                        gender: p.gender,
                        mobile: p.mobile,
                        email: p.email
                    });
                }
            });
        }

        this.goToStep(4);
        this.renderCoachMatrix();
    },

    // -------------------------------------------------------------
    // Step 4: Realistic Coach & Berth Matrix
    // -------------------------------------------------------------
    renderCoachMatrix() {
        const train = this.bookingData.selectedTrain;
        const selectedClass = this.bookingData.selectedClass;
        const classMeta = TRAIN_CLASSES[selectedClass] || TRAIN_CLASSES['3A'];

        const coachSelectorContainer = document.getElementById('coachSelectorTabs');
        const coachLayoutGrid = document.getElementById('coachLayoutGrid');
        const coachTitle = document.getElementById('currentCoachTitle');

        if (!coachSelectorContainer || !coachLayoutGrid) return;

        coachSelectorContainer.innerHTML = train.coaches.map(coach => `
            <button type="button" onclick="BookingModule.switchCoach('${coach}')"
                    class="px-4 py-2 rounded-xl text-xs font-bold transition-all ${this.bookingData.selectedCoach === coach ? 'bg-orange-600 text-white shadow-md' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}">
                Coach ${coach}
            </button>
        `).join('');

        if (coachTitle) {
            coachTitle.textContent = `Coach ${this.bookingData.selectedCoach} (${classMeta.name})`;
        }

        if (classMeta.type === 'seater') {
            this.renderChairCarLayout(coachLayoutGrid);
        } else if (selectedClass === '2A') {
            this.render2ACTierLayout(coachLayoutGrid);
        } else {
            this.render3ACAndSleeperLayout(coachLayoutGrid);
        }

        this.updateSeatSelectionSummary();
    },

    switchCoach(coachName) {
        this.bookingData.selectedCoach = coachName;
        this.renderCoachMatrix();
    },

    render3ACAndSleeperLayout(container) {
        container.innerHTML = '';
        const numBays = 6;
        const coach = this.bookingData.selectedCoach;
        let berthNum = 1;

        for (let b = 1; b <= numBays; b++) {
            const bayDiv = document.createElement('div');
            bayDiv.className = 'berth-bay flex flex-col md:flex-row items-center justify-between gap-4';

            const mainBayDiv = document.createElement('div');
            mainBayDiv.className = 'flex flex-col gap-2 w-full md:w-auto';

            const row1 = document.createElement('div');
            row1.className = 'flex items-center gap-2';
            row1.appendChild(this.createBerthButton(coach, berthNum++, 'LB', 'Lower Berth'));
            row1.appendChild(this.createBerthButton(coach, berthNum++, 'MB', 'Middle Berth'));
            row1.appendChild(this.createBerthButton(coach, berthNum++, 'UB', 'Upper Berth'));

            const row2 = document.createElement('div');
            row2.className = 'flex items-center gap-2';
            row2.appendChild(this.createBerthButton(coach, berthNum++, 'LB', 'Lower Berth'));
            row2.appendChild(this.createBerthButton(coach, berthNum++, 'MB', 'Middle Berth'));
            row2.appendChild(this.createBerthButton(coach, berthNum++, 'UB', 'Upper Berth'));

            mainBayDiv.appendChild(row1);
            mainBayDiv.appendChild(row2);

            const aisleDiv = document.createElement('div');
            aisleDiv.className = 'hidden md:flex flex-col items-center justify-center text-[10px] text-slate-400 font-mono tracking-widest uppercase';
            aisleDiv.innerHTML = `<span class="w-px h-12 bg-slate-300"></span><span>AISLE</span><span class="w-px h-12 bg-slate-300"></span>`;

            const sideBayDiv = document.createElement('div');
            sideBayDiv.className = 'flex items-center gap-2';
            sideBayDiv.appendChild(this.createBerthButton(coach, berthNum++, 'SL', 'Side Lower'));
            sideBayDiv.appendChild(this.createBerthButton(coach, berthNum++, 'SU', 'Side Upper'));

            bayDiv.appendChild(mainBayDiv);
            bayDiv.appendChild(aisleDiv);
            bayDiv.appendChild(sideBayDiv);
            container.appendChild(bayDiv);
        }
    },

    render2ACTierLayout(container) {
        container.innerHTML = '';
        const numBays = 6;
        const coach = this.bookingData.selectedCoach;
        let berthNum = 1;

        for (let b = 1; b <= numBays; b++) {
            const bayDiv = document.createElement('div');
            bayDiv.className = 'berth-bay flex flex-col md:flex-row items-center justify-between gap-4';

            const mainBayDiv = document.createElement('div');
            mainBayDiv.className = 'flex items-center gap-2';
            mainBayDiv.appendChild(this.createBerthButton(coach, berthNum++, 'LB', 'Lower Berth'));
            mainBayDiv.appendChild(this.createBerthButton(coach, berthNum++, 'UB', 'Upper Berth'));
            mainBayDiv.appendChild(this.createBerthButton(coach, berthNum++, 'LB', 'Lower Berth'));
            mainBayDiv.appendChild(this.createBerthButton(coach, berthNum++, 'UB', 'Upper Berth'));

            const sideBayDiv = document.createElement('div');
            sideBayDiv.className = 'flex items-center gap-2';
            sideBayDiv.appendChild(this.createBerthButton(coach, berthNum++, 'SL', 'Side Lower'));
            sideBayDiv.appendChild(this.createBerthButton(coach, berthNum++, 'SU', 'Side Upper'));

            bayDiv.appendChild(mainBayDiv);
            bayDiv.appendChild(sideBayDiv);
            container.appendChild(bayDiv);
        }
    },

    renderChairCarLayout(container) {
        container.innerHTML = '';
        const numRows = 10;
        const coach = this.bookingData.selectedCoach;
        let seatNum = 1;

        for (let r = 1; r <= numRows; r++) {
            const rowDiv = document.createElement('div');
            rowDiv.className = 'berth-bay flex items-center justify-between gap-2';

            const leftSide = document.createElement('div');
            leftSide.className = 'flex items-center gap-2';
            leftSide.appendChild(this.createBerthButton(coach, seatNum++, 'W', 'Window Seat'));
            leftSide.appendChild(this.createBerthButton(coach, seatNum++, 'M', 'Middle Seat'));
            leftSide.appendChild(this.createBerthButton(coach, seatNum++, 'A', 'Aisle Seat'));

            const aisle = document.createElement('div');
            aisle.className = 'w-6 text-[10px] text-slate-300 text-center font-mono';
            aisle.textContent = '||';

            const rightSide = document.createElement('div');
            rightSide.className = 'flex items-center gap-2';
            rightSide.appendChild(this.createBerthButton(coach, seatNum++, 'A', 'Aisle Seat'));
            rightSide.appendChild(this.createBerthButton(coach, seatNum++, 'W', 'Window Seat'));

            rowDiv.appendChild(leftSide);
            rowDiv.appendChild(aisle);
            rowDiv.appendChild(rightSide);
            container.appendChild(rowDiv);
        }
    },

    createBerthButton(coach, num, tag, description) {
        const seatId = `${coach}-${num} ${tag}`;
        const btn = document.createElement('div');

        const isOccupied = (num % 5 === 0 || num % 7 === 0);
        const isSelected = this.bookingData.selectedSeats.includes(seatId);

        let stateClass = 'available';
        if (isOccupied) stateClass = 'occupied';
        if (isSelected) stateClass = 'selected';

        btn.className = `berth-cell ${stateClass}`;
        btn.setAttribute('data-seat-id', seatId);
        btn.setAttribute('title', `${coach} - Berth ${num} (${description})`);

        btn.innerHTML = `
            <span>${num}</span>
            <span class="berth-tag">${tag}</span>
        `;

        if (!isOccupied) {
            btn.addEventListener('click', () => this.toggleSeatSelection(seatId));
        }

        return btn;
    },

    toggleSeatSelection(seatId) {
        const requiredCount = this.bookingData.passengersList.length;

        if (this.bookingData.selectedSeats.includes(seatId)) {
            this.bookingData.selectedSeats = this.bookingData.selectedSeats.filter(s => s !== seatId);
        } else {
            if (this.bookingData.selectedSeats.length >= requiredCount) {
                Toast.warning(`You have selected the required ${requiredCount} seat(s). Click Review & Confirm or deselect a seat.`);
                return;
            }
            this.bookingData.selectedSeats.push(seatId);
        }

        this.renderCoachMatrix();
    },

    autoAssignBerths() {
        const requiredCount = this.bookingData.passengersList.length;
        const coach = this.bookingData.selectedCoach;
        this.bookingData.selectedSeats = [];

        let current = 1;
        while (this.bookingData.selectedSeats.length < requiredCount && current <= 48) {
            const isOccupied = (current % 5 === 0 || current % 7 === 0);
            if (!isOccupied) {
                const tag = (current % 8 === 1 || current % 8 === 4) ? 'LB' : (current % 8 === 2 || current % 8 === 5) ? 'MB' : (current % 8 === 3 || current % 8 === 6) ? 'UB' : (current % 8 === 7) ? 'SL' : 'SU';
                this.bookingData.selectedSeats.push(`${coach}-${current} ${tag}`);
            }
            current++;
        }

        Toast.success('Best consecutive berths automatically assigned!');
        this.renderCoachMatrix();
    },

    updateSeatSelectionSummary() {
        const requiredCount = this.bookingData.passengersList.length;
        const selectedCount = this.bookingData.selectedSeats.length;

        const summaryText = document.getElementById('selectedSeatsSummaryText');
        const continueBtn = document.getElementById('proceedToReviewBtn');

        if (summaryText) {
            if (selectedCount === 0) {
                summaryText.innerHTML = `<span class="text-slate-500">Please select ${requiredCount} seat(s) on the coach map</span>`;
            } else {
                summaryText.innerHTML = `
                    <span class="font-bold text-slate-900">${this.bookingData.selectedSeats.join(', ')}</span>
                    <span class="text-xs text-orange-600 ml-2">(${selectedCount}/${requiredCount} selected)</span>
                `;
            }
        }

        if (continueBtn) {
            continueBtn.disabled = selectedCount !== requiredCount;
        }
    },

    // -------------------------------------------------------------
    // Step 5: Review Journey & Fare Breakdown
    // -------------------------------------------------------------
    proceedToReview() {
        if (this.bookingData.selectedSeats.length !== this.bookingData.passengersList.length) {
            Toast.error('Please select seats for all passengers before proceeding.');
            return;
        }

        this.bookingData.passengersList.forEach((p, idx) => {
            p.seat = this.bookingData.selectedSeats[idx] || 'RAC';
        });

        this.calculateCompleteFare();
        this.renderReviewPage();
        this.goToStep(5);
    },

    calculateCompleteFare() {
        const train = this.bookingData.selectedTrain;
        const classMeta = TRAIN_CLASSES[this.bookingData.selectedClass] || TRAIN_CLASSES['3A'];
        const numPassengers = this.bookingData.passengersList.length;

        const basePerPassenger = train.baseFare + classMeta.surcharge;
        const totalBaseFare = basePerPassenger * numPassengers;

        // Quota surcharge (Tatkal)
        const quotaMeta = TRAIN_QUOTAS.find(q => q.code === this.bookingData.quota);
        const quotaSurcharge = (quotaMeta?.surcharge || 0) * numPassengers;

        // Standard Reservation & Superfast Charges
        const reservationCharge = numPassengers * 40;
        const superfastCharge = numPassengers * 45;

        // Catering
        const cateringTotal = this.bookingData.cateringCost;

        // GST (5% on AC classes)
        const isAc = !['SL', '2S'].includes(this.bookingData.selectedClass);
        const gst = isAc ? Math.round((totalBaseFare + quotaSurcharge) * 0.05) : 0;

        // Convenience Fee
        const convenienceFee = 15;

        const grandTotal = totalBaseFare + quotaSurcharge + reservationCharge + superfastCharge + cateringTotal + gst + convenienceFee;

        this.bookingData.fareSummary = {
            basePerPassenger,
            totalBaseFare,
            quotaSurcharge,
            reservationCharge,
            superfastCharge,
            cateringTotal,
            gst,
            convenienceFee,
            grandTotal
        };
    },

    renderReviewPage() {
        const container = document.getElementById('reviewJourneyContainer');
        if (!container) return;

        const train = this.bookingData.selectedTrain;
        const fare = this.bookingData.fareSummary;
        const formattedDate = new Date(this.bookingData.date).toLocaleDateString('en-IN', {
            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
        });

        container.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <!-- Journey & Passenger Details -->
                <div class="lg:col-span-2 space-y-6">
                    <!-- Train Card -->
                    <div class="bg-gradient-to-br from-orange-50 to-amber-50/60 border border-orange-200 rounded-3xl p-6 shadow-sm">
                        <div class="flex items-center justify-between pb-4 border-b border-orange-200/80 mb-4">
                            <div>
                                <h3 class="text-xl font-bold text-slate-900">${train.name}</h3>
                                <div class="text-xs text-slate-600 font-mono">Train #${train.number} &bull; ${train.type}</div>
                            </div>
                            <div class="text-right">
                                <span class="px-3 py-1 bg-orange-600 text-white font-bold text-xs rounded-full uppercase">${this.bookingData.selectedClass} Class</span>
                                <div class="text-xs text-slate-600 mt-1 font-semibold">Quota: ${this.bookingData.quota}</div>
                            </div>
                        </div>

                        <div class="grid grid-cols-3 items-center text-center">
                            <div class="text-left">
                                <div class="text-lg font-bold text-slate-900">${train.departure}</div>
                                <div class="text-xs font-semibold text-slate-700">${this.bookingData.from}</div>
                                <div class="text-[11px] text-slate-500">${formattedDate}</div>
                            </div>
                            <div>
                                <div class="text-xs font-semibold text-orange-700">${train.duration}</div>
                                <div class="text-xs text-slate-400 font-mono">${train.distance}</div>
                            </div>
                            <div class="text-right">
                                <div class="text-lg font-bold text-slate-900">${train.arrival}</div>
                                <div class="text-xs font-semibold text-slate-700">${this.bookingData.to}</div>
                                <div class="text-[11px] text-slate-500">${formattedDate}</div>
                            </div>
                        </div>
                    </div>

                    <!-- Passenger Allocation Table -->
                    <div class="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                        <h4 class="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                            <span>👥 Passenger & Berth Allocation</span>
                        </h4>
                        <div class="space-y-3">
                            ${this.bookingData.passengersList.map((p, idx) => `
                                <div class="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                                    <div>
                                        <div class="font-bold text-slate-900 text-sm">${p.name}</div>
                                        <div class="text-xs text-slate-500">${p.age} Yrs &bull; ${p.gender.toUpperCase()} &bull; Food: ${p.meal}</div>
                                    </div>
                                    <div class="text-right">
                                        <span class="px-3 py-1 bg-emerald-100 text-emerald-800 font-bold text-xs rounded-xl font-mono">
                                            ${p.seat}
                                        </span>
                                        <div class="text-[10px] text-slate-500 mt-1">Confirmed (CNF)</div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>

                <!-- Fare Summary Sidebar -->
                <div class="lg:col-span-1">
                    <div class="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm sticky top-24">
                        <h4 class="text-base font-bold text-slate-900 mb-4 pb-3 border-b border-slate-100 flex items-center justify-between">
                            <span>Fare Summary</span>
                            <span class="text-xs font-normal text-slate-500">${this.bookingData.passengersList.length} Passenger(s)</span>
                        </h4>

                        <div class="space-y-2.5 text-xs text-slate-600 mb-6">
                            <div class="flex justify-between">
                                <span>Base Ticket Fare</span>
                                <span class="font-semibold text-slate-900">₹${fare.totalBaseFare}</span>
                            </div>
                            ${fare.quotaSurcharge > 0 ? `
                                <div class="flex justify-between">
                                    <span>Tatkal Quota Charge</span>
                                    <span class="font-semibold text-slate-900">₹${fare.quotaSurcharge}</span>
                                </div>
                            ` : ''}
                            <div class="flex justify-between">
                                <span>Reservation & Superfast Fee</span>
                                <span class="font-semibold text-slate-900">₹${fare.reservationCharge + fare.superfastCharge}</span>
                            </div>
                            ${fare.cateringTotal > 0 ? `
                                <div class="flex justify-between">
                                    <span>e-Catering Meals</span>
                                    <span class="font-semibold text-slate-900">₹${fare.cateringTotal}</span>
                                </div>
                            ` : ''}
                            ${fare.gst > 0 ? `
                                <div class="flex justify-between">
                                    <span>GST (5%)</span>
                                    <span class="font-semibold text-slate-900">₹${fare.gst}</span>
                                </div>
                            ` : ''}
                            <div class="flex justify-between">
                                <span>Reservation Convenience Fee</span>
                                <span class="font-semibold text-slate-900">₹${fare.convenienceFee}</span>
                            </div>

                            <div class="pt-3 border-t border-slate-200 flex justify-between items-center">
                                <span class="text-sm font-bold text-slate-900">Total Payable Amount</span>
                                <span class="text-xl font-extrabold text-orange-600">₹${fare.grandTotal.toLocaleString()}</span>
                            </div>
                        </div>

                        <button onclick="PaymentModule.openPaymentModal()" class="w-full py-3.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm rounded-2xl shadow-lg transition-all pulse-glow flex items-center justify-center gap-2">
                            <span>Proceed to Pay ₹${fare.grandTotal.toLocaleString()}</span>
                            <span>➔</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
};
