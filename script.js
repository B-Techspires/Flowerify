/*===========================menu hamburger===========================*/
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("active");
});
/*=========================popup function============================*/
function showAlert(message) {
  document.getElementById('alertMessage').innerText = message;
  document.getElementById('customAlert').style.display = 'flex';
}

function closeAlert() {
  document.getElementById('customAlert').style.display = 'none';
}

/* ================== GLOBAL CART VAR ================== */
let cart = JSON.parse(localStorage.getItem("cart")) || [];

/* ================== ON PAGE LOAD ================== */
document.addEventListener("DOMContentLoaded", () => {
    updateCartIcon();
    renderCart();

    // Bind add-to-cart buttons (if on products page)
    document.querySelectorAll(".content-products button").forEach((button) => {
        button.addEventListener("click", () => {
            const products = button.closest(".content-products");
            const name = products.querySelector("h4").innerText;
            const price = products.querySelector("data").value;
            const img = products.querySelector("img").src;
            addToCart(name, price, img);
        });
    });

    // Cart icon click → go to cart page
    const cartIcon = document.getElementById("cart-icon");
    if (cartIcon) {
        cartIcon.addEventListener("click", () => (window.location.href = "cart.html"));
    }

    // Pre-fill payment reference if available
    const paymentCodeInput = document.getElementById("paymentCode");
    if (paymentCodeInput) {
        const urlParams = new URLSearchParams(window.location.search);
        const refFromUrl = urlParams.get("ref");

        if (refFromUrl) {
            paymentCodeInput.value = refFromUrl;
            localStorage.setItem("paymentRef", refFromUrl); // backup
        } else {
            paymentCodeInput.value = localStorage.getItem("paymentRef") || "";
        }
    }

    // Bind delivery form submit
    const deliveryForm = document.getElementById("deliveryForm");
    if (deliveryForm) {
        deliveryForm.addEventListener("submit", handleDeliveryForm);
    }
});

/* ================== CART FUNCTIONS ================== */
function addToCart(itemName, price, imageSrc) {
    const item = { name: itemName, price: parseFloat(price), image: imageSrc, qty: 1 };
    cart.push(item);
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartIcon();
    showAlert(`${itemName} added to cart`);
}

function updateCartIcon() {
    const cartIcon = document.getElementById("cart-icon");
    if (cartIcon) {
        cartIcon.setAttribute("data-count", cart.length);
    }
}

function renderCart() {
    const cartItemsContainer = document.getElementById("cartItems");
    const totalAmount = document.getElementById("totalAmount");
    if (!cartItemsContainer || !totalAmount) return;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = "<p>Your cart is empty.</p>";
        totalAmount.innerHTML = "";
        return;
    }

    cartItemsContainer.innerHTML = "";
    let total = 0;
    const KesFormatter = new Intl.NumberFormat("en-KE", {
        style: "currency",
        currency: "KES",
    });

    cart.forEach((item, index) => {
        const itemTotal = item.qty * item.price;
        total += itemTotal;

        const div = document.createElement("div");
        div.className = "cart-item";
        div.innerHTML = `
            <img src="${item.image}" alt="${item.name}"/>
            <div>
                <h4>${item.name}</h4>
                <p>${item.qty} x ${KesFormatter.format(item.price)} = ${KesFormatter.format(itemTotal)}</p>
                <button onclick="removeItem(${index})">Remove</button>
            </div>  
        `;
        cartItemsContainer.appendChild(div);
    });

    totalAmount.innerHTML = `Total: ${KesFormatter.format(total)}`;
}

function removeItem(index) {
    cart.splice(index, 1);
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart();
}

/* ================== PAYMENT FUNCTIONS ================== */
function proccedToPayment() {
    window.location.href = "payment.html";
}

function payWithPaystack() {
    let phone = document.getElementById("phone").value;
    if (!phone) {
        alert("Enter phone number!");
        return;
    }

    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    var handler = PaystackPop.setup({
        key: "pk_live_97caadd336db476a0725f0369f07d0fa442282dc", // use TEST key first
        email: "customer@example.com",
        amount: total * 100, // convert to kobo
        currency: "KES",
        channels: ["mobile_money"],
        metadata: {
            custom_fields: [
                { display_name: "Phone Number", variable_name: "phone_number", value: phone },
            ],
        },
        callback: function (response) {
            const ref = response.reference;
            alert("Payment successful! Ref: " + ref);

            // Save reference to localStorage (backup)
            localStorage.setItem("paymentRef", ref);

            // Redirect to delivery page with reference in URL
            window.location.href = `delivery.html?ref=${ref}`;
        },
        onClose: function () {
            alert("Payment window closed.");
        },
    });
    handler.openIframe();
}

/* ================== DELIVERY FORM HANDLER ================== */
function handleDeliveryForm(e) {
    e.preventDefault();

    let name = document.getElementById("name").value;
    let email = document.getElementById("email").value;
    let phone = document.getElementById("phone").value;
    let address = document.getElementById("address").value;
    let code = document.getElementById("paymentCode").value;

    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let cartDetails = "";
    let total = 0;
    cart.forEach((item) => {
        cartDetails += `${item.name} - KES ${item.price.toLocaleString()}\n`;
        total += item.price;
    });

    let whatsappNumber = "254745358457";
    let message = `🛒 New order Details:\n
Name: ${name}\n
Email: ${email}\n
Phone: ${phone}\n
Address: ${address}\n
Payment Ref: ${code}\n
--------------------\n
Items Ordered:\n${cartDetails}
Total: KES ${total.toLocaleString()}\n
-------------------\nThank you for your purchase!`;

    // ✅ Encode message properly
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, "_blank");


    // cleanup + redirect
    setTimeout(() => {
        window.location.href = "index.html";
    }, 3000);

    localStorage.removeItem("cart");
    cart = [];
    renderCart();
    e.target.reset();

    const submitBtn = document.getElementById("submitOrderBtn");
    if (submitBtn) submitBtn.style.display = "block";

    alert("Order sent successfully!");
}