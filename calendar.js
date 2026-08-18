let trips =
    JSON.parse(localStorage.getItem("trips")) || [];

const tripSelect =
    document.getElementById("tripSelect");
const calendarMonth =
    document.getElementById("calendarMonth");
const calendarDays =
    document.getElementById("calendarDays");
const previousMonth =
    document.getElementById("previousMonth");
const nextMonth =
    document.getElementById("nextMonth");
const selectedDateTitle =
    document.getElementById("selectedDateTitle");
const activityForm =
    document.getElementById("activityForm");
const timeline =
    document.getElementById("timeline");

let currentDate =
    new Date();
let selectedDate = null;
let selectedTrip = null;

function loadTrips() {
    tripSelect.innerHTML = `
        <option value="">
            Select a trip
        </option>
    `;
    trips.forEach(function (trip, index) {
        const option =
            document.createElement("option");
        option.value =
            index;
        option.textContent =
            trip.destinations.join(" → ");
        tripSelect.appendChild(option);
    });
}
loadTrips();

tripSelect.addEventListener(
    "change",
    function () {
        const index =
            tripSelect.value;
        if (index === "") {
            selectedTrip = null;
            selectedDate = null;
            renderCalendar();
            selectedDateTitle.textContent =
                "Select a date";
            timeline.innerHTML = `
                <div class="empty-expense">
                    Select a date to see activities.
                </div>
            `;
            return;
        }
        selectedTrip =
            trips[index];
        if (selectedTrip.startDate) {
            currentDate =
                new Date(
                    selectedTrip.startDate +
                    "T00:00:00"
                );
        }
        selectedDate = null;
        renderCalendar();
        timeline.innerHTML = `
            <div class="empty-expense">
                Select a date to see activities.
            </div>
        `;
    }
);

