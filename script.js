/**
 * ShopEase Complete Logic
 * connects: home.html, products.html, cart.html, checkout.html, 
 * login.html, signup.html, admin_products.html, admin_orders.html, profile.html
 */

// ====================================================================
// 1. DATA MANAGEMENT (DATABASE SIMULATION)
// ====================================================================

const initialProducts = [
    { id: 1, name: "Smartphone", price: 499.00, image: "imaig/ipo.jpg", description: "Flagship phone with high-res camera." },
    { id: 2, name: "Wireless Headphones", price: 99.00, image: "imaig/head.jpg", description: "Noise-cancelling over-ear headphones." },
    { id: 3, name: "Wireless Airpods", price: 99.00, image: "imaig/airpod.jpg", description: "True wireless earbuds with case." },
    { id: 4, name: "Smartwatch", price: 199.00, image: "imaig/watch.webp", description: "Track fitness and notifications." },
    { id: 5, name: "Laptop (Entry)", price: 899.00, image: "imaig/lap.jpg", description: "Reliable laptop for everyday work." },
    { id: 6, name: "Laptop (Mid-Range)", price: 900.00, image: "imaig/lap2.jpg", description: "Sleek design with decent power." },
    { id: 7, name: "Laptop (High-End)", price: 1000.00, image: "imaig/acer.png", description: "Performance machine for gaming." },
    { id: 8, name: "Phone (Premium)", price: 1200.00, image: "imaig/as.jpg", description: "Top-tier phone specs." },
    { id: 9, name: "Phone (Flagship)", price: 1400.00, image: "imaig/phone1.jpg", description: "Latest model on the market." },
    { id: 10, name: "Laptop (PC1)", price: 1450.00, image: "imaig/pc1.jpg", description: "Professional workstation laptop." },
    { id: 11, name: "Laptop (PC2)", price: 1250.00, image: "imaig/pc2.jpg", description: "Reliable speed and battery." },
    { id: 12, name: "Laptop (PC3)", price: 1150.00, image: "imaig/pc3.jpg", description: "Lightweight ultrabook." },
    { id: 13, name: "Laptop (PC4)", price: 1050.00, image: "imaig/pc4.jpg", description: "Balanced performance." },
    { id: 14, name: "Keyboard (Gaming)", price: 140.00, image: "imaig/key1.jpg", description: "Mechanical RGB keyboard." }, 
    { id: 15, name: "Keyboard (Standard)", price: 100.00, image: "imaig/sto.jpg", description: "Ergonomic office keyboard." },
    { id: 16, name: "Design Software", price: 50.00, image: "imaig/lo.jpg", description: "1-year license key." }
];

// --- LocalStorage Helpers ---
function getProducts() {
    const stored = localStorage.getItem('products');
    if (stored) return JSON.parse(stored);
    localStorage.setItem('products', JSON.stringify(initialProducts));
    return initialProducts;
}

function saveProducts(data) {
    localStorage.setItem('products', JSON.stringify(data));
}

function getCart() {
    return JSON.parse(localStorage.getItem('shoppingCart')) || [];
}

function saveCart(data) {
    localStorage.setItem('shoppingCart', JSON.stringify(data));
}

function getOrders() {
    return JSON.parse(localStorage.getItem('siteOrders')) || [];
}

function saveOrders(data) {
    localStorage.setItem('siteOrders', JSON.stringify(data));
}

function getUsers() {
    return JSON.parse(localStorage.getItem('siteUsers')) || [];
}

function saveUsers(data) {
    localStorage.setItem('siteUsers', JSON.stringify(data));
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem('currentUser')) || { name: "Guest", email: "guest@example.com" };
}

// ====================================================================
// 2. SHOPPING CART LOGIC
// ====================================================================

function addToCart(productId, quantity = 1) {
    const products = getProducts();
    let cart = getCart();
    
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += parseInt(quantity);
    } else {
        cart.push({ ...product, quantity: parseInt(quantity) });
    }
    
    saveCart(cart);
    // TODO: Replace with Toast Notification instead of alert
    alert(`${quantity} x ${product.name} added to cart!`); 
    
    // If on cart page, update immediately
    if (window.location.pathname.includes('cart.html')) renderCart();
}

