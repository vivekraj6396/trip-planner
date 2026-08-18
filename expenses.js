const trips = JSON.parse(localStorage.getItem("trips")) || [];

const tripSelect = document.getElementById("tripSelect");
const budgetAmount = document.getElementById("budgetAmount");
const spentAmount = document.getElementById("spentAmount");
const remainingAmount = document.getElementById("remainingAmount");
const memberAmount = document.getElementById("memberAmount");
const paidBy = document.getElementById("paidBy");
const expenseForm = document.getElementById("expenseForm");
const expenseList = document.getElementById("expenseList");
const splitTotal = document.getElementById("splitTotal");
const splitMembers = document.getElementById("splitMembers");
const sharePerPerson = document.getElementById("sharePerPerson");
const memberSplitList = document.getElementById("memberSplitList");
const settlementList = document.getElementById("settlementList");
const settlementPanel = document.getElementById("settlementPanel");
const exchangeForm = document.getElementById("exchangeForm");
const exchangeFrom = document.getElementById("exchangeFrom");
const exchangeTo = document.getElementById("exchangeTo");
const exchangeList = document.getElementById("exchangeList");

function loadTrips() {
    tripSelect.innerHTML = `
        <option value="">
            Select a trip
        </option>
    `;
    trips.forEach(function(trip, index) {
        const option = document.createElement("option");
        option.value = index;
        option.textContent = trip.destinations.join(" → ");
        tripSelect.appendChild(option);
    });
}

loadTrips();

tripSelect.addEventListener("change", function() {
    const tripIndex = tripSelect.value;
    if (tripIndex === "") {
        resetPage();
        return;
    }
    const trip = trips[tripIndex];
    showTripData(trip);
});

function showTripData(trip) {
    const total = calculateTotalExpense(trip);
    budgetAmount.textContent = "₹" + Number(trip.budget || 0).toLocaleString("en-IN");
    spentAmount.textContent = "₹" + total.toLocaleString("en-IN");
    const remaining = Number(trip.budget || 0) - total;
    remainingAmount.textContent = "₹" + remaining.toLocaleString("en-IN");
    memberAmount.textContent = trip.members.length;
    loadMembers(trip);
    displayExpenses(trip);
    calculateSplit(trip);
    displayExchanges(trip);
}

function calculateTotalExpense(trip) {
    if (!trip.expenses || trip.expenses.length === 0) {
        return 0;
    }
    let total = 0;
    trip.expenses.forEach(function(expense) {
        total += Number(expense.amount);
    });
    return total;
}

function loadMembers(trip) {
    paidBy.innerHTML = `
        <option value="">
            Select member
        </option>
    `;
    exchangeFrom.innerHTML = `
        <option value="">
            Select member
        </option>
    `;
    exchangeTo.innerHTML = `
        <option value="">
            Select member
        </option>
    `;
    trip.members.forEach(function(member) {
        const option1 = document.createElement("option");
        option1.value = member.name;
        option1.textContent = member.name;
        paidBy.appendChild(option1);
        const option2 = document.createElement("option");
        option2.value = member.name;
        option2.textContent = member.name;
        exchangeFrom.appendChild(option2);
        const option3 = document.createElement("option");
        option3.value = member.name;
        option3.textContent = member.name;
        exchangeTo.appendChild(option3);
    });
}

expenseForm.addEventListener("submit", function(event) {
    event.preventDefault();
    const tripIndex = tripSelect.value;
    if (tripIndex === "") {
        alert("Please select a trip first.");
        return;
    }
    const trip = trips[tripIndex];
    const category = document.getElementById("category").value;
    const description = document.getElementById("description").value.trim();
    const amount = Number(document.getElementById("expenseAmount").value);
    const paidMember = paidBy.value;
    if (!category || !description || !amount || !paidMember) {
        alert("Please fill all expense details.");
        return;
    }
    const expense = {
        id: Date.now(),
        category: category,
        description: description,
        amount: amount,
        paidBy: paidMember
    };
    if (!trip.expenses) {
        trip.expenses = [];
    }
    trip.expenses.push(expense);
    saveTrips();
    expenseForm.reset();
    showTripData(trip);
    alert("Expense added successfully!");
});

function displayExpenses(trip) {
    expenseList.innerHTML = "";
    if (!trip.expenses || trip.expenses.length === 0) {
        expenseList.innerHTML = `
            <div class="empty-expense">
                No expenses added yet.
            </div>
        `;
        return;
    }
    trip.expenses.forEach(function(expense) {
        const expenseDiv = document.createElement("div");
        expenseDiv.className = "expense-item";
        let icon = "📦";
        if (expense.category === "Food") {
            icon = "🍔";
        } else if (expense.category === "Vehicle") {
            icon = "🚗";
        } else if (expense.category === "Stay") {
            icon = "🏨";
        } else if (expense.category === "Activities") {
            icon = "🎟️";
        } else if (expense.category === "Shopping") {
            icon = "🛍️";
        }
        expenseDiv.innerHTML = `
            <div class="expense-icon">
                ${icon}
            </div>
            <div class="expense-info">
                <h3>
                    ${expense.description}
                </h3>
                <p>
                    ${expense.category}
                    • Paid by ${expense.paidBy}
                </p>
            </div>
            <div class="expense-amount">
                ₹${Number(expense.amount).toLocaleString("en-IN")}
            </div>
            <button
                class="delete-expense"
                onclick="deleteExpense(${expense.id})"
            >
                ✕
            </button>
        `;
        expenseList.appendChild(expenseDiv);
    });
}

