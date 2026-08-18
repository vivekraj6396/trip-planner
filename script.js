let trips =
    JSON.parse(localStorage.getItem("trips")) || [];

const totalTrips =
    document.getElementById("totalTrips");
const totalSpent =
    document.getElementById("totalSpent");
const totalPlaces =
    document.getElementById("totalPlaces");
const recentTrip =
    document.getElementById("recentTrip");

function calculateTotalSpent() {
    let total = 0;
    trips.forEach(function (trip) {
        if (!trip.expenses) return;
        trip.expenses.forEach(function (expense) {
            total += Number(expense.amount);
        });
    });
    return total;
}

function calculateTotalPlaces() {
    let total = 0;
    trips.forEach(function (trip) {
        if (trip.locations) {
            total += trip.locations.length;
        }
    });
    return total;
}

function updateSummary() {
    totalTrips.textContent =
        trips.length;
    const spent =
        calculateTotalSpent();
    totalSpent.textContent =
        "₹" +
        spent.toLocaleString("en-IN");
    const places =
        calculateTotalPlaces();
    totalPlaces.textContent =
        places;
}

function displayRecentTrip() {
    recentTrip.innerHTML = "";
    if (trips.length === 0) {
        recentTrip.innerHTML = `
            <div class="empty-expense">
                No trips added yet.
                <br><br>
                <button onclick="window.location.href='add-trip.html'">
                    + Plan Your First Trip
                </button>
            </div>
        `;
        return;
    }

    const trip =
        trips[trips.length - 1];
    const destinations =
        trip.destinations &&
        trip.destinations.length > 0
        ? trip.destinations.join(" → ")
        : "No destination";
    const spent =
        calculateTripExpense(trip);
    const budget =
        Number(trip.budget || 0);
    const members =
        trip.members
            ? trip.members.length
            : 0;

    let percentage = 0;
    if (budget > 0) {
        percentage =
            Math.round((spent / budget) * 100);
    }

    const barWidth =
        Math.min(percentage, 100);
    let budgetStatus =
        "Within Budget";

    if (percentage >= 100) {
        budgetStatus =
            "Budget Exceeded";
    }
    else if (percentage >= 80) {
        budgetStatus =
            "Almost Reached";
    }

    recentTrip.innerHTML = `
        <div class="trip-card">
            <div class="trip-icon">
                ✈️
            </div>
            <div class="trip-info">
                <h3>
                    ${destinations}
                </h3>
                <p>
                    📅
                    ${formatDate(trip.startDate)}
                    -
                    ${formatDate(trip.endDate)}
                    <br>
                    👥
                    ${members}
                    Members
                </p>
                <div class="dashboard-budget">
                    <div class="dashboard-budget-text">
                        <span>
                            💰
                            ₹${spent.toLocaleString("en-IN")}
                            spent /
                            ₹${budget.toLocaleString("en-IN")}
                            budget
                        </span>
                        <strong>
                            ${percentage}%
                        </strong>
                    </div>
                    <div class="dashboard-progress">
                        <div
                            class="dashboard-progress-fill"
                            style="width: ${barWidth}%"
                        ></div>
                    </div>
                    <small>
                        ${budgetStatus}
                    </small>
                </div>
            </div>
            <div class="trip-arrow">
                <button
                    onclick="viewRecentTrip()"
                    class="dashboard-view-button"
                >
                    View
                </button>
            </div>
        </div>
    `;
}