function removeFromCart(productId) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== productId);
    saveCart(cart);
    renderCart(); // Refresh view
    // If on checkout page, refresh view
    if (window.location.pathname.includes('checkout.html')) renderCheckoutSummary();
}

function placeOrder(formData = {}) {
    const cart = getCart();
    if (cart.length === 0) {
        // TODO: Replace with Toast Notification
        alert("Cart is empty.");
        return;
    }

    const user = getCurrentUser();
    
    // Financials
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 15.00;
    const tax = subtotal * 0.05; // 5%
    const total = subtotal + shipping + tax;

    const newOrder = {
        id: Date.now(),
        customerName: formData.fullName || user.name,
        customerEmail: formData.email || user.email,
        shippingAddress: formData.address || "N/A",
        items: cart,
        subtotal: subtotal,
        shipping: shipping,
        tax: tax,
        total: total,
        status: 'Pending',
        date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString()
    };

    const orders = getOrders();
    orders.push(newOrder);
    saveOrders(orders);

    saveCart([]); // Clear Cart
    return newOrder;
}

// ====================================================================
// 3. AUTHENTICATION LOGIC
// ====================================================================

function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('email-input').value;
    const password = document.getElementById('password-input').value;
    const errorMsg = document.getElementById('error-message');

    const users = getUsers();
    // In a real app, you would hash the password (e.g., using bcrypt)
    const user = users.find(u => u.email === email && u.password === password); 

    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        // TODO: Replace with Toast Notification
        alert("Login Successful!");
        window.location.href = 'home.html';
    } else {
        errorMsg.innerText = "Invalid email or password.";
        errorMsg.style.color = "red";
    }
}

function handleSignup(e) {
    e.preventDefault();
    const fname = document.getElementById('fname-input')?.value || document.getElementById('fullName')?.value; // Fallback
    const email = document.getElementById('email-input').value;
    const password = document.getElementById('password-input').value;
    
    // Check repeat password if exists
    const repeatPass = document.getElementById('repeat-password-input');
    if (repeatPass && repeatPass.value !== password) {
        // TODO: Replace with custom error message UI
        alert("Passwords do not match!");
        return;
    }

    const users = getUsers();
    if (users.find(u => u.email === email)) {
        // TODO: Replace with custom error message UI
        alert("Email already registered.");
        return;
    }

    // NOTE: Passwords should be hashed in a real application.
    users.push({ id: Date.now(), name: fname, email, password }); 
    saveUsers(users);
    // TODO: Replace with Toast Notification
    alert("Account created! Please login.");
    window.location.href = 'login.html';
}

// ====================================================================
// 4. RENDERING & UI FUNCTIONS
// ====================================================================

// --- A. Product Display (Home/Products Page) ---
function displayProducts(productsToDisplay) {
    const grid = document.getElementById("productGrid");
    if (!grid) return;

    const products = productsToDisplay || getProducts();
    grid.innerHTML = "";

    if (products.length === 0) {
        grid.innerHTML = "<p style='grid-column:1/-1;text-align:center;padding:50px;color:#666;'>No products found.</p>";
        return;
    }

    products.forEach(p => {
        const card = document.createElement("div");
        card.className = "product-card";

        // SAFE IMAGE CREATION — FIXES GALLERY UPLOAD ISSUE
        const img = document.createElement("img");
        img.alt = p.name || 'Product';
        img.style = "width:100%; height:200px; object-fit:cover; border-radius:10px;";

        // Set src safely (handles long Base64 from gallery)
        img.src = p.image || 'https://via.placeholder.com/300x300?text=No+Image';

        // Fallback if broken
        img.onerror = () => { img.src = 'https://via.placeholder.com/300x300/e74c3c/fff?text=Image+Error'; };

        // Rest of card (no change)
        card.innerHTML = `
            <h3>${p.name}</h3>
            <p>${p.description?.substring(0,50) || 'No description'}...</p>
            <p class="price">$${parseFloat(p.price || 0).toFixed(2)}</p>
            <button onclick="addToCart(${p.id})">Add to Cart</button>
        `;

        // Add image to top
        card.prepend(img);
        grid.appendChild(card);

        img.src = p.image && p.image.startsWith('data:') ? p.image : (p.image || 'https://via.placeholder.com/300x300/e74c3c/fff?text=No+Image');
    });
}
function filterProducts() {
    const searchInput = document.getElementById('productSearchInput');
    if (!searchInput) return;

    const query = searchInput.value.toLowerCase().trim();
    const allProducts = getProducts();

    if (query === "") {
        displayProducts(allProducts); 
        return;
    }

    const filtered = allProducts.filter(p => 
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query)
    );

    displayProducts(filtered); 
}

