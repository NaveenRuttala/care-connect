const categories = ["Health Check", "Medicine Delivery", "Emergency Help", "Groceries", "Housekeeping", "Legal Help", "Bill Payments", "Physical Therapy", "Mental Health", "Tech Support"];
// script.js

// (Your categories array is above this)

const agents = [
    { name: "Sunil Kumar", category: "Health Check", rating: "⭐⭐⭐⭐", img: "https://i.pravatar.cc/100?img=1", phone: "+919876543210" },
    { name: "Meena Joshi", category: "Medicine Delivery", rating: "⭐⭐⭐⭐⭐", img: "https://i.pravatar.cc/100?img=2", phone: "+919876543211" },
    { name: "Ravi Sharma", category: "Emergency Help", rating: "⭐⭐⭐", img: "https://i.pravatar.cc/100?img=3", phone: "+919876543212" },
    { name: "Aarti Patel", category: "Groceries", rating: "⭐⭐⭐⭐", img: "https://i.pravatar.cc/100?img=4", phone: "+919876543213" },
    { name: "Dinesh Verma", category: "Housekeeping", rating: "⭐⭐⭐⭐", img: "https://i.pravatar.cc/100?img=5", phone: "+919876543214" },
    { name: "Neha Iyer", category: "Legal Help", rating: "⭐⭐⭐", img: "https://i.pravatar.cc/100?img=6", phone: "+919876543215" },
    { name: "Rohit Babu", category: "Bill Payments", rating: "⭐⭐⭐⭐", img: "https://i.pravatar.cc/100?img=7", phone: "+919876543216" },
    { name: "Pooja Nair", category: "Physical Therapy", rating: "⭐⭐⭐⭐⭐", img: "https://i.pravatar.cc/100?img=8", phone: "+919876543217" },
    { name: "Aman Khan", category: "Mental Health", rating: "⭐⭐⭐⭐", img: "https://i.pravatar.cc/100?img=9", phone: "+919876543218" },
    { name: "Deepika Rao", category: "Tech Support", rating: "⭐⭐⭐⭐", img: "https://i.pravatar.cc/100?img=10", phone: "+919876543219" }
];

// (The rest of your script.js file continues below...)
let currentUserPhoneNumber = null;
let selectedAgent = null;
let userLatitude = null;
let userLongitude = null;
const allSections = ["mainPage", "bookingFormSection", "invoiceSection", "profileSection", "ordersSection"];

function showVideoBackground() {
    document.getElementById('bg-video').style.display = 'block';
    document.getElementById('video-overlay').style.display = 'block';
}

function hideVideoBackground() {
    document.getElementById('bg-video').style.display = 'none';
    document.getElementById('video-overlay').style.display = 'none';
}

function getAllOrdersFromStorage() { const orders = localStorage.getItem('careConnectOrders'); return orders ? JSON.parse(orders) : {}; }
function saveAllOrdersToStorage(allOrders) { localStorage.setItem('careConnectOrders', JSON.stringify(allOrders)); }

