let trips = JSON.parse(localStorage.getItem("trips")) || [];
const tripSelect = document.getElementById("tripSelect");
const locationForm = document.getElementById("locationForm");
const locationList = document.getElementById("locationList");
const locationPhoto = document.getElementById("locationPhoto");
const photoPreview = document.getElementById("photoPreview");
let selectedPhotos = [];
function loadTrips() {
    trips.forEach(function(trip, index) {
        const option = document.createElement("option");
        option.value = index;
        option.textContent = trip.destinations.join(" → ");
        tripSelect.appendChild(option);
    });
}
loadTrips();
locationPhoto.addEventListener("change", function() {
    const files = Array.from(locationPhoto.files);
    selectedPhotos = [];
    photoPreview.innerHTML = "";
    if (files.length === 0) {
        return;
    }
    for (const file of files) {
        if (!file.type.startsWith("image/")) {
            alert("Please select only image files.");
            locationPhoto.value = "";
            selectedPhotos = [];
            photoPreview.innerHTML = "";
            return;
        }
    }
    let loadedPhotos = 0;
    files.forEach(function(file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            selectedPhotos.push(event.target.result);
            loadedPhotos++;
            if (loadedPhotos === files.length) {
                displayPhotoPreview();
            }
        };
        reader.readAsDataURL(file);
    });
});
function displayPhotoPreview() {
    photoPreview.innerHTML = "";
    selectedPhotos.forEach(function(photo, index) {
        const preview = document.createElement("div");
        preview.className = "preview-box";
        preview.innerHTML = `
            <img src="${photo}" alt="Memory preview">
            <p>Photo ${index + 1}</p>
        `;
        photoPreview.appendChild(preview);
    });
}
tripSelect.addEventListener("change", function() {
    const tripIndex = tripSelect.value;
    if (tripIndex === "") {
        locationList.innerHTML = `
            <div class="empty-expense">
                Select a trip to see locations.
            </div>
        `;
        return;
    }
    const trip = trips[tripIndex];
    displayLocations(trip);
});
locationForm.addEventListener("submit", function(event) {
    event.preventDefault();
    const tripIndex = tripSelect.value;
    if (tripIndex === "") {
        alert("Please select a trip first.");
        return;
    }
    const trip = trips[tripIndex];
    const name = document.getElementById("locationName").value.trim();
    const status = document.getElementById("locationStatus").value;
    const rating = Number(document.getElementById("locationRating").value);
    const note = document.getElementById("locationNote").value.trim();
    const location = {
        id: Date.now(),
        name: name,
        status: status,
        rating: rating,
        note: note,
        photos: selectedPhotos
    };
    if (!trip.locations) {
        trip.locations = [];
    }
    trip.locations.push(location);
    localStorage.setItem("trips", JSON.stringify(trips));
    locationForm.reset();
    selectedPhotos = [];
    photoPreview.innerHTML = "";
    displayLocations(trip);
    alert("Location added successfully!");
});
function displayLocations(trip) {
    locationList.innerHTML = "";
    if (!trip.locations || trip.locations.length === 0) {
        locationList.innerHTML = `
            <div class="empty-expense">
                No locations added yet.
            </div>
        `;
        return;
    }
    trip.locations.forEach(function(location) {
        const locationDiv = document.createElement("div");
        locationDiv.className = "location-item";
        const stars = "⭐".repeat(location.rating);
        let statusClass = "location-planned";
        if (location.status === "Visited") {
            statusClass = "location-visited";
        }
        let photoHTML = "";
        let photos = [];
        if (location.photos && Array.isArray(location.photos)) {
            photos = location.photos;
        } else if (location.photo) {
            photos = [location.photo];
        }
        if (photos.length > 0) {
            photoHTML = `
                <div class="memory-photos">
            `;
            photos.forEach(function(photo, index) {
                photoHTML += `
                    <div class="memory-photo">
                        <img src="${photo}" alt="${location.name} memory ${index + 1}">
                    </div>
                `;
            });
            photoHTML += `
                </div>
            `;
        }
        locationDiv.innerHTML = `
            <div class="location-icon">📍</div>
            <div class="location-info">
                <h3>${location.name}</h3>
                <div class="location-rating">${stars}</div>
                ${location.note ? `<p>${location.note}</p>` : ""}
                ${photoHTML}
            </div>
            <div class="location-status ${statusClass}">
                ${location.status === "Visited" ? "✓ Visited" : "📌 Planned"}
            </div>
            <button class="delete-location" onclick="deleteLocation(${location.id})">✕</button>
        `;
        locationList.appendChild(locationDiv);
    });
}
function deleteLocation(locationId) {
    const tripIndex = tripSelect.value;
    if (tripIndex === "") {
        return;
    }
    const trip = trips[tripIndex];
    trip.locations = trip.locations.filter(function(location) {
        return location.id !== locationId;
    });
    localStorage.setItem("trips", JSON.stringify(trips));
    displayLocations(trip);
}