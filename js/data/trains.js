// ==========================================================================
// Railway Reservation System - Trains Database, Routes & Schedules
// ==========================================================================

const TRAIN_CLASSES = {
    "1A": { code: "1A", name: "AC First Class (1A)", surcharge: 1800, type: "sleeper", layout: "2A" },
    "2A": { code: "2A", name: "AC 2 Tier (2A)", surcharge: 1200, type: "sleeper", layout: "2A" },
    "3A": { code: "3A", name: "AC 3 Tier (3A)", surcharge: 650, type: "sleeper", layout: "3A" },
    "3E": { code: "3E", name: "AC 3 Economy (3E)", surcharge: 550, type: "sleeper", layout: "3A" },
    "SL": { code: "SL", name: "Sleeper Class (SL)", surcharge: 0, type: "sleeper", layout: "SL" },
    "EC": { code: "EC", name: "Exec. Chair Car (EC)", surcharge: 1100, type: "seater", layout: "CC" },
    "CC": { code: "CC", name: "AC Chair Car (CC)", surcharge: 450, type: "seater", layout: "CC" },
    "2S": { code: "2S", name: "Second Sitting (2S)", surcharge: -150, type: "seater", layout: "2S" }
};

const TRAIN_QUOTAS = [
    { code: "GN", name: "General (GN)", surcharge: 0 },
    { code: "TQ", name: "Tatkal (TQ)", surcharge: 250 },
    { code: "PT", name: "Premium Tatkal (PT)", surcharge: 500 },
    { code: "LD", name: "Ladies Quota (LD)", surcharge: 0 },
    { code: "SS", name: "Senior Citizen (SS)", surcharge: 0 },
    { code: "HP", name: "Divyangjan (HP)", surcharge: 0 }
];

const MEAL_OPTIONS = [
    { id: "none", name: "No Food", price: 0, icon: "🚫" },
    { id: "veg_standard", name: "Standard Veg Thali", price: 130, icon: "🥗" },
    { id: "nonveg_standard", name: "Standard Non-Veg Thali (Egg/Chicken)", price: 170, icon: "🍗" },
    { id: "jain_thali", name: "Jain Special Thali (No Onion/Garlic)", price: 140, icon: "🍱" },
    { id: "tea_snacks", name: "Evening Snacks & Tea/Coffee", price: 65, icon: "☕" }
];

