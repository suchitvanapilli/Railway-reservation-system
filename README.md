# 🚆 Railway Reservation System (Indian Railways Portal)

A modern, responsive, and feature-packed web application for train ticket booking, realistic berth allocation, live PNR tracking, train schedule explorer, and digital wallet management.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)

---

## 📋 System & Software Requirements

Before running or deploying the project, ensure you meet the following basic requirements:

### 🌐 Supported Web Browsers
- **Google Chrome** (v80 or higher)
- **Mozilla Firefox** (v75 or higher)
- **Microsoft Edge** (v80 or higher)
- **Apple Safari** (v13 or higher)
- **Opera** (v67 or higher)
- Any modern mobile browser (Chrome Android, Safari iOS)

### 💻 Environment Prerequisites
- **Zero Build Tools Required**: Runs directly via any browser (`file://` or HTTP server).
- **Web Storage API**: `localStorage` must be enabled in your browser settings (enabled by default).
- *(Optional)* **Node.js** v14+ or **Python** v3.6+ if you wish to host using a local development server.

> 📖 For an exhaustive technical specification of functional and non-functional requirements, see [**REQUIREMENTS.md**](REQUIREMENTS.md).

---

## 🌟 Key Features

- **🔐 10-Digit Mobile & Email Verification**:
  - Validates exact 10-digit Indian phone numbers and standard email formats.
  - Interactive 2-Factor Verification Modal with simulated 6-digit SMS OTP and 6-digit Email Verification codes.
- **🔍 Smart Station Autocomplete & Route Swapper**:
  - Database of **116+ major Indian Railway stations** with official station codes (`NDLS`, `MMCT`, `CSMT`, `HWH`, `MAS`, `SBC`, `PUNE`, `GHY`, `BSB`, etc.).
  - 1-Click station swap (`⇄`) and popular quick-route shortcuts.
- **🚆 Rich Train Catalog & Availability Matrix**:
  - Covers Vande Bharat, Rajdhani, Shatabdi, Duronto, Garib Rath, and Superfast expresses.
  - Dynamic availability status badges across travel classes (`1A`, `2A`, `3A`, `3E`, `SL`, `CC`, `EC`, `2S`) and quotas (General, Tatkal, Ladies, Senior Citizen).
- **💺 Realistic Coach & Berth Matrix**:
  - Interactive coach compartment layouts with Lower (LB), Middle (MB), Upper (UB), Side Lower (SL), and Side Upper (SU) berths.
  - One-click *⚡ Auto-Assign Best Berths* helper.
- **💳 Multi-Method Payment Gateway & Railway Wallet**:
  - UPI / QR Code scan, Credit/Debit Cards, Net Banking, and Railway Wallet.
  - Simulated bank 2FA OTP with 60-second timer.
- **🖨️ Printable Electronic Reservation Slip (ERS)**:
  - Official-style printable E-Ticket with QR code, security barcode, passenger manifest, and print-ready stylesheet.
- **❌ Ticket Cancellations & Instant Refunds**:
  - Automated refund calculation credited directly to the user's Railway Wallet.
- **🔍 Live PNR Status & Route Timetable**:
  - Live charting status tracker and full station-by-station train route schedule with platform numbers and halt times.
- **👥 Master Co-Passenger List & Profile Dashboard**:
  - Save frequent family & friends for 1-click booking autofill.

---

## 📁 Project Structure

```
railway-reservation-system/
├── index.html                    # Single, clean primary entry point
├── package.json                  # Project metadata and local preview scripts
├── README.md                     # Documentation and setup guide
├── REQUIREMENTS.md               # Detailed system & functional specifications
├── .gitignore                    # Git ignore file
├── LICENSE                       # MIT License
├── css/
│   └── styles.css                # Custom styles, animations, coach layout & print CSS
└── js/
    ├── app.js                    # Main application lifecycle orchestrator
    ├── data/
    │   ├── stations.js           # Deduplicated 116+ station database & presets
    │   └── trains.js             # Train schedules, classes, quotas & availability logic
    └── modules/
        ├── auth.js               # 10-digit mobile & email OTP verification + auth
        ├── booking.js            # 5-step booking wizard & compartment berth matrix
        ├── liveStatus.js         # Live train running delay tracker & route schedule
        ├── payment.js            # Payment gateway simulation & bank OTP modal
        ├── pnr.js                # Live PNR status enquiry module
        ├── profile.js            # Profile, Railway Wallet & master passenger list
        ├── search.js             # Station autocomplete & search handling
        ├── storage.js            # Backward-compatible localStorage service
        ├── tickets.js            # My Bookings, ERS e-ticket printing & cancellations
        └── toast.js              # Non-blocking toast notification system
```

---

## 🚀 Quick Start / How to Run

### Method 1: Direct in Browser (No installation needed)
Simply double click or open **`index.html`** in any modern web browser (Chrome, Edge, Firefox, Safari).

### Method 2: Local Static Server via Node.js
```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/railway-reservation-system.git

# Navigate to project directory
cd railway-reservation-system

# Start a local static server
npx serve .
# Or use python
python -m http.server 8000
```

Open your browser at `http://localhost:3000` or `http://localhost:8000`.

---

## 🔒 Data Persistence

This application utilizes browser `localStorage` for offline persistence:
- `railwayUsers`: Registered user accounts with verification status.
- `userBookings`: All booked train tickets and PNR details.
- `savedPassengers`: Master co-passenger directory.
- `railwayWallet`: User digital wallet balance for instant refunds.

---

## 🛠️ Tech Stack

- **Frontend**: HTML5, Vanilla JavaScript (ES6+ Modules)
- **Styling**: Tailwind CSS (CDN) + Custom CSS (`css/styles.css`)
- **Storage**: Browser LocalStorage API
- **Fonts**: Plus Jakarta Sans & JetBrains Mono (Google Fonts)

---

## 📜 License

This project is licensed under the [MIT License](LICENSE).
