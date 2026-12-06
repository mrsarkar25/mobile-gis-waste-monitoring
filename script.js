/* =====================================
   LOAD WASTE BINS FROM SUPABASE
===================================== */

async function loadBinsFromSupabase() {

    const { data, error } = await window.supabaseClient
        .from("bins")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Error loading bins:", error);
        alert("Unable to load waste bins: " + error.message);
        return;
    }

    // Convert Supabase records into the format used by the app
    bins = data.map(function(bin) {

        return {
            id: bin.id,
            name: bin.bin_name,
            area: bin.area || "",
            lat: Number(bin.latitude),
            lng: Number(bin.longitude),
            fill: Number(bin.fill_level)
        };

    });

    // Refresh map markers and sidebar
    displayBins();
    displayBinList();

    console.log("Waste bins loaded successfully:", bins);
}


/* =====================================
   2. INITIALIZE MAP
===================================== */

const map = L.map('map').setView([18.5204, 73.8567], 13);

// Add OpenStreetMap basemap
L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }
).addTo(map);

// Recalculate map size after the mobile layout loads
setTimeout(() => {
    map.invalidateSize();
}, 300);




/* =====================================
   RESTRICT MAP TO INDIA
===================================== */

// Approximate geographic boundary of India
let indiaBounds = L.latLngBounds(
    [6.5, 68.0],     // Southwest
    [37.5, 97.5]     // Northeast
);

// Restrict map movement to India
map.setMaxBounds(indiaBounds);

// Prevent excessive movement outside India
map.options.maxBoundsViscosity = 1.0;

// Minimum zoom level
map.setMinZoom(5);

// Maximum zoom level
map.setMaxZoom(19);


// =====================================
// INITIAL MAP VIEW - INDIA (ALL DEVICES)
// =====================================

// Centre coordinates of India
let indiaCenter = [22.5, 82.0];

// Display India centrally on mobile and desktop
map.setView(indiaCenter, 5);



// =====================================
// RESPONSIVE INITIAL MAP VIEW
// =====================================

if (window.innerWidth <= 768) {

    // Mobile: Open around Pune
    map.setView([18.5204, 73.8567], 12);

} else {

    // Desktop: Show full India
    map.fitBounds(indiaBounds);

}


/* =====================================
   DISPLAY LATITUDE AND LONGITUDE
===================================== */

// Create coordinate control
let coordinateControl = L.control({
    position: "bottomleft"
});

// Add coordinate display
coordinateControl.onAdd = function(map) {

    this.container = L.DomUtil.create(
        "div",
        "coordinate-display"
    );

    this.container.innerHTML = "Lat: -- | Long: --";

    return this.container;
};

// Add control to map
coordinateControl.addTo(map);


// =====================================
// UPDATE COORDINATES FUNCTION
// =====================================

function updateCoordinates(lat, lng) {

    coordinateControl.container.innerHTML =
        `Lat: ${lat.toFixed(6)} | Long: ${lng.toFixed(6)}`;

}


// Show coordinates immediately
let initialCenter = map.getCenter();

updateCoordinates(
    initialCenter.lat,
    initialCenter.lng
);


// Update coordinates when mouse moves (Desktop)
map.on("mousemove", function(event) {

    updateCoordinates(
        event.latlng.lat,
        event.latlng.lng
    );

});


// Update coordinates when user taps the map (Mobile)
map.on("click", function(event) {

    updateCoordinates(
        event.latlng.lat,
        event.latlng.lng
    );

});


// Update coordinates after map movement or zoom
map.on("moveend zoomend", function() {

    let center = map.getCenter();

    updateCoordinates(
        center.lat,
        center.lng
    );

});


// =====================================
// LAYER FOR WASTE BIN MARKERS
// =====================================

let binLayer = L.layerGroup().addTo(map);


// =====================================
// REFRESH MAP SIZE ON MOBILE
// =====================================

window.addEventListener("load", function() {

    setTimeout(function() {

        map.invalidateSize();

    }, 500);

});



/* =====================================
   3. DISPLAY WASTE BIN MARKERS
===================================== */

function displayBins() {

    // Remove previous markers

    binLayer.clearLayers();


    bins.forEach(function(bin) {

        // Marker color based on fill level

        let color = "green";

        if (bin.fill >= 80) {
            color = "red";
        }

        else if (bin.fill >= 50) {
            color = "orange";
        }


        // Create marker

        let marker = L.circleMarker(
            [bin.lat, bin.lng],
            {
                radius: 10,
                color: color,
                fillColor: color,
                fillOpacity: 0.9
            }
        );


        // Marker popup

        marker.bindPopup(`
            <b>${bin.name}</b><br>
            Area: ${bin.area}<br>
            Fill Level: ${bin.fill}%
        `);


        // Add marker to map

        marker.addTo(binLayer);

    });

}


/* =====================================
   4. DISPLAY BIN LIST
===================================== */

