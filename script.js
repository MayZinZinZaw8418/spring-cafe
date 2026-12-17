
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


async function placeOrder() {

    const tableNumber =
        document.getElementById("table-number").value;

    const orderNote =
        document.getElementById("order-note").value;

    const orderMessage =
        document.getElementById("order-message");

    const orderButton =
        document.getElementById("place-order-btn");

    if (!tableNumber) {
        alert("Please select your table number.");
        return;
    }

    if (cart.length === 0) {
        alert("Your cart is empty.");
        return;
    }

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    const totalQuantity = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    const order = {
        orderId: "SC-" + Date.now(),
        table: tableNumber,
        items: cart.map(item => ({ ...item })),
        totalItems: totalQuantity,
        totalPrice: total,
        note: orderNote,
        status: "New Order"
    };

    const confirmed = confirm(
        "Table: " + tableNumber +
        "\nTotal: ฿" + total +
        "\n\nConfirm your order?"
    );

    if (!confirmed) return;

    orderButton.disabled = true;
    orderButton.textContent = "Sending Order...";

    try {

        const firebaseId =
            await window.sendOrderToFirebase(order);

        console.log("Order saved:", firebaseId);

        orderMessage.textContent =
            "✓ Order placed successfully!\n" +
            "Order ID: " + order.orderId + "\n" +
            "Table: " + tableNumber + "\n" +
            "Total: ฿" + total;

        cart = [];

        document.getElementById("order-note").value = "";

        updateCart();

        showNotification("Order sent successfully!");

    } catch (error) {

        console.error("Order Error:", error);

        orderMessage.textContent =
            "Unable to send order. Please try again.";

        alert("Error: " + error.message);

    } finally {

        orderButton.textContent = "Place Order";

        orderButton.disabled = cart.length === 0;

    }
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