function filterByCategory(category) {
    const allProducts = getProducts();
    if (category === 'All') {
        displayProducts(allProducts);
    } else {
        // NOTE: This assumes you have added a 'category' property to your product objects.
        const filtered = allProducts.filter(p => p.category === category); 
        displayProducts(filtered);
    }
}


// --- B. Cart Page Display ---
function renderCart() {
    const tbody = document.getElementById('cartItems');
    const totalSpan = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');
    
    if (!tbody) return;

    const cart = getCart();
    tbody.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
        tbody.innerHTML = "<tr><td colspan='5' style='text-align:center;'>Your cart is empty.</td></tr>";
        if (checkoutBtn) checkoutBtn.disabled = true;
    } else {
        if (checkoutBtn) checkoutBtn.disabled = false;
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${item.name}</td>
                <td>$${item.price.toFixed(2)}</td>
                <td>${item.quantity}</td>
                <td>$${itemTotal.toFixed(2)}</td>
                <td><button class="remove-btn" onclick="removeFromCart(${item.id})">X</button></td>
            `;
            tbody.appendChild(row);
        });
    }

    if (totalSpan) totalSpan.innerText = total.toFixed(2);
}

// --- C. Checkout Page Logic ---
function renderCheckoutSummary() {
    const summaryDiv = document.getElementById('cart-items-list');
    const subtotalEl = document.getElementById('summarySubtotal');
    const shippingEl = document.getElementById('summaryShipping');
    const taxEl = document.getElementById('summaryTax');
    const totalEl = document.getElementById('summaryTotal');

    if (!summaryDiv) return;

    const cart = getCart();
    
    if (cart.length === 0) {
        summaryDiv.innerHTML = "<p>Cart is empty. Please return to the store to shop.</p>";
        // Reset totals
        [subtotalEl, shippingEl, taxEl, totalEl].forEach(el => el.innerText = "0.00");
        return;
    }

    summaryDiv.innerHTML = "";
    let subtotal = 0;

    cart.forEach(item => {
        subtotal += item.price * item.quantity;
        const p = document.createElement('p');
        p.style.fontSize = "0.9rem";
        p.style.display = "flex";
        p.style.justifyContent = "space-between";
        p.innerHTML = `<span>${item.name} (x${item.quantity})</span> <span>$${(item.price * item.quantity).toFixed(2)}</span>`;
        summaryDiv.appendChild(p);
    });

    const shipping = 15.00;
    const tax = subtotal * 0.05;
    const total = subtotal + shipping + tax;

    subtotalEl.innerText = subtotal.toFixed(2);
    shippingEl.innerText = shipping.toFixed(2);
    taxEl.innerText = tax.toFixed(2);
    totalEl.innerText = total.toFixed(2);
}

function handleCheckoutSubmit(e) {
    e.preventDefault();
    
    // Gather form data from checkout.html inputs
    const formData = {
        fullName: document.getElementById('fullName').value,
        email: document.getElementById('email').value,
        address: document.getElementById('address').value,
        city: document.getElementById('city').value,
        zip: document.getElementById('zip').value,
        country: document.getElementById('country').value
    };

    // TODO: Replace confirm with custom modal/message box
    if (confirm(`Place order for $${document.getElementById('summaryTotal').innerText}?`)) {
        placeOrder(formData);
        alert("Order successfully placed! Redirecting to Home...");
        window.location.href = "home.html";
    }
}

// --- D. Admin Product Management ---
function renderAdminProducts() {
    const tbody = document.getElementById('adminProductList');
    if (!tbody) return;

    const products = getProducts();
    tbody.innerHTML = "";

    products.forEach(p => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${p.id}</td>
            <td>${p.name}</td>
            <td>$${parseFloat(p.price).toFixed(2)}</td>
            <td>${p.image.substring(0, 10)}...</td>
            <td>
                <button class="edit-btn" onclick="editProduct(${p.id})">Edit</button>
                <button class="delete-btn" onclick="deleteProduct(${p.id})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function handleProductForm(e) {
    e.preventDefault();
    
    // 💥 FIX: Fetch all necessary form field values
    const idInput = document.getElementById('productId');
    const nameInput = document.getElementById('productName');
    const priceInput = document.getElementById('productPrice');
    const descriptionInput = document.getElementById('productDescription');
    const fileInput = document.getElementById('productImage');

    const id = idInput.value;
    const name = nameInput.value;
    const price = parseFloat(priceInput.value);
    const description = descriptionInput.value;
    
    const products = getProducts();

    // Helper to finish saving after image processing
    const saveAndRender = (imgData) => {
        if (id) {
            // Edit Mode logic
            const index = products.findIndex(p => p.id == id);
            if (index !== -1) {
                products[index].name = name;
                products[index].price = price;
                products[index].description = description;
                // Only update image if new one provided (imgData is Base64)
                if (imgData) products[index].image = imgData; 
            }
        } else {
            // Add Mode logic
            if (!name || isNaN(price) || !description) {
                 alert("Please fill out all required fields.");
                 return;
            }
            products.push({
                id: Date.now(),
                name, price, description,
                // Use Base64 string if provided, otherwise a placeholder
                image: imgData || "https://via.placeholder.com/150" 
            });
        }
        saveProducts(products);
        resetForm();
        renderAdminProducts();
    };

    // Check if a new file was selected
    if (fileInput.files.length > 0) {
        const reader = new FileReader();
        reader.onload = function(event) {
            // The result is the Base64 data URL
            saveAndRender(event.target.result); 
        };
        reader.readAsDataURL(fileInput.files[0]);
    } else {
        // If no new file, proceed immediately. For 'Add' mode, imgData will be null, 
        // triggering the placeholder URL logic inside saveAndRender.
        saveAndRender(null); 
    }
}

function deleteProduct(id) {
    // TODO: Replace confirm with custom modal/message box
    if (confirm("Delete this product?")) {
        let products = getProducts();
        products = products.filter(p => p.id !== id);
        saveProducts(products);
        renderAdminProducts();
    }
}

function editProduct(id) {
    const products = getProducts();
    const p = products.find(prod => prod.id === id);
    if (!p) return;

    document.getElementById('productId').value = p.id;
    document.getElementById('productName').value = p.name;
    document.getElementById('productPrice').value = p.price;
    document.getElementById('productDescription').value = p.description;
    
    document.getElementById('formTitle').innerText = "Edit Product";
    document.getElementById('submitBtn').innerText = "Update";
    // Not requiring image on edit
    document.getElementById('productImage').removeAttribute('required');
}

function resetForm() {
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = "";
    document.getElementById('formTitle').innerText = "Add New Product";
    document.getElementById('submitBtn').innerText = "Add Product";
    // Set required again for adding a new product
    document.getElementById('productImage').setAttribute('required', 'true');
}

// --- E. Admin Order Management ---
function renderAdminOrders() {
    const tbody = document.getElementById('adminOrderList'); // Ensure you have this ID in admin_orders.html
    if (!tbody) return; // Exit if element not found (e.g. on other pages)

    const orders = getOrders();
    tbody.innerHTML = "";

    orders.sort((a,b) => b.id - a.id).forEach(order => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${order.id}</td>
            <td>${order.customerName}</td>
            <td>$${order.total.toFixed(2)}</td>
            <td><span class="status-${order.status.toLowerCase()}">${order.status}</span></td>
            <td>
                <select onchange="updateOrderStatus(${order.id}, this.value)">
                    <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>Pending</option>
                    <option value="Shipped" ${order.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
                    <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                </select>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function updateOrderStatus(id, newStatus) {
    let orders = getOrders();
    const order = orders.find(o => o.id === id);
    if (order) {
        order.status = newStatus;
        saveOrders(orders);
        // TODO: Replace with Toast Notification
        alert("Order status updated.");
    }
    renderAdminOrders();
}

// --- F. User Profile and Order History ---
function handleLogout() {
    // TODO: Replace confirm with custom modal/message box
    if (confirm("Are you sure you want to log out?")) {
        localStorage.removeItem('currentUser');
        // TODO: Replace with Toast Notification
        alert("Logged out successfully.");
        window.location.href = 'home.html';
    }
}

function renderUserProfile() {
    const user = getCurrentUser();
    
    const welcome = document.getElementById('welcomeMessage');
    const profileName = document.getElementById('profileName');
    const profileEmail = document.getElementById('profileEmail');

    if (welcome) welcome.innerText = `Welcome, ${user.name || 'Guest'}!`;
    if (profileName) profileName.innerText = user.name || 'Guest';
    if (profileEmail) profileEmail.innerText = user.email || 'guest@example.com';
    
    renderUserOrders(user.email); 
}

function renderUserOrders(userEmail) {
    const tbody = document.getElementById('userOrderList'); 
    if (!tbody) return;

    const allOrders = getOrders();
    const userOrders = allOrders.filter(order => order.customerEmail === userEmail); 

    tbody.innerHTML = "";
    
    if (userOrders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">You have not placed any orders yet.</td></tr>';
        return;
    }

    userOrders.sort((a,b) => b.id - a.id).forEach(order => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>#${String(order.id).slice(-6)}</td>
            <td>${order.date.split(' ')[0]}</td>
            <td>$${order.total.toFixed(2)}</td>
            <td><span class="status-${order.status.toLowerCase()}">${order.status}</span></td>
            <td><button class="details-btn" onclick="showOrderDetails(${order.id})">View</button></td>
        `;
        tbody.appendChild(row);
    });
}