function displayBinList() {

    let binList = document.getElementById("binList");

    binList.innerHTML = "";


    bins.forEach(function(bin) {

        let status = "Empty";
        let statusClass = "empty";

        if (bin.fill >= 80) {

            status = "Full - Collect Now";
            statusClass = "full";

        }

        else if (bin.fill >= 50) {

            status = "Half Full";
            statusClass = "half-full";

        }


        // Create bin card

        let card = document.createElement("div");

        card.className = "bin-card";


        card.innerHTML = `

            <h4>${bin.name}</h4>

            <p>${bin.area} (${bin.lat}, ${bin.lng})</p>

            <div class="progress-bar">

                <div class="progress"
                     style="width:${bin.fill}%; background:${
                         bin.fill >= 80 ? 'red' :
                         bin.fill >= 50 ? 'orange' :
                         'green'
                     }">
                </div>

            </div>

            <div class="fill-text ${statusClass}">
                ${bin.fill}% - ${status}
            </div>

        `;


        // Zoom to bin when clicked

        card.addEventListener("click", function() {

            map.setView(
                [bin.lat, bin.lng],
                17
            );

        });


        binList.appendChild(card);

    });

}


/* =====================================
   5. MY GPS BUTTON
===================================== */

function getMyLocation() {

    if (!navigator.geolocation) {

        alert("GPS is not supported by your browser.");

        return;

    }

    navigator.geolocation.getCurrentPosition(

        function(position) {

            let lat = position.coords.latitude;
            let lng = position.coords.longitude;

            // Move map to current location

            map.setView(
                [lat, lng],
                17
            );

            // Show GPS marker

            L.marker([lat, lng])
                .addTo(map)
                .bindPopup("Your Current Location")
                .openPopup();

        },

        function(error) {

            alert("Unable to get your location. Please allow GPS access.");

        }

    );

}



/* =====================================
   OPEN ADD BIN FORM AND GET GPS
===================================== */

function openAddBin() {

    // Open the Add Bin form

    document.getElementById("addBinModal").style.display = "flex";

    // Clear previous coordinates

    document.getElementById("latitude").value = "";
    document.getElementById("longitude").value = "";

    // Check GPS support

    if (!navigator.geolocation) {

        alert("GPS is not supported by your browser.");

        return;

    }

    // Get current GPS location

    navigator.geolocation.getCurrentPosition(

        function(position) {

            // Get latitude and longitude

            let lat = position.coords.latitude;
            let lng = position.coords.longitude;

            // Automatically fill the fields

            document.getElementById("latitude").value =
                lat.toFixed(6);

            document.getElementById("longitude").value =
                lng.toFixed(6);

        },

        function(error) {

            alert(
                "Unable to get your GPS location. Please allow location access."
            );

        },

        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 0
        }

    );

}



/* =====================================
   7. CLOSE ADD BIN FORM
===================================== */

function closeAddBin() {

    document.getElementById("addBinModal").style.display = "none";

}



/* =====================================
   8. USE GPS FOR NEW BIN
===================================== */

function getBinGPS() {

    // Check GPS support

    if (!navigator.geolocation) {

        alert("GPS is not supported by your browser.");

        return;

    }

    // Get current GPS location

    navigator.geolocation.getCurrentPosition(

        function(position) {

            // Automatically update coordinates

            document.getElementById("latitude").value =
                position.coords.latitude.toFixed(6);

            document.getElementById("longitude").value =
                position.coords.longitude.toFixed(6);

        },

        function(error) {

            alert("Please allow location access.");

        },

        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 0
        }

    );

}



/* =====================================
   9. SELECT LOCATION BY CLICKING MAP
===================================== */

map.on("click", function(event) {

    // Automatically update latitude

    document.getElementById("latitude").value =
        event.latlng.lat.toFixed(6);

    // Automatically update longitude

    document.getElementById("longitude").value =
        event.latlng.lng.toFixed(6);

});



/* =====================================
   SAVE NEW WASTE BIN + PHOTO TO SUPABASE
===================================== */