const TRAINS_DATA = [
    {
        id: "22436",
        number: "22436",
        name: "Vande Bharat Express",
        type: "Vande Bharat",
        from: "NDLS",
        to: "BSB",
        fromCity: "New Delhi",
        toCity: "Varanasi",
        departure: "06:00",
        arrival: "14:00",
        duration: "8h 00m",
        distance: "759 km",
        speed: "95 km/h",
        baseFare: 1450,
        runningDays: ["Mon", "Tue", "Wed", "Fri", "Sat", "Sun"],
        pantry: true,
        classes: ["CC", "EC"],
        coaches: ["C1", "C2", "C3", "C4", "E1", "E2"],
        stops: [
            { station: "NDLS", name: "New Delhi", arr: "Start", dep: "06:00", halt: "-", day: 1, dist: 0, platform: "16" },
            { station: "CNB", name: "Kanpur Central", arr: "10:08", dep: "10:10", halt: "2m", day: 1, dist: 440, platform: "5" },
            { station: "PRYJ", name: "Prayagraj Junction", arr: "12:08", dep: "12:10", halt: "2m", day: 1, dist: 635, platform: "6" },
            { station: "BSB", name: "Varanasi Junction", arr: "14:00", dep: "End", halt: "-", day: 1, dist: 759, platform: "1" }
        ]
    },
    {
        id: "12952",
        number: "12952",
        name: "Mumbai Rajdhani Express",
        type: "Rajdhani",
        from: "NDLS",
        to: "MMCT",
        fromCity: "New Delhi",
        toCity: "Mumbai Central",
        departure: "16:55",
        arrival: "08:35",
        duration: "15h 40m",
        distance: "1384 km",
        speed: "88 km/h",
        baseFare: 1650,
        runningDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        pantry: true,
        classes: ["1A", "2A", "3A"],
        coaches: ["H1", "A1", "A2", "B1", "B2", "B3", "B4", "B5"],
        stops: [
            { station: "NDLS", name: "New Delhi", arr: "Start", dep: "16:55", halt: "-", day: 1, dist: 0, platform: "3" },
            { station: "KOTA", name: "Kota Junction", arr: "21:30", dep: "21:40", halt: "10m", day: 1, dist: 465, platform: "1" },
            { station: "RTM", name: "Ratlam Junction", arr: "00:50", dep: "00:53", halt: "3m", day: 2, dist: 732, platform: "4" },
            { station: "BRC", name: "Vadodara Junction", arr: "04:18", dep: "04:28", halt: "10m", day: 2, dist: 993, platform: "2" },
            { station: "ST", name: "Surat", arr: "05:53", dep: "05:58", halt: "5m", day: 2, dist: 1122, platform: "1" },
            { station: "BVI", name: "Borivali", arr: "07:58", dep: "08:00", halt: "2m", day: 2, dist: 1354, platform: "7" },
            { station: "MMCT", name: "Mumbai Central", arr: "08:35", dep: "End", halt: "-", day: 2, dist: 1384, platform: "1" }
        ]
    },
    {
        id: "12302",
        number: "12302",
        name: "Howrah Rajdhani Express",
        type: "Rajdhani",
        from: "NDLS",
        to: "HWH",
        fromCity: "New Delhi",
        toCity: "Howrah / Kolkata",
        departure: "16:50",
        arrival: "09:55",
        duration: "17h 05m",
        distance: "1451 km",
        speed: "85 km/h",
        baseFare: 1680,
        runningDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        pantry: true,
        classes: ["1A", "2A", "3A"],
        coaches: ["H1", "A1", "A2", "B1", "B2", "B3", "B4"],
        stops: [
            { station: "NDLS", name: "New Delhi", arr: "Start", dep: "16:50", halt: "-", day: 1, dist: 0, platform: "4" },
            { station: "CNB", name: "Kanpur Central", arr: "21:32", dep: "21:37", halt: "5m", day: 1, dist: 440, platform: "4" },
            { station: "PRYJ", name: "Prayagraj Junction", arr: "23:43", dep: "23:45", halt: "2m", day: 1, dist: 635, platform: "4" },
            { station: "DDU", name: "Pt. Deen Dayal Upadhyaya Jn", arr: "01:37", dep: "01:47", halt: "10m", day: 2, dist: 787, platform: "2" },
            { station: "GAYA", name: "Gaya Junction", arr: "03:58", dep: "04:01", halt: "3m", day: 2, dist: 992, platform: "1" },
            { station: "DHN", name: "Dhanbad Junction", arr: "06:33", dep: "06:38", halt: "5m", day: 2, dist: 1193, platform: "1" },
            { station: "ASN", name: "Asansol Junction", arr: "07:28", dep: "07:30", halt: "2m", day: 2, dist: 1251, platform: "5" },
            { station: "HWH", name: "Howrah Junction", arr: "09:55", dep: "End", halt: "-", day: 2, dist: 1451, platform: "8" }
        ]
    },
    {
        id: "12002",
        number: "12002",
        name: "Bhopal Shatabdi Express",
        type: "Shatabdi",
        from: "NDLS",
        to: "RKMP",
        fromCity: "New Delhi",
        toCity: "Bhopal / Rani Kamalapati",
        departure: "06:00",
        arrival: "14:40",
        duration: "8h 40m",
        distance: "707 km",
        speed: "81 km/h",
        baseFare: 980,
        runningDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        pantry: true,
        classes: ["CC", "EC"],
        coaches: ["C1", "C2", "C3", "C4", "C5", "E1"],
        stops: [
            { station: "NDLS", name: "New Delhi", arr: "Start", dep: "06:00", halt: "-", day: 1, dist: 0, platform: "1" },
            { station: "MTJ", name: "Mathura Junction", arr: "07:19", dep: "07:20", halt: "1m", day: 1, dist: 141, platform: "1" },
            { station: "AGC", name: "Agra Cantt", arr: "07:50", dep: "07:55", halt: "5m", day: 1, dist: 195, platform: "1" },
            { station: "GWL", name: "Gwalior Junction", arr: "09:23", dep: "09:28", halt: "5m", day: 1, dist: 313, platform: "1" },
            { station: "VGLJ", name: "Virangana Lakshmibai (Jhansi)", arr: "10:45", dep: "10:50", halt: "5m", day: 1, dist: 410, platform: "1" },
            { station: "BPL", name: "Bhopal Junction", arr: "14:07", dep: "14:12", halt: "5m", day: 1, dist: 701, platform: "1" },
            { station: "RKMP", name: "Rani Kamalapati", arr: "14:40", dep: "End", halt: "-", day: 1, dist: 707, platform: "1" }
        ]
    },
    {
        id: "12626",
        number: "12626",
        name: "Kerala Superfast Express",
        type: "Superfast",
        from: "NDLS",
        to: "TVC",
        fromCity: "New Delhi",
        toCity: "Trivandrum",
        departure: "20:10",
        arrival: "14:15",
        duration: "42h 05m",
        distance: "3032 km",
        speed: "72 km/h",
        baseFare: 840,
        runningDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        pantry: true,
        classes: ["2A", "3A", "3E", "SL", "2S"],
        coaches: ["A1", "B1", "B2", "B3", "S1", "S2", "S3", "S4", "S5", "S6"],
        stops: [
            { station: "NDLS", name: "New Delhi", arr: "Start", dep: "20:10", halt: "-", day: 1, dist: 0, platform: "5" },
            { station: "MTJ", name: "Mathura Junction", arr: "21:40", dep: "21:42", halt: "2m", day: 1, dist: 141, platform: "2" },
            { station: "AGC", name: "Agra Cantt", arr: "22:20", dep: "22:25", halt: "5m", day: 1, dist: 195, platform: "1" },
            { station: "GWL", name: "Gwalior Junction", arr: "00:05", dep: "00:08", halt: "3m", day: 2, dist: 313, platform: "1" },
            { station: "BPL", name: "Bhopal Junction", arr: "05:20", dep: "05:25", halt: "5m", day: 2, dist: 701, platform: "1" },
            { station: "NGP", name: "Nagpur Junction", arr: "11:45", dep: "11:50", halt: "5m", day: 2, dist: 1091, platform: "2" },
            { station: "BZA", name: "Vijayawada Junction", arr: "21:40", dep: "21:50", halt: "10m", day: 2, dist: 1756, platform: "7" },
            { station: "RU", name: "Renigunta Junction", arr: "04:10", dep: "04:15", halt: "5m", day: 3, dist: 2133, platform: "3" },
            { station: "CBE", name: "Coimbatore Junction", arr: "13:17", dep: "13:20", halt: "3m", day: 3, dist: 2596, platform: "3" },
            { station: "ERS", name: "Ernakulam Junction", arr: "17:55", dep: "18:00", halt: "5m", day: 3, dist: 2826, platform: "1" },
            { station: "TVC", name: "Thiruvananthapuram Central", arr: "22:15", dep: "End", halt: "-", day: 3, dist: 3032, platform: "2" }
        ]
    },
    {
        id: "12007",
        number: "12007",
        name: "Mysuru Shatabdi Express",
        type: "Shatabdi",
        from: "MAS",
        to: "MYS",
        fromCity: "Chennai",
        toCity: "Mysuru",
        departure: "06:00",
        arrival: "13:00",
        duration: "7h 00m",
        distance: "497 km",
        speed: "71 km/h",
        baseFare: 780,
        runningDays: ["Mon", "Tue", "Wed", "Fri", "Sat", "Sun"],
        pantry: true,
        classes: ["CC", "EC"],
        coaches: ["C1", "C2", "C3", "C4", "E1"],
        stops: [
            { station: "MAS", name: "MGR Chennai Central", arr: "Start", dep: "06:00", halt: "-", day: 1, dist: 0, platform: "2A" },
            { station: "KPD", name: "Katpadi Junction", arr: "07:38", dep: "07:40", halt: "2m", day: 1, dist: 130, platform: "1" },
            { station: "SBC", name: "KSR Bengaluru City", arr: "10:45", dep: "10:50", halt: "5m", day: 1, dist: 359, platform: "7" },
            { station: "MYS", name: "Mysuru Junction", arr: "13:00", dep: "End", halt: "-", day: 1, dist: 497, platform: "6" }
        ]
    },
    {
        id: "12123",
        number: "12123",
        name: "Deccan Queen Superfast",
        type: "Superfast",
        from: "CSMT",
        to: "PUNE",
        fromCity: "Mumbai",
        toCity: "Pune",
        departure: "17:10",
        arrival: "20:25",
        duration: "3h 15m",
        distance: "192 km",
        speed: "60 km/h",
        baseFare: 320,
        runningDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        pantry: true,
        classes: ["CC", "2S"],
        coaches: ["C1", "C2", "D1", "D2", "D3", "D4"],
        stops: [
            { station: "CSMT", name: "Chhatrapati Shivaji Maharaj Terminus", arr: "Start", dep: "17:10", halt: "-", day: 1, dist: 0, platform: "8" },
            { station: "KJT", name: "Karjat Junction", arr: "18:33", dep: "18:35", halt: "2m", day: 1, dist: 100, platform: "2" },
            { station: "LNL", name: "Lonavala", arr: "19:19", dep: "19:20", halt: "1m", day: 1, dist: 128, platform: "1" },
            { station: "SVJR", name: "Shivajinagar", arr: "20:09", dep: "20:10", halt: "1m", day: 1, dist: 190, platform: "2" },
            { station: "PUNE", name: "Pune Junction", arr: "20:25", dep: "End", halt: "-", day: 1, dist: 192, platform: "5" }
        ]
    },
    {
        id: "12051",
        number: "12051",
        name: "Jan Shatabdi Express",
        type: "Jan Shatabdi",
        from: "CSMT",
        to: "MAO",
        fromCity: "Mumbai",
        toCity: "Goa (Madgaon)",
        departure: "05:10",
        arrival: "14:10",
        duration: "9h 00m",
        distance: "581 km",
        speed: "64 km/h",
        baseFare: 540,
        runningDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        pantry: true,
        classes: ["CC", "2S"],
        coaches: ["C1", "C2", "C3", "D1", "D2", "D3", "D4"],
        stops: [
            { station: "CSMT", name: "Chhatrapati Shivaji Maharaj Terminus", arr: "Start", dep: "05:10", halt: "-", day: 1, dist: 0, platform: "11" },
            { station: "TNA", name: "Thane", arr: "05:43", dep: "05:45", halt: "2m", day: 1, dist: 34, platform: "7" },
            { station: "PNVL", name: "Panvel", arr: "06:23", dep: "06:25", halt: "2m", day: 1, dist: 69, platform: "7" },
            { station: "RN", name: "Ratnagiri", arr: "10:15", dep: "10:20", halt: "5m", day: 1, dist: 351, platform: "1" },
            { station: "THVM", name: "Thivim", arr: "13:00", dep: "13:02", halt: "2m", day: 1, dist: 534, platform: "1" },
            { station: "MAO", name: "Madgaon Junction", arr: "14:10", dep: "End", halt: "-", day: 1, dist: 581, platform: "2" }
        ]
    },
    {
        id: "12259",
        number: "12259",
        name: "Sealdah Bikaner AC Duronto",
        type: "Duronto",
        from: "SDAH",
        to: "BKN",
        fromCity: "Kolkata (Sealdah)",
        toCity: "Bikaner",
        departure: "17:00",
        arrival: "18:20",
        duration: "25h 20m",
        distance: "1914 km",
        speed: "75 km/h",
        baseFare: 1820,
        runningDays: ["Mon", "Wed", "Thu", "Sun"],
        pantry: true,
        classes: ["1A", "2A", "3A"],
        coaches: ["H1", "A1", "A2", "B1", "B2", "B3", "B4", "B5"],
        stops: [
            { station: "SDAH", name: "Sealdah", arr: "Start", dep: "17:00", halt: "-", day: 1, dist: 0, platform: "12" },
            { station: "DHN", name: "Dhanbad Junction", arr: "20:50", dep: "20:55", halt: "5m", day: 1, dist: 266, platform: "2" },
            { station: "DDU", name: "Pt. Deen Dayal Upadhyaya Jn", arr: "01:25", dep: "01:35", halt: "10m", day: 2, dist: 672, platform: "4" },
            { station: "CNB", name: "Kanpur Central", arr: "05:30", dep: "05:35", halt: "5m", day: 2, dist: 1018, platform: "2" },
            { station: "NDLS", name: "New Delhi", arr: "11:00", dep: "11:15", halt: "15m", day: 2, dist: 1458, platform: "3" },
            { station: "BKN", name: "Bikaner Junction", arr: "18:20", dep: "End", halt: "-", day: 2, dist: 1914, platform: "1" }
        ]
    },
    {
        id: "12909",
        number: "12909",
        name: "Garib Rath Express",
        type: "Garib Rath",
        from: "BDTS",
        to: "NZM",
        fromCity: "Mumbai (Bandra)",
        toCity: "Delhi (Nizamuddin)",
        departure: "17:30",
        arrival: "09:40",
        duration: "16h 10m",
        distance: "1367 km",
        speed: "84 km/h",
        baseFare: 890,
        runningDays: ["Tue", "Thu", "Sat"],
        pantry: false,
        classes: ["3A"],
        coaches: ["G1", "G2", "G3", "G4", "G5", "G6", "G7", "G8"],
        stops: [
            { station: "BDTS", name: "Bandra Terminus", arr: "Start", dep: "17:30", halt: "-", day: 1, dist: 0, platform: "2" },
            { station: "ST", name: "Surat", arr: "20:47", dep: "20:52", halt: "5m", day: 1, dist: 252, platform: "1" },
            { station: "BRC", name: "Vadodara Junction", arr: "22:19", dep: "22:29", halt: "10m", day: 1, dist: 381, platform: "2" },
            { station: "RTM", name: "Ratlam Junction", arr: "01:50", dep: "01:53", halt: "3m", day: 2, dist: 642, platform: "4" },
            { station: "KOTA", name: "Kota Junction", arr: "04:55", dep: "05:00", halt: "5m", day: 2, dist: 909, platform: "1" },
            { station: "NZM", name: "Hazrat Nizamuddin", arr: "09:40", dep: "End", halt: "-", day: 2, dist: 1367, platform: "6" }
        ]
    },
    {
        id: "12424",
        number: "12424",
        name: "Dibrugarh Rajdhani Express",
        type: "Rajdhani",
        from: "NDLS",
        to: "DBRG",
        fromCity: "New Delhi",
        toCity: "Dibrugarh (Assam)",
        departure: "16:20",
        arrival: "07:00",
        duration: "38h 40m",
        distance: "2441 km",
        speed: "63 km/h",
        baseFare: 2150,
        runningDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        pantry: true,
        classes: ["1A", "2A", "3A"],
        coaches: ["H1", "A1", "A2", "B1", "B2", "B3", "B4"],
        stops: [
            { station: "NDLS", name: "New Delhi", arr: "Start", dep: "16:20", halt: "-", day: 1, dist: 0, platform: "16" },
            { station: "CNB", name: "Kanpur Central", arr: "21:02", dep: "21:07", halt: "5m", day: 1, dist: 440, platform: "5" },
            { station: "DDU", name: "Pt. Deen Dayal Upadhyaya Jn", arr: "01:23", dep: "01:33", halt: "10m", day: 2, dist: 787, platform: "2" },
            { station: "PNBE", name: "Patna Junction", arr: "04:15", dep: "04:25", halt: "10m", day: 2, dist: 998, platform: "1" },
            { station: "NJP", name: "New Jalpaiguri", arr: "12:55", dep: "13:05", halt: "10m", day: 2, dist: 1485, platform: "1" },
            { station: "GHY", name: "Guwahati", arr: "19:20", dep: "19:35", halt: "15m", day: 2, dist: 1891, platform: "1" },
            { station: "DBRG", name: "Dibrugarh", arr: "07:00", dep: "End", halt: "-", day: 3, dist: 2441, platform: "1" }
        ]
    },
    {
        id: "12019",
        number: "12019",
        name: "Howrah Ranchi Shatabdi Express",
        type: "Shatabdi",
        from: "HWH",
        to: "RNC",
        fromCity: "Kolkata (Howrah)",
        toCity: "Ranchi",
        departure: "06:05",
        arrival: "13:15",
        duration: "7h 10m",
        distance: "421 km",
        speed: "59 km/h",
        baseFare: 740,
        runningDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        pantry: true,
        classes: ["CC", "EC"],
        coaches: ["C1", "C2", "C3", "E1"],
        stops: [
            { station: "HWH", name: "Howrah Junction", arr: "Start", dep: "06:05", halt: "-", day: 1, dist: 0, platform: "10" },
            { station: "KGP", name: "Kharagpur Junction", arr: "07:38", dep: "07:40", halt: "2m", day: 1, dist: 115, platform: "3" },
            { station: "TATA", name: "Tatanagar Junction", arr: "09:35", dep: "09:40", halt: "5m", day: 1, dist: 249, platform: "1" },
            { station: "MURI", name: "Muri Junction", arr: "11:40", dep: "11:42", halt: "2m", day: 1, dist: 354, platform: "2" },
            { station: "RNC", name: "Ranchi Junction", arr: "13:15", dep: "End", halt: "-", day: 1, dist: 421, platform: "1" }
        ]
    },
    {
        id: "20801",
        number: "20801",
        name: "Magadh Superfast Express",
        type: "Superfast",
        from: "IPR",
        to: "NDLS",
        fromCity: "Patna / Islampur",
        toCity: "New Delhi",
        departure: "17:30",
        arrival: "11:50",
        duration: "18h 20m",
        distance: "1065 km",
        speed: "58 km/h",
        baseFare: 620,
        runningDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        pantry: true,
        classes: ["1A", "2A", "3A", "SL", "2S"],
        coaches: ["H1", "A1", "B1", "B2", "S1", "S2", "S3", "S4", "S5", "S6"],
        stops: [
            { station: "PNBE", name: "Patna Junction", arr: "17:20", dep: "17:30", halt: "10m", day: 1, dist: 65, platform: "3" },
            { station: "DNR", name: "Danapur", arr: "17:50", dep: "17:52", halt: "2m", day: 1, dist: 75, platform: "3" },
            { station: "ARA", name: "Ara Junction", arr: "18:23", dep: "18:25", halt: "2m", day: 1, dist: 114, platform: "2" },
            { station: "BXR", name: "Buxar", arr: "19:15", dep: "19:17", halt: "2m", day: 1, dist: 183, platform: "2" },
            { station: "DDU", name: "Pt. Deen Dayal Upadhyaya Jn", arr: "21:54", dep: "22:04", halt: "10m", day: 1, dist: 277, platform: "4" },
            { station: "PRYJ", name: "Prayagraj Junction", arr: "01:15", dep: "01:20", halt: "5m", day: 2, dist: 429, platform: "2" },
            { station: "CNB", name: "Kanpur Central", arr: "03:40", dep: "03:45", halt: "5m", day: 2, dist: 624, platform: "2" },
            { station: "ALJN", name: "Aligarh Junction", arr: "07:50", dep: "07:52", halt: "2m", day: 2, dist: 933, platform: "3" },
            { station: "NDLS", name: "New Delhi", arr: "11:50", dep: "End", halt: "-", day: 2, dist: 1065, platform: "14" }
        ]
    }
];

