
// ================= SHOPPING CART =================

let cart = [];

let notificationTimer;


// ================= SHOW MENU =================

function showMenu(menuId) {

    const selectedMenu = document.getElementById(menuId);

    if (!selectedMenu ||
        !selectedMenu.classList.contains("menu-section")) {

        return;

    }

    document.querySelectorAll(".menu-section")
        .forEach(function(section) {

            section.classList.add("d-none");

        });

    selectedMenu.classList.remove("d-none");

}


// ================= ADD TO CART =================

function addToCart(name, price) {

    const existingItem = cart.find(
        item => item.name === name
    );

    if (existingItem) {

        existingItem.quantity += 1;

    } else {

        cart.push({

            name: name,
            price: price,
            quantity: 1

        });

    }

    document.getElementById("order-message").textContent = "";

    updateCart();

    showNotification(name + " added to your order!");

}


// ================= DISPLAY CART =================

function updateCart() {

    const cartItems =
        document.getElementById("cart-items");

    const totalPrice =
        document.getElementById("total-price");

    const totalItems =
        document.getElementById("total-items");

    const cartCount =
        document.getElementById("cart-count");

    const floatingCount =
        document.getElementById("floating-count");

    const placeOrderButton =
        document.getElementById("place-order-btn");


    cartItems.innerHTML = "";

    let total = 0;

    let count = 0;


    // Empty Cart

    if (cart.length === 0) {

        cartItems.innerHTML = `

            <p class="empty-cart">
                Your cart is empty.
            </p>

        `;

    }


    // Display All Cart Items

    cart.forEach(function(item, index) {

        const itemTotal =
            item.price * item.quantity;

        total += itemTotal;

        count += item.quantity;


        cartItems.innerHTML += `

            <div class="cart-item">

                <div class="cart-info">

                    <h5>${item.name}</h5>

                    <p>฿${item.price} each</p>

                </div>


                <div class="quantity-control">

                    <button class="quantity-btn"
                            aria-label="Decrease quantity"
                            onclick="changeQuantity(${index}, -1)">

                        −

                    </button>


                    <span>${item.quantity}</span>


                    <button class="quantity-btn"
                            aria-label="Increase quantity"
                            onclick="changeQuantity(${index}, 1)">

                        +

                    </button>

                </div>


                <div class="cart-price">

                    ฿${itemTotal}

                </div>


                <button class="remove-btn"
                        onclick="removeItem(${index})">

                    Remove

                </button>

            </div>

        `;

    });


    // Update Total Price

    totalPrice.textContent = "฿" + total;


    // Update Total Quantity

    totalItems.textContent = count;

    cartCount.textContent = count;

    floatingCount.textContent = count;


    // Disable Order Button When Cart Is Empty

    placeOrderButton.disabled = cart.length === 0;

}


// ================= CHANGE QUANTITY =================

function changeQuantity(index, amount) {

    if (!cart[index]) {

        return;

    }

    cart[index].quantity += amount;


    // Remove Item When Quantity Reaches Zero

    if (cart[index].quantity <= 0) {

        cart.splice(index, 1);

    }

    updateCart();

}


// ================= REMOVE ITEM =================

function removeItem(index) {

    if (!cart[index]) {

        return;

    }

    const itemName = cart[index].name;

    cart.splice(index, 1);

    updateCart();

    showNotification(itemName + " removed.");

}


// ================= CLEAR CART =================

function clearCart() {

    if (cart.length === 0) {

        return;

    }

    const confirmed = confirm(
        "Are you sure you want to clear your order?"
    );

    if (confirmed) {

        cart = [];

        document.getElementById("order-note").value = "";

        document.getElementById("order-message").textContent = "";

        updateCart();

        showNotification("Your order has been cleared.");

    }

}


// ================= SHOW NOTIFICATION =================

function showNotification(message) {

    const notification =
        document.getElementById("notification");

    notification.textContent = message;

    notification.classList.add("show");

    clearTimeout(notificationTimer);

    notificationTimer = setTimeout(function() {

        notification.classList.remove("show");

    }, 2000);

}


// ================= PLACE ORDER =================

// Demo only.
// Connect Firebase later to send orders to staff.

function placeOrder() {

    const tableNumber =
        document.getElementById("table-number").value;

    const orderNote =
        document.getElementById("order-note").value;

    const orderMessage =
        document.getElementById("order-message");


    // Validate Table Number

    if (tableNumber === "") {

        alert("Please select your table number.");

        document.getElementById("table-number").focus();

        return;

    }


    // Validate Cart

    if (cart.length === 0) {

        alert("Your cart is empty.");

        return;

    }


    // Calculate Total Price

    const total = cart.reduce(function(sum, item) {

        return sum + item.price * item.quantity;

    }, 0);


    // Calculate Total Items

    const totalQuantity = cart.reduce(function(sum, item) {

        return sum + item.quantity;

    }, 0);


    // Generate Order ID

    const orderId = "SC-" + Date.now();


    // Create Order Object

    const order = {

        orderId: orderId,

        table: tableNumber,

        items: cart.map(item => ({ ...item })),

        totalItems: totalQuantity,

        totalPrice: total,

        note: orderNote,

        status: "Demo Order",

        date: new Date().toLocaleString()

    };


    // Create Order Summary

    let summary = "SPRING CAFE\n";

    summary += "Order: " + orderId + "\n";

    summary += "Table: " + tableNumber + "\n\n";


    cart.forEach(function(item) {

        summary += item.name +

                   " x " +

                   item.quantity +

                   " = ฿" +

                   (item.price * item.quantity) +

                   "\n";

    });


    summary += "\nTotal Items: " + totalQuantity;

    summary += "\nTotal Price: ฿" + total;


    if (orderNote.trim() !== "") {

        summary += "\nNote: " + orderNote;

    }


    summary += "\n\nDemo only. Order is not sent to staff.";

    summary += "\nConfirm demo order?";


    // Confirm Order

    const confirmed = confirm(summary);

    if (!confirmed) {

        return;

    }


    // Display Order in Browser Console

    console.log("Spring Cafe Order:", order);


    // Display Confirmation

    orderMessage.textContent =

        "✓ Demo Order Created!\n" +

        "Order ID: " + orderId + "\n" +

        "Table: " + tableNumber + "\n" +

        "Total: ฿" + total + "\n\n" +

        "Demo only. Not sent to staff.";


    // Reset Cart

    cart = [];

    document.getElementById("order-note").value = "";

    updateCart();

    showNotification("Demo order created!");

}


// ================= LOAD MENU FROM URL =================

function loadMenuFromURL() {

    const menuId =
        window.location.hash.substring(1);

    const validMenus = [

        "coffee",
        "tea",
        "cakes",
        "snacks"

    ];

    if (validMenus.includes(menuId)) {

        showMenu(menuId);

    } else if (menuId !== "order") {

        showMenu("coffee");

    }

}


// ================= INITIALIZE WEBSITE =================

document.addEventListener("DOMContentLoaded", function() {

    loadMenuFromURL();

    updateCart();

});


window.addEventListener("hashchange", loadMenuFromURL);