function showOrderDetails(orderId) {
    const orders = getOrders();
    const order = orders.find(o => o.id === orderId);

    if (order) {
        let details = `Order ID: #${String(order.id).slice(-6)}\n`;
        details += `Total: $${order.total.toFixed(2)}\n`;
        details += `Status: ${order.status}\n\n`;
        details += `Shipping Address: ${order.shippingAddress}\n\n`;
        details += "Items Ordered:\n";
        
        order.items.forEach(item => {
            details += ` - ${item.name} x ${item.quantity} ($${(item.price * item.quantity).toFixed(2)})\n`;
        });

        // TODO: Replace alert with custom modal
        alert(details);
    }
}


// ====================================================================
// 5. GLOBAL UTILITIES (Theme, Settings & Language)
// ====================================================================

// Simple Translation Data Structure
const translations = {
    'en': {
        'Home': 'Home',
        'Cart': 'Cart',
        'Profile': 'Profile',
        'View Store': 'View Store',
        'Orders': 'Orders',
        'Products': 'Products',
        'ShopEase': 'ShopEase',
        'Settings': 'Settings',
        'Theme': 'Theme:',
        'Language': 'Language:',
        'Admin Panel': 'Admin Panel',
        'Reset Data': 'Reset Data'
    },
    'am': {
        'Home': 'መግቢያ', 
        'Cart': 'ቅርጫት', 
        'Profile': 'የግል ገጽ', 
        'View Store': 'መደብሩን እይ', 
        'Orders': 'ትዕዛዞች', 
        'Products': 'እቃዎች', 
        'ShopEase': 'ሱቅ በቀላሉ', 
        'Settings': 'ማስተካከያዎች', 
        'Theme': 'ገጽታ:', 
        'Language': 'ቋንቋ:', 
        'Admin Panel': 'አስተዳዳሪ', 
        'Reset Data': 'ዳታ አጥፋ' 
    }
};

