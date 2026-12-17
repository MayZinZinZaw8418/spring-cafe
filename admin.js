import { db, auth } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from
"https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    collection,
    query,
    orderBy,
    onSnapshot,
    doc,
    updateDoc
} from
"https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const STAFF_UID = "4lb6ZoCUTxcLHbm8ahJ7KQW6JVJ3";

const loginSection = document.getElementById("login-section");
const dashboard = document.getElementById("dashboard");
const logoutButton = document.getElementById("logout");
const loginMessage = document.getElementById("login-message");
const dashboardMessage = document.getElementById("dashboard-message");
const ordersContainer = document.getElementById("orders");

let unsubscribe = null;


// ================= STAFF LOGIN =================

document.getElementById("login-form")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        const email =
            document.getElementById("email").value;

        const password =
            document.getElementById("password").value;

        try {

            loginMessage.textContent = "";

            await signInWithEmailAndPassword(
                auth, email, password
            );

        } catch (error) {

            loginMessage.textContent = error.message;

        }
    });


// ================= CHECK LOGIN =================

onAuthStateChanged(auth, function(user) {

    if (unsubscribe) {
        unsubscribe();
        unsubscribe = null;
    }

    ordersContainer.replaceChildren();

    if (user && user.uid === STAFF_UID) {

        loginSection.hidden = true;
        dashboard.hidden = false;
        logoutButton.hidden = false;

        loadOrders();

    } else {

        loginSection.hidden = false;
        dashboard.hidden = true;
        logoutButton.hidden = true;

        if (user && !user.isAnonymous) {
            loginMessage.textContent =
                "Access denied. Staff account required.";
        }

    }
});


// ================= LOGOUT =================

logoutButton.addEventListener("click", async function() {

    try {
        await signOut(auth);
    } catch (error) {
        dashboardMessage.textContent = error.message;
    }

});


// ================= REAL-TIME ORDERS =================

function loadOrders() {

    const ordersQuery = query(
        collection(db, "orders"),
        orderBy("createdAt", "desc")
    );

    unsubscribe = onSnapshot(ordersQuery, function(snapshot) {

        ordersContainer.replaceChildren();

        dashboardMessage.textContent = "";

        let newCount = 0;
        let preparingCount = 0;
        let completedCount = 0;

        snapshot.forEach(function(documentSnapshot) {

            const order = documentSnapshot.data();

            if (order.status === "New Order") {
                newCount++;
            }

            if (order.status === "Preparing") {
                preparingCount++;
            }

            if (order.status === "Completed") {
                completedCount++;
            }

            displayOrder(documentSnapshot.id, order);

        });

        document.getElementById("new-count")
            .textContent = newCount;

        document.getElementById("preparing-count")
            .textContent = preparingCount;

        document.getElementById("completed-count")
            .textContent = completedCount;

        if (snapshot.empty) {
            ordersContainer.textContent = "No orders yet.";
        }

    }, function(error) {

        dashboardMessage.textContent = error.message;

    });

}


// ================= CREATE TEXT ELEMENT =================

function createText(tag, text, className = "") {

    const element = document.createElement(tag);

    element.textContent = text;

    if (className) {
        element.className = className;
    }

    return element;
}


// ================= DISPLAY ORDER =================

function displayOrder(id, order) {

    const card = document.createElement("div");

    card.className = "order-card";

    card.appendChild(
        createText("h2", "Table " + order.table)
    );

    card.appendChild(
        createText("p", "Order: " + order.orderId)
    );

    const date = order.createdAt?.toDate?.();

    card.appendChild(
        createText(
            "p",
            date ? date.toLocaleString() : "Pending time"
        )
    );

    let statusClass = "new";

    if (order.status === "Preparing") {
        statusClass = "preparing";
    }

    if (order.status === "Completed") {
        statusClass = "completed";
    }

    card.appendChild(
        createText(
            "span",
            order.status,
            "status " + statusClass
        )
    );

    const items = Array.isArray(order.items)
        ? order.items : [];

    items.forEach(function(item) {

        if (!item || typeof item !== "object") return;

        const row = document.createElement("div");

        row.className = "order-item";

        row.appendChild(
            createText(
                "span",
                item.name + " × " + item.quantity
            )
        );

        row.appendChild(
            createText(
                "span",
                "฿" + (item.price * item.quantity)
            )
        );

        card.appendChild(row);

    });

    card.appendChild(
        createText("p", "Note: " + (order.note || "None"))
    );

    card.appendChild(
        createText(
            "p",
            "Total: ฿" + order.totalPrice,
            "total"
        )
    );

    const button = document.createElement("button");

    if (order.status === "New Order") {

        button.textContent = "Accept Order";

        button.onclick = function() {
            changeStatus(id, "Preparing", button);
        };

    } else if (order.status === "Preparing") {

        button.textContent = "Mark as Completed";

        button.onclick = function() {
            changeStatus(id, "Completed", button);
        };

    } else {

        button.textContent = "Completed";
        button.disabled = true;

    }

    card.appendChild(button);

    ordersContainer.appendChild(card);

}


// ================= UPDATE ORDER STATUS =================

async function changeStatus(id, status, button) {

    button.disabled = true;

    try {

        await updateDoc(
            doc(db, "orders", id),
            { status: status }
        );

    } catch (error) {

        dashboardMessage.textContent = error.message;

        button.disabled = false;

    }

}