function deleteExpense(expenseId) {
    const tripIndex = tripSelect.value;
    if (tripIndex === "") {
        return;
    }
    const trip = trips[tripIndex];
    const expense = trip.expenses.find(function(item) {
        return item.id === expenseId;
    });
    if (!expense) {
        return;
    }
    trip.expenses = trip.expenses.filter(function(item) {
        return item.id !== expenseId;
    });
    saveTrips();
    showTripData(trip);
}

function calculateSplit(trip) {
    const total = calculateTotalExpense(trip);
    const memberCount = trip.members.length;
    splitTotal.textContent = "₹" + total.toLocaleString("en-IN");
    splitMembers.textContent = memberCount;
    if (memberCount === 0) {
        sharePerPerson.textContent = "₹0";
        memberSplitList.innerHTML = "";
        settlementPanel.style.display = "none";
        return;
    }
    const share = total / memberCount;
    sharePerPerson.textContent = "₹" + share.toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });
    const balances = [];
    trip.members.forEach(function(member) {
        const paid = getMemberPaid(trip, member.name);
        const moneySent = getMoneySent(trip, member.name);
        const moneyReceived = getMoneyReceived(trip, member.name);
        const effectivePaid = paid + moneySent - moneyReceived;
        const balance = effectivePaid - share;
        balances.push({
            name: member.name,
            paid: paid,
            sent: moneySent,
            received: moneyReceived,
            effectivePaid: effectivePaid,
            balance: balance
        });
    });
    displayMemberBalances(balances);
    createSettlement(balances);
}

function getMemberPaid(trip, memberName) {
    if (!trip.expenses) {
        return 0;
    }
    let total = 0;
    trip.expenses.forEach(function(expense) {
        if (expense.paidBy === memberName) {
            total += Number(expense.amount);
        }
    });
    return total;
}

function getMoneySent(trip, memberName) {
    if (!trip.exchanges) {
        return 0;
    }
    let total = 0;
    trip.exchanges.forEach(function(exchange) {
        if (exchange.from === memberName) {
            total += Number(exchange.amount);
        }
    });
    return total;
}

function getMoneyReceived(trip, memberName) {
    if (!trip.exchanges) {
        return 0;
    }
    let total = 0;
    trip.exchanges.forEach(function(exchange) {
        if (exchange.to === memberName) {
            total += Number(exchange.amount);
        }
    });
    return total;
}

function displayMemberBalances(balances) {
    memberSplitList.innerHTML = "";
    balances.forEach(function(member) {
        const row = document.createElement("div");
        row.className = "member-row";
        let balanceText = "";
        let balanceClass = "";
        let statusText = "";
        if (Math.abs(member.balance) < 0.01) {
            balanceText = "₹0";
            balanceClass = "balance-neutral";
            statusText = "✅ Settled";
        } else if (member.balance > 0) {
            balanceText = "+₹" + member.balance.toLocaleString("en-IN", {
                maximumFractionDigits: 2
            });
            balanceClass = "balance-positive";
            statusText = "💰 Gets ₹" + member.balance.toLocaleString("en-IN", {
                maximumFractionDigits: 2
            });
        } else {
            balanceText = "-₹" + Math.abs(member.balance).toLocaleString("en-IN", {
                maximumFractionDigits: 2
            });
            balanceClass = "balance-negative";
            statusText = "❌ Owes ₹" + Math.abs(member.balance).toLocaleString("en-IN", {
                maximumFractionDigits: 2
            });
        }
        row.innerHTML = `
            <span class="member-name">
                👤 ${member.name}
            </span>
            <span>
                ₹${member.paid.toLocaleString("en-IN", {
                    maximumFractionDigits: 2
                })}
            </span>
            <span class="${balanceClass}">
                ${balanceText}
            </span>
            <span class="member-status">
                ${statusText}
            </span>
        `;
        memberSplitList.appendChild(row);
    });
}