async function sendOTP() {
    const phone = document.getElementById("phone").value;
    const loginMessage = document.getElementById("loginMessage");
    if (phone.length !== 10 || !/^\d+$/.test(phone)) {
        loginMessage.innerText = "Please enter a valid 10-digit phone number.";
        return;
    }
    loginMessage.innerText = "Sending OTP...";
    try {
        const response = await fetch('http://localhost:3000/send-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone: phone })
        });
        const data = await response.json();
        if (response.ok) {
            document.getElementById("otpBox").style.display = "block";
            loginMessage.innerText = `An OTP has been sent to +91${phone}.`;
        } else {
            loginMessage.innerText = `Failed to send OTP: ${data.message || 'Unknown error'}`;
        }
    } catch (error) {
        loginMessage.innerText = "Error: Could not connect to the server. Please ensure it's running.";
        console.error("Network error:", error);
    }
}
async function verifyOTP() {
    const otp = document.getElementById("otp").value;
    const phone = document.getElementById("phone").value;
    const loginMessage = document.getElementById("loginMessage");
    if (!otp) {
        loginMessage.innerText = "Please enter the OTP.";
        return;
    }
    try {
        const response = await fetch('http://localhost:3000/verify-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone: phone, otp: otp })
        });
        const data = await response.json();
        if (response.ok && data.success) {
            currentUserPhoneNumber = phone;
            document.getElementById("loginSection").style.display = "none";
            showMainPage();
            document.getElementById("mainNav").style.display = "block";
            loadCategories();
        } else {
            loginMessage.innerText = "Incorrect OTP. Please try again.";
        }
    } catch (error) {
        loginMessage.innerText = "Error verifying OTP. The server might be down.";
    }
}
function loadCategories() {
    const container = document.getElementById("categoryList");
    container.innerHTML = "";
    categories.forEach(cat => {
        const card = document.createElement("div");
        card.className = "card";
        card.innerText = cat;
        card.onclick = () => showAgents(cat);
        container.appendChild(card);
    });
}
function showAgents(category) {
    const section = document.getElementById("agentSection");
    const agentList = document.getElementById("agentList");
    section.style.display = "block";
    agentList.innerHTML = "";
    const filtered = agents.filter(agent => agent.category === category);
    if (filtered.length === 0) {
        agentList.innerHTML = "<p>No agents found for this category.</p>";
        return;
    }
    filtered.forEach(agent => {
        const card = document.createElement("div");
        card.className = "agent-card";
        card.innerHTML = `
      <img src="${agent.img}" alt="${agent.name}">
      <div>
        <h4>${agent.name}</h4>
        <p>Service: ${agent.category}</p>
        <p>Rating: ${agent.rating}</p>
        <button onclick='startBooking(${JSON.stringify(agent)})'>Book Now</button>
      </div>
    `;
        agentList.appendChild(card);
    });
}
function startBooking(agent) {
    hideVideoBackground();
    selectedAgent = agent;
    const detailsContainer = document.getElementById("categorySpecificDetails");
    detailsContainer.innerHTML = '';
    let extraFieldsHTML = '';
    const healthCategories = ["Health Check", "Emergency Help", "Physical Therapy", "Mental Health"];
    if (healthCategories.includes(agent.category)) {
        extraFieldsHTML = `<label for="healthProblem">Health Problem / Reason:</label><textarea id="healthProblem" placeholder="Briefly describe the health concern."></textarea>`;
    } else if (agent.category === "Groceries") {
        extraFieldsHTML = `<label for="groceryItems">Grocery List:</label><textarea id="groceryItems" placeholder="Enter items, one per line..."></textarea>`;
    }
    extraFieldsHTML += `<label for="totalAmount">Total Estimated Bill (₹):</label><input type="number" id="totalAmount" placeholder="Enter estimated bill amount in INR">`;
    detailsContainer.innerHTML = extraFieldsHTML;
    hideAllSections();
    document.getElementById("bookingFormSection").style.display = "block";
    window.scrollTo(0, 0);
}
function getCurrentLocation() {
    const locationBtn = document.getElementById('locationBtn');
    const locationMsg = document.getElementById('locationMessage');
    if (!navigator.geolocation) {
        locationMsg.innerText = "Geolocation is not supported by your browser.";
        return;
    }
    locationBtn.disabled = true;
    locationBtn.innerText = "Fetching Location...";
    locationMsg.innerText = "";
    navigator.geolocation.getCurrentPosition(
        (position) => {
            userLatitude = position.coords.latitude;
            userLongitude = position.coords.longitude;
            locationBtn.innerText = "✅ Location Captured!";
            locationMsg.innerText = `Coordinates: ${userLatitude.toFixed(4)}, ${userLongitude.toFixed(4)}`;
        },
        () => {
            locationMsg.innerText = "Could not get location. Please allow location access and try again.";
            locationBtn.disabled = false;
            locationBtn.innerText = "📍 Use My Current Location";
        }
    );
}
function generateInvoice() {
    const parentName = document.getElementById("parentName").value;
    const mainAddress = document.getElementById("parentAddress").value;
    const flatNumber = document.getElementById("parentFlat").value;
    const landmark = document.getElementById("parentLandmark").value;
    const nriName = document.getElementById("nriName").value;
    const nriContact = document.getElementById("nriContact").value;
    const totalAmount = document.getElementById("totalAmount").value;
    if (!parentName || !mainAddress || !flatNumber || !nriName || !totalAmount) {
        alert("Please fill in all address details and the total amount.");
        return;
    }
    const fullAddress = `${flatNumber}, \n${mainAddress}, \nLandmark: ${landmark}`;
    const mapLink = userLatitude && userLongitude ? `http://googleusercontent.com/maps/google.com/0${userLatitude},${userLongitude}` : null;
    const newOrder = {
        orderId: 'CC' + Date.now(), agent: selectedAgent, parentName, fullAddress, mapLink,
        bookedBy: nriName, contact: nriContact, totalAmount,
        bookingDate: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })
    };
    const healthProblemEl = document.getElementById("healthProblem");
    if (healthProblemEl) newOrder.healthProblem = healthProblemEl.value;
    const groceryItemsEl = document.getElementById("groceryItems");
    if (groceryItemsEl) newOrder.groceryItems = groceryItemsEl.value;
    
    console.log("--- DEBUGGING ORDER SAVE ---");
    console.log("Current User Phone:", currentUserPhoneNumber);
    console.log("Creating new order object:", newOrder);

    const allOrders = getAllOrdersFromStorage();
    if (!allOrders[currentUserPhoneNumber]) {
        allOrders[currentUserPhoneNumber] = [];
    }
    allOrders[currentUserPhoneNumber].push(newOrder);
    saveAllOrdersToStorage(allOrders);
    
    console.log("Order saved. Current state of all orders in localStorage:", getAllOrdersFromStorage());
    console.log("--- END DEBUGGING ORDER SAVE ---");

    sendOrderConfirmationSms(newOrder);
    resetBookingForm();
    const invoiceText = `<strong>Agent:</strong> ${selectedAgent.name}<br><strong>Service:</strong> ${selectedAgent.category}<br><strong>Parent Name:</strong> ${parentName}<br><strong>Address:</strong> ${fullAddress.replace(/\n/g, '<br>')}<br><strong>Total Bill:</strong> ₹${totalAmount}<br><strong>Status:</strong> Confirmed ✅`;
    document.getElementById("invoiceDetails").innerHTML = invoiceText;
    hideAllSections();
    document.getElementById("invoiceSection").style.display = "block";
}
function hideAllSections() {
    allSections.forEach(id => {
        document.getElementById(id).style.display = "none";
    });
}
function showMainPage() {
    showVideoBackground();
    hideAllSections();
    document.getElementById("mainPage").style.display = "block";
    document.getElementById("agentSection").style.display = "none";
}
function showProfile() {
    hideVideoBackground();
    hideAllSections();
    document.getElementById("profileMobile").value = currentUserPhoneNumber;
    document.getElementById("profileSection").style.display = "block";
}
function showOrders() {
    hideVideoBackground();
    hideAllSections();
    const ordersListContainer = document.getElementById("ordersList");
    ordersListContainer.innerHTML = "";
    
    console.log("--- DEBUGGING SHOW ORDERS ---");
    const allOrders = getAllOrdersFromStorage();
    const currentUserOrders = allOrders[currentUserPhoneNumber] || [];
    console.log("Current User Phone:", currentUserPhoneNumber);
    console.log("All orders found in storage:", allOrders);
    console.log("Orders found for this specific user:", currentUserOrders);
    console.log("--- END DEBUGGING SHOW ORDERS ---");

    if (currentUserOrders.length === 0) {
        ordersListContainer.innerHTML = "<p>You have no past orders.</p>";
    } else {
        [...currentUserOrders].reverse().forEach(order => {
            let detailsHTML = `<p><strong>Parent:</strong> ${order.parentName}</p><p><strong>Address:</strong><br>${order.fullAddress.replace(/\n/g, '<br>')}</p>`;
            if (order.mapLink) {
                detailsHTML += `<p><strong><a href="${order.mapLink}" target="_blank">View on Google Maps 🗺️</a></strong></p>`;
            }
            if (order.healthProblem) detailsHTML += `<p><strong>Health Concern:</strong> ${order.healthProblem}</p>`;
            if (order.groceryItems) detailsHTML += `<p><strong>Grocery List:</strong><br>${order.groceryItems.replace(/\n/g, '<br>')}</p>`;
            const orderCard = document.createElement("div");
            orderCard.className = "order-card";
            orderCard.innerHTML = `<h4>${order.agent.category} - ${order.agent.name}</h4><p><strong>Order ID:</strong> ${order.orderId}</p><p><strong>Booked On:</strong> ${order.bookingDate}</p>${detailsHTML}<p class="order-total">Total Bill: ₹${order.totalAmount}</p>`;
            ordersListContainer.appendChild(orderCard);
        });
    }
    document.getElementById("ordersSection").style.display = "block";
}
function logout() {
    showVideoBackground();
    currentUserPhoneNumber = null;
    hideAllSections();
    document.getElementById("mainNav").style.display = "none";
    document.getElementById("loginSection").style.display = "block";
    document.getElementById("phone").value = "";
    document.getElementById("otp").value = "";
    document.getElementById("otpBox").style.display = "none";
    document.getElementById("loginMessage").innerText = "";
}
async function sendOrderConfirmationSms(order) {
    try {
        await fetch('http://localhost:3000/send-order-confirmation', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                phone: currentUserPhoneNumber,
                agentName: order.agent.name,
                service: order.agent.category
            })
        });
        console.log("Order confirmation SMS request sent successfully to the server.");
    } catch (error) {
        console.error("Failed to send order confirmation SMS:", error);
    }
    simulateSmsToAgent(order);
}
function simulateSmsToAgent(order) {
    let agentMessage = `New CareConnect Booking!\nService: ${order.agent.category} for ${order.parentName}.\nAddress: ${order.fullAddress}.`;
    if (order.mapLink) {
        agentMessage += `\nLive Location: ${order.mapLink}`;
    }
    console.log("--- SIMULATING SMS TO AGENT ---");
    console.log(`To: ${order.agent.phone}`);
    console.log(`Message: ${agentMessage}`);
    console.log("----------------------------");
}
function resetBookingForm() {
    document.getElementById("parentName").value = '';
    document.getElementById("parentAddress").value = '';
    document.getElementById("parentFlat").value = '';
    document.getElementById("parentLandmark").value = '';
    document.getElementById("nriName").value = '';
    document.getElementById("nriContact").value = '';
    userLatitude = null;
    userLongitude = null;
    const locationBtn = document.getElementById('locationBtn');
    const locationMsg = document.getElementById('locationMessage');
    locationBtn.disabled = false;
    locationBtn.innerText = "📍 Use My Current Location";
    locationMsg.innerText = "";
}