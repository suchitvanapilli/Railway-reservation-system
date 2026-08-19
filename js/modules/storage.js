// ==========================================================================
// Railway Reservation System - Storage Service
// ==========================================================================

const StorageService = {
    KEYS: {
        USERS: 'railwayUsers',
        BOOKINGS: 'userBookings',
        PASSENGERS: 'savedPassengers',
        CURRENT_USER: 'activeRailwayUser',
        WALLET: 'railwayWallet'
    },

    init() {
        if (!localStorage.getItem(this.KEYS.USERS)) {
            localStorage.setItem(this.KEYS.USERS, JSON.stringify([]));
        }

        if (!localStorage.getItem(this.KEYS.BOOKINGS)) {
            localStorage.setItem(this.KEYS.BOOKINGS, JSON.stringify({}));
        }

        if (!localStorage.getItem(this.KEYS.PASSENGERS)) {
            localStorage.setItem(this.KEYS.PASSENGERS, JSON.stringify([]));
        }
    },

    // User Operations
    getUsers() {
        return JSON.parse(localStorage.getItem(this.KEYS.USERS) || '[]');
    },

    saveUser(user) {
        const users = this.getUsers();
        users.push(user);
        localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));
        return user;
    },

    findUserByEmail(email) {
        const users = this.getUsers();
        return users.find(u => u.email.toLowerCase() === email.toLowerCase());
    },

    findUserByPhone(phone) {
        const users = this.getUsers();
        return users.find(u => u.phone === phone);
    },

    getCurrentUser() {
        const userJson = localStorage.getItem(this.KEYS.CURRENT_USER);
        return userJson ? JSON.parse(userJson) : null;
    },

    setCurrentUser(user) {
        if (user) {
            localStorage.setItem(this.KEYS.CURRENT_USER, JSON.stringify(user));
        } else {
            localStorage.removeItem(this.KEYS.CURRENT_USER);
        }
    },

    updateUserProfile(userId, updatedData) {
        const users = this.getUsers();
        const index = users.findIndex(u => u.id === userId);
        if (index !== -1) {
            users[index] = { ...users[index], ...updatedData };
            localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));
            const currentUser = this.getCurrentUser();
            if (currentUser && currentUser.id === userId) {
                this.setCurrentUser(users[index]);
            }
            return users[index];
        }
        return null;
    },

    // Bookings Operations
    getAllBookings() {
        return JSON.parse(localStorage.getItem(this.KEYS.BOOKINGS) || '{}');
    },

    getUserBookings(userId) {
        const allBookings = this.getAllBookings();
        return allBookings[userId] || [];
    },

    saveBooking(userId, booking) {
        const allBookings = this.getAllBookings();
        if (!allBookings[userId]) {
            allBookings[userId] = [];
        }
        allBookings[userId].push(booking);
        localStorage.setItem(this.KEYS.BOOKINGS, JSON.stringify(allBookings));
        return booking;
    },

    updateBooking(userId, bookingId, updatedBooking) {
        const allBookings = this.getAllBookings();
        if (allBookings[userId]) {
            const index = allBookings[userId].findIndex(b => b.id === bookingId);
            if (index !== -1) {
                allBookings[userId][index] = { ...allBookings[userId][index], ...updatedBooking };
                localStorage.setItem(this.KEYS.BOOKINGS, JSON.stringify(allBookings));
                return allBookings[userId][index];
            }
        }
        return null;
    },

    findBookingByPnr(pnr) {
        const allBookings = this.getAllBookings();
        for (const userId in allBookings) {
            const booking = allBookings[userId].find(b => b.id.toUpperCase() === pnr.toUpperCase());
            if (booking) return booking;
        }
        return null;
    },

    // Passenger Master List Operations
    getSavedPassengers(userId) {
        const allPassengers = JSON.parse(localStorage.getItem(this.KEYS.PASSENGERS) || '[]');
        return allPassengers.filter(p => p.userId == userId);
    },

    savePassenger(passenger) {
        const allPassengers = JSON.parse(localStorage.getItem(this.KEYS.PASSENGERS) || '[]');
        allPassengers.push(passenger);
        localStorage.setItem(this.KEYS.PASSENGERS, JSON.stringify(allPassengers));
        return passenger;
    },

    deletePassenger(passengerId) {
        let allPassengers = JSON.parse(localStorage.getItem(this.KEYS.PASSENGERS) || '[]');
        allPassengers = allPassengers.filter(p => p.id != passengerId);
        localStorage.setItem(this.KEYS.PASSENGERS, JSON.stringify(allPassengers));
    },

    // Railway Wallet Operations
    getWalletBalance(userId) {
        const wallet = JSON.parse(localStorage.getItem(this.KEYS.WALLET) || '{}');
        return wallet[userId] !== undefined ? wallet[userId] : 0;
    },

    updateWalletBalance(userId, newBalance) {
        const wallet = JSON.parse(localStorage.getItem(this.KEYS.WALLET) || '{}');
        wallet[userId] = Math.max(0, newBalance);
        localStorage.setItem(this.KEYS.WALLET, JSON.stringify(wallet));
        return wallet[userId];
    }
};

StorageService.init();