function displayUpcomingTrip() {
    const today =
        new Date();
    today.setHours(0, 0, 0, 0);

    let upcomingTrips = [];
    trips.forEach(function (trip, index) {
        if (!trip.startDate) {
            return;
        }

        const startDate =
            new Date(
                trip.startDate + "T00:00:00"
            );

        if (startDate >= today) {
            upcomingTrips.push({
                trip: trip,
                index: index,
                date: startDate
            });
        }
    });

    upcomingTrips.sort(function (a, b) {
        return a.date - b.date;
    });

    let section =
        document.getElementById("upcomingTripSection");

    if (!section) {
        section =
            document.createElement("section");
        section.id =
            "upcomingTripSection";
        section.className =
            "form-panel upcoming-trip-panel";

        const bottomSection =
            document.querySelector(".bottom-section");

        if (bottomSection) {
            bottomSection.insertAdjacentElement(
                "afterend",
                section
            );
        }
        else {
            document.querySelector(".main").appendChild(section);
        }
    }

    if (upcomingTrips.length === 0) {
        section.innerHTML = `
            <div class="panel-header">
                <div>
                    <h2>
                        ✈️ Upcoming Trip
                    </h2>
                    <p class="section-text">
                        Your next adventure will appear here.
                    </p>
                </div>
                <a href="add-trip.html">
                    + Add Trip
                </a>
            </div>
            <div class="upcoming-empty">
                <div class="upcoming-empty-icon">
                    🧳
                </div>
                <div>
                    <h3>
                        No upcoming trips
                    </h3>
                    <p>
                        Plan your next adventure to see it here.
                    </p>
                </div>
            </div>
        `;
        return;
    }

    const upcoming =
        upcomingTrips[0];
    const trip =
        upcoming.trip;
    const destinations =
        trip.destinations &&
        trip.destinations.length > 0
        ? trip.destinations.join(" → ")
        : "No destination";
    const members =
        trip.members
            ? trip.members.length
            : 0;
    const budget =
        Number(trip.budget || 0);

    let duration = 0;
    if (trip.startDate && trip.endDate) {
        const start =
            new Date(
                trip.startDate + "T00:00:00"
            );
        const end =
            new Date(
                trip.endDate + "T00:00:00"
            );
        const difference =
            end - start;
        duration =
            Math.floor(
                difference / (1000 * 60 * 60 * 24)
            ) + 1;
    }

    section.innerHTML = `
        <div class="panel-header">
            <div>
                <h2>
                    ✈️ Upcoming Trip
                </h2>
                <p class="section-text">
                    Your next adventure.
                </p>
            </div>
            <span class="upcoming-badge">
                Upcoming
            </span>
        </div>
        <div class="upcoming-trip-card">
            <div class="upcoming-trip-icon">
                ✈️
            </div>
            <div class="upcoming-trip-info">
                <h3>
                    ${destinations}
                </h3>
                <p>
                    📍
                    ${trip.source || "Starting point"}
                    → ${destinations}
                </p>
                <div class="upcoming-trip-details">
                    <span>
                        📅
                        ${formatDate(trip.startDate)}
                        -
                        ${formatDate(trip.endDate)}
                    </span>
                    <span>
                        ⏱️
                        ${duration}
                        ${duration === 1 ? "Day" : "Days"}
                    </span>
                    <span>
                        👥
                        ${members}
                        Members
                    </span>
                    <span>
                        💰
                        ₹${budget.toLocaleString("en-IN")}
                        Budget
                    </span>
                </div>
            </div>
            <button
                class="dashboard-view-button"
                onclick="viewUpcomingTrip(${upcoming.index})"
            >
                View Trip
            </button>
        </div>
    `;
}

function calculateTripExpense(trip) {
    if (
        !trip.expenses ||
        trip.expenses.length === 0
    ) {
        return 0;
    }

    let total = 0;
    trip.expenses.forEach(function (expense) {
        total += Number(expense.amount);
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

function viewRecentTrip() {
    if (trips.length === 0) {
        return;
    }

    const latestIndex =
        trips.length - 1;
    localStorage.setItem(
        "selectedTrip",
        latestIndex
    );
    window.location.href =
        "history.html";
}

function viewUpcomingTrip(index) {
    localStorage.setItem(
        "selectedTrip",
        index
    );
    window.location.href =
        "history.html";
}

function refreshDashboard() {
    trips =
        JSON.parse(
            localStorage.getItem("trips")
        ) || [];
    updateSummary();
    displayRecentTrip();
    displayUpcomingTrip();
}

refreshDashboard();