exchangeForm.addEventListener("submit", function(event) {
    event.preventDefault();
    const tripIndex = tripSelect.value;
    if (tripIndex === "") {
        alert("Please select a trip first.");
        return;
    }
    const trip = trips[tripIndex];
    const from = exchangeFrom.value;
    const to = exchangeTo.value;
    const amount = Number(document.getElementById("exchangeAmount").value);
    if (!from || !to) {
        alert("Please select both members.");
        return;
    }
    if (from === to) {
        alert("Money returned by and money returned to cannot be the same person.");
        return;
    }
    if (amount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }
    if (!trip.exchanges) {
        trip.exchanges = [];
    }
    trip.exchanges.push({
        id: Date.now(),
        from: from,
        to: to,
        amount: amount,
        date: new Date().toISOString()
    });
    saveTrips();
    exchangeForm.reset();
    showTripData(trip);
    alert("Money exchange recorded successfully!");
});

function displayExchanges(trip) {
    exchangeList.innerHTML = "";
    if (!trip.exchanges || trip.exchanges.length === 0) {
        exchangeList.innerHTML = `
            <div class="empty-expense">
                No money exchanges recorded.
            </div>
        `;
        return;
    }
    trip.exchanges.forEach(function(exchange) {
        const div = document.createElement("div");
        div.className = "exchange-item";
        div.innerHTML = `
            <div class="exchange-person">
                👤 ${exchange.from}
            </div>
            <div class="exchange-arrow">
                →
            </div>
            <div class="exchange-person">
                👤 ${exchange.to}
            </div>
            <strong>
                ₹${Number(exchange.amount).toLocaleString("en-IN", {
                    maximumFractionDigits: 2
                })}
            </strong>
            <span class="exchange-status">
                ✅ Returned
            </span>
            <button
                class="delete-exchange"
                onclick="deleteExchange(${exchange.id})"
            >
                ✕
            </button>
        `;
        exchangeList.appendChild(div);
    });
}

function deleteExchange(exchangeId) {
    const tripIndex = tripSelect.value;
    if (tripIndex === "") {
        return;
    }
    const trip = trips[tripIndex];
    trip.exchanges = trip.exchanges.filter(function(exchange) {
        return exchange.id !== exchangeId;
    });
    saveTrips();
    showTripData(trip);
}

function createSettlement(balances) {
    settlementList.innerHTML = "";
    const debtors = balances.filter(function(person) {
        return person.balance < -0.01;
    }).map(function(person) {
        return {
            name: person.name,
            amount: Math.abs(person.balance)
        };
    });
    const creditors = balances.filter(function(person) {
        return person.balance > 0.01;
    }).map(function(person) {
        return {
            name: person.name,
            amount: person.balance
        };
    });
    if (debtors.length === 0 && creditors.length === 0) {
        settlementPanel.style.display = "none";
        return;
    }
    settlementPanel.style.display = "block";
    const settlements = [];
    let i = 0;
    let j = 0;
    while (i < debtors.length && j < creditors.length) {
        const debtor = debtors[i];
        const creditor = creditors[j];
        const amount = Math.min(debtor.amount, creditor.amount);
        if (amount > 0.01) {
            settlements.push({
                from: debtor.name,
                to: creditor.name,
                amount: amount
            });
        }
        debtor.amount -= amount;
        creditor.amount -= amount;
        if (debtor.amount < 0.01) {
            i++;
        }
        if (creditor.amount < 0.01) {
            j++;
        }
    }
    settlements.forEach(function(settlement) {
        const div = document.createElement("div");
        div.className = "settlement-item";
        div.innerHTML = `
            <div class="settlement-person">
                👤 ${settlement.from}
            </div>
            <div class="settlement-arrow">
                →
            </div>
            <div class="settlement-person">
                👤 ${settlement.to}
            </div>
            <strong>
                ₹${settlement.amount.toLocaleString("en-IN", {
                    maximumFractionDigits: 2
                })}
            </strong>
        `;
        settlementList.appendChild(div);
    });
}

function saveTrips() {
    localStorage.setItem("trips", JSON.stringify(trips));
}

function resetPage() {
    budgetAmount.textContent = "₹0";
    spentAmount.textContent = "₹0";
    remainingAmount.textContent = "₹0";
    memberAmount.textContent = "0";
    splitTotal.textContent = "₹0";
    splitMembers.textContent = "0";
    sharePerPerson.textContent = "₹0";
    paidBy.innerHTML = `
        <option value="">
            Select member
        </option>
    `;
    exchangeFrom.innerHTML = `
        <option value="">
            Select member
        </option>
    `;
    exchangeTo.innerHTML = `
        <option value="">
            Select member
        </option>
    `;
    expenseList.innerHTML = `
        <div class="empty-expense">
            Select a trip to see expenses.
        </div>
    `;
    memberSplitList.innerHTML = `
        <div class="empty-expense">
            Select a trip to calculate the split.
        </div>
    `;
    exchangeList.innerHTML = `
        <div class="empty-expense">
            No money exchanges recorded.
        </div>
    `;
    settlementList.innerHTML = `
        <div class="empty-expense">
            Settlement will appear here.
        </div>
    `;
    settlementPanel.style.display = "block";
}