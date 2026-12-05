
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">



    <title>Smart Waste Monitoring - Mobile GIS</title>


    <!-- Leaflet CSS -->
    <link rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">


    <!-- Custom CSS -->
    <link rel="stylesheet" href="style.css">

</head>


<body>

    <!-- ================= HEADER ================= -->

    <header class="header">

        <div>
            <h2>Smart Waste Monitoring</h2>
            <p>India Waste Bin Tracking</p>
        </div>


        <div class="header-buttons">

            <button onclick="getMyLocation()">
                My Location
            </button>

            <button class="add-bin-btn" onclick="openAddBin()">
                + Add Bin
            </button>

            <button class="mobile-qr-btn" onclick="openQR()">
                Mobile QR
            </button>

            <!-- Only show on mobile -->
            <button class="about-btn" onclick="openAbout()">
                About
            </button>

        </div>

    </header>



<!-- ================= MAIN SECTION ================= -->

<main class="main-container">

<aside class="sidebar">

    <h3>Waste Bins</h3>

    <!-- Search -->
    <input
        type="text"
        id="searchBin"
        placeholder="Search bin name..."
    >

    <!-- Scrollable Bin List -->
    <div id="binList">
        <!-- Bin cards appear here -->
    </div>

    <!-- Fixed Bin Fill Index -->
    <div class="bin-index">
        <h3>Bin Fill Index</h3>

        <div class="index-item">
            <span class="index-color green"></span>
            <span>0–40% — Empty</span>
        </div>

        <div class="index-item">
            <span class="index-color orange"></span>
            <span>41–70% — Half Full</span>
        </div>

        <div class="index-item">
            <span class="index-color red"></span>
            <span>71–100% — Full - Collect Now</span>
        </div>
    </div>

</aside>

    <!-- MAP SECTION -->
    <section class="map-container">

        <div id="map"></div>

    </section>

</main>


    <!-- ================= FOOTER ================= -->

<footer class="footer">

    <p>
        © 2026 Smart Waste Monitoring - Mobile GIS
    </p>

    <p>
        Symbiosis Institute of Geoinformatics | Developed by Mihir Sarkar & Soubhik Saha
    </p>

</footer>



 <!-- ================= ADD BIN FORM ================= -->

<div id="addBinModal" class="modal">

    <div class="modal-content">

        <h2>Add New Waste Bin</h2>

        <!-- Bin Name -->
        <label for="binName">Bin Name</label>
        <input
            type="text"
            id="binName"
            placeholder="e.g. Kothrud Market Bin"
            required
        >

        <!-- Area -->
        <label for="binArea">Area / City</label>
        <input
            type="text"
            id="binArea"
            value="Pune"
        >

        <!-- Coordinates -->
        <div class="coordinate-container">

            <div>
                <label for="latitude">Latitude</label>
                <input
                    type="number"
                    id="latitude"
                    step="any"
                    required
                >
            </div>

            <div>
                <label for="longitude">Longitude</label>
                <input
                    type="number"
                    id="longitude"
                    step="any"
                    required
                >
            </div>

        </div>

        <!-- Fill Level: Mandatory -->
        <label for="fillLevel">Fill Level (%)</label>
        <input
            type="number"
            id="fillLevel"
            min="0"
            max="100"
            step="1"
            placeholder="Enter fill level (0–100)"
            required
        >

        <!-- Photograph -->
        <label for="binPhoto">Photograph</label>
        <input
            type="file"
            id="binPhoto"
            accept="image/*"
            capture="environment"
        >

        <!-- Form Buttons -->
        <div class="form-buttons">

            <button
                type="button"
                onclick="closeAddBin()"
            >
                Cancel
            </button>

            <button
                type="button"
                class="add-button"
                onclick="saveBin()"
            >
                Save Bin
            </button>

        </div>

    </div>

</div>



<!-- ================= JAVASCRIPT ================= -->

<!-- Leaflet JavaScript -->
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>

<!-- QR Code Library -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>


<!-- ================= QR CODE MODAL ================= -->

<div id="qrModal" class="modal">
    <div class="modal-content qr-content">

        <div class="qr-header">
            <h2>Open on Mobile</h2>
        </div>

        <p>Scan this QR code with your phone camera:</p>

        <div id="qrCode"></div>

        <label for="qrLinkInput">
            <strong>Link for phone</strong>
            <br>
            <small>
                If the link shows YOUR-PC-IP, enter your PC's Wi-Fi IP
                from ipconfig.
            </small>
        </label>

        <input
            type="text"
            id="qrLinkInput"
            value=""
            placeholder="Enter your mobile-accessible app link"
        >

        <button class="update-qr-btn" onclick="updateQR()">
            Update QR
        </button>

        <button class="close-qr-btn" onclick="closeQR()">
            Close
        </button>

    </div>
</div>


<!-- ================= ABOUT PROJECT MODAL ================= -->

<div id="aboutModal" class="modal">

    <div class="modal-content about-content">

        <div class="about-header">
            <h2>About Our Project</h2>
        </div>

        <div class="about-body">

            <h3>Smart Waste Monitoring</h3>

            <p>
                This project aims to develop a mobile-friendly
                GIS-based waste monitoring system for efficient
                tracking and management of public waste bins.
            </p>

            <h3>Project Objectives</h3>

            <ul>
                <li>Monitor waste bin locations using GPS.</li>
                <li>Track bin fill levels and identify overflowing bins.</li>
                <li>Allow users to submit bin details and photographs.</li>
                <li>Support efficient waste collection planning.</li>
            </ul>

            <h3>Benefits to Government</h3>

            <ul>
                <li>Improve municipal waste monitoring.</li>
                <li>Help prioritize bins requiring immediate collection.</li>
                <li>Reduce waste overflow and improve urban cleanliness.</li>
                <li>Support data-driven waste management decisions.</li>
            </ul>

            <h3>Developed By</h3>

            <p><strong>Mihir Sarkar & Soubhik Saha</strong></p>

            <p>
                Symbiosis Institute of Geoinformatics, Pune <br>
                MSc Geoinformatics [2025-2027]
            </p>

        </div>

        <button class="close-about-btn" onclick="closeAbout()">
            Close
        </button>

    </div>

</div>


<!-- Supabase JavaScript library -->
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>

<!-- Connect to Supabase -->
<script>
    const SUPABASE_URL = "https://njnafnjpfncwoihfzkle.supabase.co";
    const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_MheZmuqRPkh25HuRz1ahZw_gCIpVB80";

    window.supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );
</script>

<!-- Your app JavaScript must come AFTER Supabase initialization -->
<script src="script.js"></script>

</body>
</html>
