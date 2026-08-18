let trips =
    JSON.parse(localStorage.getItem("trips")) || [];
const historyList =
    document.getElementById("historyList");
const historyTrips =
    document.getElementById("historyTrips");
const historyPlaces =
    document.getElementById("historyPlaces");
const historySpent =
    document.getElementById("historySpent");
const historySearch =
    document.getElementById("historySearch");
displaySummary();
displayHistory(trips);
function displaySummary() {
    historyTrips.textContent =
        trips.length;
    let places = 0;
    let spent = 0;
    trips.forEach(function (trip) {
        if (trip.destinations) {
            places +=
                trip.destinations.length;
        }
        if (trip.expenses) {
            trip.expenses.forEach(function (expense) {
                spent +=
                    Number(expense.amount);
            });
        }
    });
    historyPlaces.textContent =
        places;
    historySpent.textContent =
        "₹" +
        spent.toLocaleString("en-IN");
}
function displayHistory(list) {
    historyList.innerHTML = "";
    if (list.length === 0) {
        historyList.innerHTML = `
            <div class="history-empty">
                <div class="history-empty-icon">
                    🧳
                </div>
                <h3>
                    No trips found
                </h3>
                <p>
                    Your trips will appear here.
                </p>
                <br>
                <button
                    onclick="window.location.href='add-trip.html'"
                >
                    + Create Trip
                </button>
            </div>
        `;
        return;
    }
    const reversedTrips =
        [...list].reverse();
    reversedTrips.forEach(function (trip) {
        const originalIndex =
            trips.indexOf(trip);
        const card =
            document.createElement("div");
        card.className =
            "history-trip-card";
        const destinations =
            trip.destinations &&
            trip.destinations.length > 0
            ? trip.destinations.join(" → ")
            : "No destination";
        const spent =
            calculateExpense(trip);
        const budget =
            Number(trip.budget || 0);
        const remaining =
            budget - spent;
        const memberCount =
            trip.members
                ? trip.members.length
                : 0;
        const placeCount =
            trip.destinations
                ? trip.destinations.length
                : 0;
        card.innerHTML = `
            <div class="history-trip-icon">
                ✈️
            </div>
            <div class="history-trip-info">
                <h3>
                    ${destinations}
                </h3>
                <p>
                    📍 ${trip.source || "Unknown source"}
                    → ${destinations}
                </p>
                <div class="history-trip-details">
                    <span>
                        📅
                        ${formatDate(trip.startDate)}
                        -
                        ${formatDate(trip.endDate)}
                    </span>
                    <span>
                        👥
                        ${memberCount}
                        Members
                    </span>
                    <span>
                        📍
                        ${placeCount}
                        Places
                    </span>
                    <span>
                        💰
                        Budget ₹${budget.toLocaleString(
                            "en-IN"
                        )}
                    </span>
                    <span>
                        💸
                        Spent ₹${spent.toLocaleString(
                            "en-IN"
                        )}
                    </span>
                </div>
                <div class="history-budget">
                    <div>
                        <span>
                            Remaining
                        </span>
                        <strong>
                            ₹${remaining.toLocaleString(
                                "en-IN"
                            )}
                        </strong>
                    </div>
                    <div class="history-actions">
                        <button
                            class="history-view-button"
                            onclick="viewTrip(${originalIndex})"
                        >
                            View Details
                        </button>
                        <button
                            class="history-delete-button"
                            onclick="deleteTrip(${originalIndex})"
                        >
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        `;
        historyList.appendChild(card);
    });
}
function calculateExpense(trip) {
    if (
        !trip.expenses ||
        trip.expenses.length === 0
    ) {
        return 0;
    }
    let total = 0;
    trip.expenses.forEach(function (expense) {
        total +=
            Number(expense.amount);
    });
    return total;
}
function formatDate(dateString) {
    if (!dateString) {
        return "-";
    }
    const date =
        new Date(
            dateString + "T00:00:00"
        );
    return date.toLocaleDateString(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
}
historySearch.addEventListener(
    "input",
    function () {
        const search =
            historySearch.value
                .toLowerCase()
                .trim();
        if (search === "") {
            displayHistory(trips);
            return;
        }
        const filteredTrips =
            trips.filter(function (trip) {
                const destinations =
                    trip.destinations
                        ? trip.destinations.join(" ")
                        : "";
                const source =
                    trip.source || "";
                const members =
                    trip.members
                        ? trip.members
                            .map(function (member) {
                                return member.name;
                            })
                            .join(" ")
                        : "";
                const combinedText =
                    (
                        destinations +
                        " " +
                        source +
                        " " +
                        members
                    ).toLowerCase();
                return combinedText.includes(
                    search
                );
            });
        displayHistory(filteredTrips);
    }
);
function viewTrip(index) {
    localStorage.setItem(
        "selectedTrip",
        index
    );
    showTripDetails(
        trips[index]
    );
}
function showTripDetails(trip) {
    const destinations =
        trip.destinations
            ? trip.destinations.join(" → ")
            : "No destination";
    const spent =
        calculateExpense(trip);
    let memberHTML = "";
    if (trip.members) {
        trip.members.forEach(function (member) {
            memberHTML += `
                <div class="detail-member">
                    👤 ${member.name}
                </div>
            `;
        });
    }
    let expenseHTML = "";
    if (
        trip.expenses &&
        trip.expenses.length > 0
    ) {
        trip.expenses.forEach(function (expense) {
            expenseHTML += `
                <div class="detail-expense">
                    <span>
                        ${expense.category}
                        -
                        ${expense.description}
                    </span>
                    <strong>
                        ₹${Number(
                            expense.amount
                        ).toLocaleString(
                            "en-IN"
                        )}
                    </strong>
                </div>
            `;
        });
    }
    else {
        expenseHTML = `
            <p class="detail-empty">
                No expenses recorded.
            </p>
        `;
    }
    let locationHTML = "";
    if (
        trip.locations &&
        trip.locations.length > 0
    ) {
        trip.locations.forEach(
            function (location) {
                const stars =
                    "⭐".repeat(
                        Number(
                            location.rating || 0
                        )
                    );
                let photos = [];
                if (
                    location.photos &&
                    Array.isArray(location.photos)
                ) {
                    photos =
                        location.photos;
                }
                else if (location.photo) {
                    photos = [
                        location.photo
                    ];
                }
                let photosHTML = "";
                if (photos.length > 0) {
                    photosHTML = `
                        <div class="history-memory-photos">
                    `;
                    photos.forEach(
                        function (photo, photoIndex) {
                            photosHTML += `
                                <div
                                    class="history-memory-photo"
                                >
                                    <img
                                        src="${photo}"
                                        alt="${location.name} memory ${photoIndex + 1}"
                                    >
                                </div>
                            `;
                        }
                    );
                    photosHTML += `
                        </div>
                    `;
                }
                locationHTML += `
                    <div class="history-location-card">
                        <div class="history-location-header">
                            <div>
                                <h4>
                                    📍 ${location.name}
                                </h4>
                                <div
                                    class="history-location-rating"
                                >
                                    ${stars}
                                </div>
                            </div>
                            <span
                                class="history-location-status"
                            >
                                ${
                                    location.status === "Visited"
                                    ? "✓ Visited"
                                    : "📌 Planned"
                                }
                            </span>
                        </div>
                        ${
                            location.note
                            ? `<p>${location.note}</p>`
                            : ""
                        }
                        ${photosHTML}
                    </div>
                `;
            }
        );
    }
    else {
        locationHTML = `
            <p class="detail-empty">
                No locations or memories recorded.
            </p>
        `;
    }
    const detailBox =
        document.createElement("div");
    detailBox.className =
        "history-details-overlay";
    detailBox.innerHTML = `
        <div class="history-details-box">
            <div class="history-details-header">
                <h2>
                    ✈️ ${destinations}
                </h2>
                <button
                    onclick="closeTripDetails()"
                    class="close-details"
                >
                    ✕
                </button>
            </div>
            <p>
                📍
                ${trip.source || "Unknown source"}
                → ${destinations}
            </p>
            <p>
                📅
                ${formatDate(trip.startDate)}
                -
                ${formatDate(trip.endDate)}
            </p>
            <div class="history-detail-summary">
                <div>
                    <span>
                        Budget
                    </span>
                    <strong>
                        ₹${Number(
                            trip.budget || 0
                        ).toLocaleString(
                            "en-IN"
                        )}
                    </strong>
                </div>
                <div>
                    <span>
                        Spent
                    </span>
                    <strong>
                        ₹${spent.toLocaleString(
                            "en-IN"
                        )}
                    </strong>
                </div>
                <div>
                    <span>
                        Members
                    </span>
                    <strong>
                        ${
                            trip.members
                                ? trip.members.length
                                : 0
                        }
                    </strong>
                </div>
            </div>
            <h3>
                👥 Members
            </h3>
            <div class="detail-members">
                ${memberHTML}
            </div>
            <h3>
                💰 Expenses
            </h3>
            <div class="detail-expenses">
                ${expenseHTML}
            </div>
            <h3>
                📍 Locations & Memories
            </h3>
            <div class="history-locations">
                ${locationHTML}
            </div>
        </div>
    `;
    document.body.appendChild(detailBox);
    detailBox.addEventListener(
        "click",
        function (event) {
            if (
                event.target === detailBox
            ) {
                closeTripDetails();
            }
        }
    );
}
function closeTripDetails() {
    const overlay =
        document.querySelector(
            ".history-details-overlay"
        );
    if (overlay) {
        overlay.remove();
    }
}
function deleteTrip(index) {
    const trip =
        trips[index];
    if (!trip) {
        return;
    }
    const destination =
        trip.destinations
            ? trip.destinations.join(" → ")
            : "this trip";
    const confirmDelete =
        confirm(
            `Are you sure you want to delete ${destination}?`
        );
    if (!confirmDelete) {
        return;
    }
    trips.splice(
        index,
        1
    );
    localStorage.setItem(
        "trips",
        JSON.stringify(trips)
    );
    displaySummary();
    displayHistory(trips);
}