// Dynamic Availability Generator
function getTrainAvailability(trainId, classCode, dateStr, quotaCode = "GN") {
    let hash = 0;
    const seed = `${trainId}-${classCode}-${dateStr}-${quotaCode}`;
    for (let i = 0; i < seed.length; i++) {
        hash = ((hash << 5) - hash) + seed.charCodeAt(i);
        hash |= 0;
    }
    const absHash = Math.abs(hash);
    const mod = absHash % 100;
    
    if (mod < 60) {
        const seats = 12 + (absHash % 48);
        return { status: "AVL", text: `AVL ${seats}`, seats: seats, type: "available", color: "green" };
    } else if (mod < 85) {
        const racCount = 4 + (absHash % 16);
        return { status: "RAC", text: `RAC ${racCount}`, seats: racCount, type: "rac", color: "yellow" };
    } else {
        const wlCount = 3 + (absHash % 25);
        return { status: "WL", text: `GNWL ${wlCount}`, seats: 0, type: "wl", color: "red" };
    }
}

// Live running delay generator
function getLiveTrainDelay(trainId) {
    const statuses = [
        { delayMin: 0, statusText: "Running On Time", badge: "bg-emerald-100 text-emerald-800", isLate: false },
        { delayMin: 12, statusText: "Delayed by 12 mins", badge: "bg-amber-100 text-amber-800", isLate: true },
        { delayMin: 28, statusText: "Delayed by 28 mins", badge: "bg-amber-100 text-amber-800", isLate: true },
        { delayMin: 45, statusText: "Delayed by 45 mins", badge: "bg-rose-100 text-rose-800", isLate: true },
        { delayMin: 0, statusText: "Right Time (Speed 110 km/h)", badge: "bg-emerald-100 text-emerald-800", isLate: false }
    ];
    const index = Math.abs(parseInt(trainId.replace(/\D/g, '')) || 0) % statuses.length;
    return statuses[index];
}