/**
 * Gets the translated text for a given key and language.
 */
function getTranslation(key, lang) {
    return translations[lang][key] || key;
}

/**
 * Applies translations to all relevant elements on the current page.
 */
function applyTranslation(language) {
    const isAmharic = language === 'am';
    
    document.body.classList.toggle('lang-am', isAmharic);
    
    // 1. Header Navigation & Logo
    const logo = document.querySelector('.logo');
    if (logo) logo.innerText = getTranslation('ShopEase', language);
    
    const navLinks = document.querySelectorAll('header nav a');
    navLinks.forEach(link => {
        // Use the link's current English text as the key
        const key = link.getAttribute('data-key') || link.innerText.trim();
        link.setAttribute('data-key', key); // Store original key
        link.innerText = getTranslation(key, language);
    });

    // 2. Settings Menu Items
    const settingsMenu = document.getElementById('settingsMenu');
    if (settingsMenu) {
        settingsMenu.querySelector('h3').innerText = getTranslation('Settings', language);
        
        // Theme label
        settingsMenu.querySelector('.setting-item span:first-child').innerText = getTranslation('Theme', language);

        // Language label
        settingsMenu.querySelector('#language-select').closest('.setting-item').querySelector('span').innerText = getTranslation('Language', language);
        
        // Admin link
        const adminLink = settingsMenu.querySelector('a[href="admin_products.html"]');
        if(adminLink) adminLink.innerText = getTranslation('Admin Panel', language);

        // Reset button
        const resetButton = document.getElementById('resetDataBtn');
        if(resetButton) resetButton.innerText = getTranslation('Reset Data', language);
    }
    
    localStorage.setItem('language', language);
}

