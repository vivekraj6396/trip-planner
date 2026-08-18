const destinationContainer = document.getElementById("destinationContainer");
const addDestinationButton = document.getElementById("addDestination");

addDestinationButton.addEventListener("click", function () {
    const destinationDiv = document.createElement("div");
    destinationDiv.className = "dynamic-input";

    destinationDiv.innerHTML = `
        <input type="text" name="destination" placeholder="Enter another destination" required>
        <button type="button" class="remove-button">✕</button>
    `;

    destinationContainer.appendChild(destinationDiv);

    const removeButton = destinationDiv.querySelector(".remove-button");

    removeButton.addEventListener("click", function () {
        destinationDiv.remove();
    });
});

const memberCount = document.getElementById("memberCount");
const membersContainer = document.getElementById("membersContainer");

memberCount.addEventListener("input", function () {
    const count = parseInt(memberCount.value) || 0;
    membersContainer.innerHTML = "";

    for (let i = 1; i <= count; i++) {
        const memberDiv = document.createElement("div");
        memberDiv.className = "form-group member-input";

        memberDiv.innerHTML = `
            <label>Member ${i} Name</label>
            <input type="text" name="member" placeholder="Enter member name" required>
        `;

        membersContainer.appendChild(memberDiv);
    }
});

const startDate = document.getElementById("startDate");
const endDate = document.getElementById("endDate");
const duration = document.getElementById("duration");

function calculateDuration() {
    if (!startDate.value || !endDate.value) {
        duration.textContent = "Select dates";
        return;
    }

    const start = new Date(startDate.value);
    const end = new Date(endDate.value);
    const difference = end - start;
    const days = Math.ceil(difference / (1000 * 60 * 60 * 24));

    if (days < 0) {
        duration.textContent = "Invalid dates";
        return;
    }

    duration.textContent = `${days + 1} Days`;
}

startDate.addEventListener("change", calculateDuration);
endDate.addEventListener("change", calculateDuration);

const tripForm = document.getElementById("tripForm");

tripForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const source = document.getElementById("source").value.trim();

    const destinationInputs = document.querySelectorAll('input[name="destination"]');
    const destinations = [];

    destinationInputs.forEach(function (input) {
        const value = input.value.trim();

        if (value !== "") {
            destinations.push(value);
        }
    });

    const start = startDate.value;
    const end = endDate.value;
    const budget = Number(document.getElementById("budget").value);

    const memberInputs = document.querySelectorAll('input[name="member"]');
    const members = [];

    memberInputs.forEach(function (input) {
        const name = input.value.trim();

        if (name !== "") {
            members.push({
                name: name,
                paid: 0
            });
        }
    });

    const trip = {
        id: Date.now(),
        source: source,
        destinations: destinations,
        startDate: start,
        endDate: end,
        budget: budget,
        members: members,
        totalExpense: 0,
        expenses: [],
        locations: [],
        itinerary: []
    };

    let trips = JSON.parse(localStorage.getItem("trips")) || [];

    trips.push(trip);

    localStorage.setItem("trips", JSON.stringify(trips));

    alert("Trip created successfully!");

    window.location.href = "index.html";
});