function formatDate(date) {
    const year =
        date.getFullYear();
    const month =
        String(
            date.getMonth() + 1
        ).padStart(2, "0");
    const day =
        String(
            date.getDate()
        ).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function formatDisplayDate(dateString) {
    if (!dateString) {
        return "";
    }
    const date =
        new Date(
            dateString + "T00:00:00"
        );
    return date.toLocaleDateString(
        "en-IN",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );
}

function isTripDate(date) {
    if (
        !selectedTrip ||
        !selectedTrip.startDate ||
        !selectedTrip.endDate
    ) {
        return false;
    }
    const current =
        formatDate(date);
    return (
        current >= selectedTrip.startDate &&
        current <= selectedTrip.endDate
    );
}

function renderCalendar() {
    const year =
        currentDate.getFullYear();
    const month =
        currentDate.getMonth();
    const monthName =
        currentDate.toLocaleDateString(
            "en-IN",
            {
                month: "long",
                year: "numeric"
            }
        );
    calendarMonth.textContent =
        monthName;
    calendarDays.innerHTML = "";
    let firstDay =
        new Date(
            year,
            month,
            1
        ).getDay();
    firstDay =
        firstDay === 0
        ? 6
        : firstDay - 1;
    const daysInMonth =
        new Date(
            year,
            month + 1,
            0
        ).getDate();
    for (
        let i = 0;
        i < firstDay;
        i++
    ) {
        const empty =
            document.createElement("div");
        empty.className =
            "calendar-day empty";
        calendarDays.appendChild(
            empty
        );
    }
    for (
        let day = 1;
        day <= daysInMonth;
        day++
    ) {
        const date =
            new Date(
                year,
                month,
                day
            );
        const dateString =
            formatDate(date);
        const dayElement =
            document.createElement("button");
        dayElement.className =
            "calendar-day";
        dayElement.type =
            "button";
        dayElement.innerHTML = `
            <span class="calendar-day-number">
                ${day}
            </span>
        `;
        if (isTripDate(date)) {
            dayElement.classList.add(
                "trip-day"
            );
        }
        if (
            dateString ===
            formatDate(new Date())
        ) {
            dayElement.classList.add(
                "today"
            );
        }
        if (
            selectedDate ===
            dateString
        ) {
            dayElement.classList.add(
                "selected-day"
            );
        }
        if (
            selectedTrip &&
            hasActivities(
                selectedTrip,
                dateString
            )
        ) {
            const dot =
                document.createElement("span");
            dot.className =
                "activity-dot";
            dayElement.appendChild(
                dot
            );
        }
        dayElement.addEventListener(
            "click",
            function () {
                selectDate(
                    dateString
                );
            }
        );
        calendarDays.appendChild(
            dayElement
        );
    }
}

function selectDate(dateString) {
    if (!selectedTrip) {
        alert(
            "Please select a trip first."
        );
        return;
    }
    selectedDate =
        dateString;
    renderCalendar();
    selectedDateTitle.textContent =
        formatDisplayDate(
            selectedDate
        );
    displayTimeline();
}

function hasActivities(
    trip,
    dateString
) {
    if (
        !trip.activities ||
        !trip.activities[dateString]
    ) {
        return false;
    }
    return (
        trip.activities[dateString].length >
        0
    );
}

activityForm.addEventListener(
    "submit",
    function (event) {
        event.preventDefault();
        if (!selectedTrip) {
            alert(
                "Please select a trip first."
            );
            return;
        }
        if (!selectedDate) {
            alert(
                "Please select a date first."
            );
            return;
        }
        const time =
            document.getElementById(
                "activityTime"
            ).value;
        const name =
            document.getElementById(
                "activityName"
            ).value.trim();
        const location =
            document.getElementById(
                "activityLocation"
            ).value.trim();
        const note =
            document.getElementById(
                "activityNote"
            ).value.trim();
        if (!time || !name) {
            alert(
                "Please enter the time and activity."
            );
            return;
        }
        if (!selectedTrip.activities) {
            selectedTrip.activities = {};
        }
        if (
            !selectedTrip.activities[
                selectedDate
            ]
        ) {
            selectedTrip.activities[
                selectedDate
            ] = [];
        }
        const activity = {
            id: Date.now(),
            time: time,
            name: name,
            location: location,
            note: note
        };
        selectedTrip.activities[
            selectedDate
        ].push(activity);
        selectedTrip.activities[
            selectedDate
        ].sort(
            function (a, b) {
                return a.time.localeCompare(
                    b.time
                );
            }
        );
        localStorage.setItem(
            "trips",
            JSON.stringify(trips)
        );
        activityForm.reset();
        renderCalendar();
        displayTimeline();
        alert(
            "Activity added successfully!"
        );
    }
);

function displayTimeline() {
    timeline.innerHTML = "";
    if (!selectedTrip) {
        timeline.innerHTML = `
            <div class="empty-expense">
                Select a trip first.
            </div>
        `;
        return;
    }
    if (!selectedDate) {
        timeline.innerHTML = `
            <div class="empty-expense">
                Select a date to see activities.
            </div>
        `;
        return;
    }
    const activities =
        selectedTrip.activities &&
        selectedTrip.activities[
            selectedDate
        ];
    if (
        !activities ||
        activities.length === 0
    ) {
        timeline.innerHTML = `
            <div class="empty-expense">
                No activities planned for this day.
            </div>
        `;
        return;
    }
    activities.forEach(
        function (activity) {
            const item =
                document.createElement("div");
            item.className =
                "timeline-item";
            item.innerHTML = `
                <div class="timeline-time">
                    ${activity.time}
                </div>
                <div class="timeline-line">
                    <span></span>
                </div>
                <div class="timeline-content">
                    <div class="timeline-title">
                        <h3>
                            ${activity.name}
                        </h3>
                        <button
                            class="delete-activity"
                            onclick="deleteActivity(${activity.id})"
                        >
                            ✕
                        </button>
                    </div>
                    ${
                        activity.location
                        ? `
                            <p>
                                📍
                                ${activity.location}
                            </p>
                        `
                        : ""
                    }
                    ${
                        activity.note
                        ? `
                            <p>
                                📝
                                ${activity.note}
                            </p>
                        `
                        : ""
                    }
                </div>
            `;
            timeline.appendChild(
                item
            );
        }
    );
}

function deleteActivity(
    activityId
) {
    if (
        !selectedTrip ||
        !selectedDate
    ) {
        return;
    }
    const activities =
        selectedTrip.activities[
            selectedDate
        ];
    selectedTrip.activities[
        selectedDate
    ] =
        activities.filter(
            function (activity) {
                return activity.id !==
                    activityId;
            }
        );
    if (
        selectedTrip.activities[
            selectedDate
        ].length === 0
    ) {
        delete selectedTrip.activities[
            selectedDate
        ];
    }
    localStorage.setItem(
        "trips",
        JSON.stringify(trips)
    );
    renderCalendar();
    displayTimeline();
}

previousMonth.addEventListener(
    "click",
    function () {
        currentDate.setMonth(
            currentDate.getMonth() - 1
        );
        renderCalendar();
    }
);

nextMonth.addEventListener(
    "click",
    function () {
        currentDate.setMonth(
            currentDate.getMonth() + 1
        );
        renderCalendar();
    }
);

renderCalendar();