function changeLanguage() {
    const select = document.getElementById('language-select');
    if (!select) return;

    const language = select.value;
    applyTranslation(language);
    // TODO: Replace alert with custom modal
    alert(`ቋንቋ ወደ ${language === 'am' ? 'አማርኛ' : 'English'} ተቀይሯል / Language switched to ${language === 'am' ? 'Amharic' : 'English'}`);
}

function toggleSettingsPanel() {
    const menu = document.getElementById('settingsMenu');
    if (menu) menu.classList.toggle('open');
}

function toggleTheme(mode) {
    if (mode === 'dark') {
        document.body.classList.add('dark-mode');
        localStorage.setItem('theme', 'dark');
    } else {
        document.body.classList.remove('dark-mode');
        localStorage.setItem('theme', 'light');
    }
}

function resetLocalData() {
    // TODO: Replace confirm with custom modal/message box
    if (confirm("Reset ALL data (Products, Cart, Users, Orders)?")) {
        localStorage.clear();
        location.reload();
    }
}

// ====================================================================
// 6. INITIALIZATION (On Page Load)
// ====================================================================

document.addEventListener('DOMContentLoaded', () => {
    // 1. Load Theme and Language
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') document.body.classList.add('dark-mode');

    const savedLanguage = localStorage.getItem('language') || 'en';
    const langSelect = document.getElementById('language-select');

    if (langSelect) {
        langSelect.value = savedLanguage;
        applyTranslation(savedLanguage); 
    }

    const path = window.location.pathname;

    // 2. Route Logic
    if (path.includes('home.html') || path.includes('products.html')) {
        displayProducts();
    }

    if (path.includes('cart.html')) {
        renderCart();
    }

    if (path.includes('checkout.html')) {
        renderCheckoutSummary();
        const checkoutForm = document.getElementById('checkoutForm');
        if (checkoutForm) checkoutForm.addEventListener('submit', handleCheckoutSubmit);
    }
    
    if (path.includes('profile.html')) {
        renderUserProfile();
    }

    if (path.includes('admin_products.html')) {
        renderAdminProducts();
        const form = document.getElementById('productForm');
        if (form) form.addEventListener('submit', handleProductForm);
    }
    
    if (path.includes('admin_orders.html')) {
        renderAdminOrders();
    }

    // 3. Auth Listeners
    const loginForm = document.getElementById('form'); 
    if (loginForm) {
        if (path.includes('login.html')) {
            loginForm.addEventListener('submit', handleLogin);
        } else if (path.includes('signup.html')) {
            loginForm.addEventListener('submit', handleSignup);
        }
    }
    
    // Fallback for forms that might not have the ID 'form'
    if ((path.includes('login.html') || path.includes('signup.html')) && !loginForm) {
       document.querySelector('form')?.addEventListener('submit', path.includes('login.html') ? handleLogin : handleSignup);
    }
});