async function saveBin() {

    const name = document.getElementById("binName").value.trim();
    const area = document.getElementById("binArea").value.trim();

    const lat = parseFloat(document.getElementById("latitude").value);
    const lng = parseFloat(document.getElementById("longitude").value);

    const fillInput = document.getElementById("fillLevel").value.trim();
    const photoFile = document.getElementById("binPhoto").files[0];

    // Check required fields
    if (name === "" || !Number.isFinite(lat) || !Number.isFinite(lng)) {
        alert("Please enter bin name and coordinates.");
        return;
    }

    // Check coordinate ranges
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        alert("Please enter valid latitude and longitude.");
        return;
    }

    // Check fill level
    if (fillInput === "") {
        alert("Please enter the bin fill level.");
        document.getElementById("fillLevel").focus();
        return;
    }

    const fill = Number(fillInput);

    if (!Number.isFinite(fill) || fill < 0 || fill > 100) {
        alert("Fill level must be between 0 and 100.");
        document.getElementById("fillLevel").focus();
        return;
    }

    // Check Supabase connection
    if (!window.supabaseClient) {
        alert("Supabase client is not initialized. Check index.html.");
        console.error("window.supabaseClient is undefined.");
        return;
    }

    try {

        let photoUrl = null;

        // Upload photo if selected
        if (photoFile) {

            const fileExtension =
                photoFile.name.split(".").pop()?.toLowerCase() || "jpg";

            const filePath =
                `bin-${Date.now()}-${crypto.randomUUID()}.${fileExtension}`;

            const { error: uploadError } = await window.supabaseClient
                .storage
                .from("bin-photos")
                .upload(filePath, photoFile, {
                    contentType: photoFile.type,
                    upsert: false
                });

            if (uploadError) {
                console.error("Photo upload error:", uploadError);
                alert("Photo upload failed: " + uploadError.message);
                return;
            }

            // Get public photo URL
            const { data: urlData } = window.supabaseClient
                .storage
                .from("bin-photos")
                .getPublicUrl(filePath);

            photoUrl = urlData.publicUrl;
        }

        // Insert bin details into Supabase
        const { data, error } = await window.supabaseClient
            .from("bins")
            .insert([{
                bin_name: name,
                area: area,
                latitude: lat,
                longitude: lng,
                fill_level: fill,
                photo_url: photoUrl
            }])
            .select()
            .single();

        if (error) {
            console.error("Supabase save error:", error);
            alert("Could not save the bin: " + error.message);
            return;
        }

        console.log("Bin saved to Supabase:", data);

        // Create new bin object
        const newBin = {
            id: data.id,
            name: data.bin_name,
            area: data.area,
            lat: data.latitude,
            lng: data.longitude,
            fill: data.fill_level,
            photo_url: data.photo_url
        };

        bins.push(newBin);

        // Refresh map and bin list
        displayBins();
        displayBinList();

        // Zoom to newly added bin
        map.setView([lat, lng], 17);

        // Close modal
        closeAddBin();

        // Clear form fields
        document.getElementById("binName").value = "";
        document.getElementById("binArea").value = "";
        document.getElementById("latitude").value = "";
        document.getElementById("longitude").value = "";
        document.getElementById("fillLevel").value = "";
        document.getElementById("binPhoto").value = "";

        // Thank You Message
        alert(
            "🎉 Thank You for Your Contribution!\n\n" +
            "Your waste bin information has been successfully submitted.\n\n" +
            "Your contribution helps improve waste monitoring, " +
            "support efficient waste collection, and keep our communities cleaner.\n\n" +
            "Together, let's build a cleaner and smarter environment! 🌱"
        );

    } catch (err) {

        console.error("Save Bin failed:", err);

        alert("Save failed. Open F12 → Console to see the error.");

    }
}


/* =====================================
   11. SEARCH WASTE BINS
===================================== */

document.getElementById("searchBin")
    .addEventListener("input", function() {

        let searchText = this.value.toLowerCase();


        let filteredBins = bins.filter(function(bin) {

            return bin.name.toLowerCase().includes(searchText);

        });


        // Update list with search results

        let binList = document.getElementById("binList");

        binList.innerHTML = "";


        filteredBins.forEach(function(bin) {

            let card = document.createElement("div");

            card.className = "bin-card";


            card.innerHTML = `

                <h4>${bin.name}</h4>

                <p>${bin.area} (${bin.lat}, ${bin.lng})</p>

                <div class="fill-text">
                    ${bin.fill}% - Fill Level
                </div>

            `;


            card.addEventListener("click", function() {

                map.setView(
                    [bin.lat, bin.lng],
                    17
                );

            });


            binList.appendChild(card);

        });

    });


/* =====================================
   12. LOAD INITIAL DATA
===================================== */

loadBinsFromSupabase();




/* =====================================
   QR CODE FOR MOBILE ACCESS
===================================== */

function openQR() {
    document.getElementById("qrModal").style.display = "flex";

    // Fill the link field with the current website URL
    document.getElementById("qrLinkInput").value = window.location.href;

    // Generate QR code
    updateQR();
}

function updateQR() {
    const appURL = document.getElementById("qrLinkInput").value.trim();
    const qrContainer = document.getElementById("qrCode");

    if (!appURL) {
        alert("Please enter the website link.");
        return;
    }

    qrContainer.innerHTML = "";

    new QRCode(qrContainer, {
        text: appURL,
        width: 200,
        height: 200,
        colorDark: "#000000",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
    });
}

function closeQR() {
    document.getElementById("qrModal").style.display = "none";
}



// Automatically detect user's location when the app opens
window.addEventListener("load", function () {

    getMyLocation();

    setTimeout(function () {
        map.invalidateSize();
    }, 500);

});



// Open About window
function openAbout() {
    document.getElementById("aboutModal").style.display = "flex";
}

// Close About window
function closeAbout() {
    document.getElementById("aboutModal").style.display = "none";
}
