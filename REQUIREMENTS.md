# 📋 System & Project Requirements - Railway Reservation System

This document outlines the system, software, functional, and non-functional requirements for deploying, running, and contributing to the **Railway Reservation System**.

---

## 💻 1. System & Runtime Prerequisites

### 🌐 Supported Web Browsers
The application requires a modern browser supporting **HTML5**, **CSS3 (Grid/Flexbox)**, **JavaScript (ES6+)**, and the **Web Storage API (localStorage)**:

| Browser | Minimum Version | Recommended Version |
| :--- | :--- | :--- |
| **Google Chrome** | v80+ | Latest |
| **Mozilla Firefox** | v75+ | Latest |
| **Microsoft Edge** | v80+ | Latest |
| **Apple Safari** | v13+ | Latest |
| **Opera** | v67+ | Latest |
| **Mobile Browsers** (Chrome Android, Safari iOS) | Supported | Latest |

---

### ⚙️ Optional Local Server Tools
*Note: No installation is strictly required to run the project (you can open `index.html` directly). However, for development or hosting a local server, any of the following can be used:*

- **Node.js**: v14.0.0 or higher (for `npx serve` or npm scripts)
- **Python**: v3.6+ (for `python -m http.server`)
- **Live Server Extension**: For VS Code / Cursor IDE

---

## 🎯 2. Functional Requirements (FR)

### FR-1: User Authentication & Verification
- **FR-1.1**: User registration requires First Name, Last Name, Email, 10-digit Mobile Number, and Password.
- **FR-1.2**: Exact **10-digit numeric validation** for Indian mobile numbers (`^[6-9]\d{9}$`).
- **FR-1.3**: Standard email format validation regex.
- **FR-1.4**: Interactive **2-Factor Verification Modal** generating a simulated 6-digit SMS OTP and 6-digit Email Verification code with a 60-second countdown timer.
- **FR-1.5**: Account login with registered email/phone and password.
- **FR-1.6**: Session persistence across browser reloads using `localStorage`.

### FR-2: Station Search & Route Selection
- **FR-2.1**: Live station autocomplete supporting 116+ official Indian Railway stations by station code (`NDLS`, `MMCT`, `CSMT`, `HWH`, `MAS`, `SBC`, etc.), station name, and city.
- **FR-2.2**: 1-Click animated station swap button (`⇄`).
- **FR-2.3**: Preset popular route chips (Delhi ⇄ Mumbai, Delhi ⇄ Kolkata, Bengaluru ⇄ Chennai, etc.).
- **FR-2.4**: Quick departure date shortcuts (*Today*, *Tomorrow*, *+2 Days*).

### FR-3: Train Catalog & Class Availability
- **FR-3.1**: Display scheduled trains matching route (Vande Bharat, Rajdhani, Shatabdi, Duronto, Garib Rath, Superfast).
- **FR-3.2**: Multi-class dynamic availability cards (`1A`, `2A`, `3A`, `3E`, `SL`, `CC`, `EC`, `2S`) showing real-time badges (`AVL`, `RAC`, `GNWL`).
- **FR-3.3**: Quota selection (General, Tatkal, Premium Tatkal, Ladies, Senior Citizen, Divyangjan).

### FR-4: Passenger Details & e-Catering Choice
- **FR-4.1**: Multi-passenger entry with Name, Age, Gender, and Berth Preference.
- **FR-4.2**: 1-Click autofill from **Master Co-Passenger List**.
- **FR-4.3**: Optional food/e-catering meal selection (Standard Veg Thali, Non-Veg Thali, Jain Special Thali, Snacks & Tea/Coffee).

### FR-5: Interactive Coach & Berth Matrix Layout
- **FR-5.1**: Visual coach compartment selector (`Coach S1`, `S2`, `B1`, `B2`, `A1`, `C1`).
- **FR-5.2**: Realistic berth allocation: Lower Berth (LB), Middle Berth (MB), Upper Berth (UB), Side Lower (SL), Side Upper (SU).
- **FR-5.3**: Real-time state indicators: *Available (Green)*, *Selected (Orange)*, and *Occupied (Grey)*.
- **FR-5.4**: *⚡ Auto-Assign Best Berths* helper for consecutive seat allocation.

### FR-6: Payment Simulation & Verification
- **FR-6.1**: Multiple payment modes: UPI / QR Code scan, Credit / Debit Cards, Net Banking, and Railway Wallet.
- **FR-6.2**: Simulated Bank 2-Factor Authentication OTP modal with countdown timer.
- **FR-6.3**: Instant 1-click booking authorization when paying with Railway Wallet.

### FR-7: Printable E-Ticket (ERS) & Barcode Verification
- **FR-7.1**: Standard Indian Railway Electronic Reservation Slip (ERS) layout with QR code, security token barcode, passenger details, and fare breakdown.
- **FR-7.2**: Custom `@media print` CSS rules for clean 1-page paper or PDF printing.

### FR-8: My Bookings & Instant Wallet Refund Cancellation
- **FR-8.1**: Tabbed booking filters (*All*, *🟢 Upcoming Trips*, *✓ Completed*, *❌ Cancelled*).
- **FR-8.2**: Partial and full ticket cancellation with automated cancellation fee deductions.
- **FR-8.3**: Instant refund crediting to the user's digital **Railway Wallet**.

### FR-9: Live PNR Status & Route Timetable
- **FR-9.1**: 10-Digit PNR status tracker displaying charting status (*Chart Prepared*), coach, and current berth numbers.
- **FR-9.2**: Live train running delay tracker and complete station-by-station route timetable with platform numbers and halt durations.

### FR-10: User Profile & Master Passenger Directory
- **FR-10.1**: User profile information manager with verified contact badges.
- **FR-10.2**: Digital Railway Wallet balance top-up.
- **FR-10.3**: Master Co-Passenger List manager (Add/Delete frequent passengers).

---

## 🛡️ 3. Non-Functional Requirements (NFR)

- **Performance**: Instant client-side page transitions, zero network latency for searches and seat layout rendering.
- **Data Integrity**: 100% offline persistence using structured `localStorage` schemas without data loss.
- **Responsive Design**: Fully responsive across mobile smartphones, tablets, laptops, and desktop widescreen monitors using Tailwind CSS.
- **Accessibility & UX**: Clean typography, non-blocking toast alerts, interactive visual feedback, and color-coded status badges.
- **Zero Build Dependency**: Pure ES6+ modular JavaScript executable directly in-browser without bundlers (Webpack, Vite) required.
