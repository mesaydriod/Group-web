// DOM Elements
const menuItems = document.querySelectorAll('.menu-item');
const dashboardSections = document.querySelectorAll('.dashboard-section');
const menuToggle = document.getElementById('menuToggle');
const sidebar = document.querySelector('.sidebar');
const currentDateElement = document.getElementById('currentDate');
const productsTableBody = document.getElementById('productsTableBody');
const productSearch = document.getElementById('productSearch');
const prevPageBtn = document.getElementById('prevPage');
const nextPageBtn = document.getElementById('nextPage');
const currentPageSpan = document.getElementById('currentPage');
const totalPagesSpan = document.getElementById('totalPages');

// Use the SAME products as your main site
function getProducts() {
    let products = localStorage.getItem('products');
    if (!products) {
        // If no products exist yet, use your original initialProducts from script.js
        const initialProducts = [
            { id: 1, name: "Smartphone", price: 499.00, image: "imaig/ipo.jpg", description: "Flagship phone with high-res camera." },
            { id: 2, name: "Wireless Headphones", price: 99.00, image: "imaig/head.jpg", description: "Noise-cancelling over-ear headphones." },
            // ... add more if you want
        ];
        localStorage.setItem('products', JSON.stringify(initialProducts));
        return initialProducts;
    }
    return JSON.parse(products);
}

function getSampleProducts() {
    return [
        {
            id: '#PROD-1001',
            name: 'Wireless Headphones',
            category: 'Electronics',
            price: '$89.99',
            stock: 15,
            status: 'active',
            sku: 'PROD-1001',
            description: 'High-quality wireless headphones with noise cancellation',
            createdAt: '2025-01-15T10:30:00Z'
        },
        {
            id: '#PROD-1002',
            name: 'Smart Watch Series 5',
            category: 'Electronics',
            price: '$299.99',
            stock: 3,
            status: 'low-stock',
            sku: 'PROD-1002',
            description: 'Latest smartwatch with health monitoring features',
            createdAt: '2025-01-20T14:45:00Z'
        },
        {
            id: '#PROD-1003',
            name: 'USB-C Charger',
            category: 'Accessories',
            price: '$24.99',
            stock: 8,
            status: 'active',
            sku: 'PROD-1003',
            description: 'Fast charging USB-C power adapter',
            createdAt: '2025-01-25T09:15:00Z'
        },
        {
            id: '#PROD-1004',
            name: 'Laptop Backpack',
            category: 'Bags',
            price: '$49.99',
            stock: 25,
            status: 'active',
            sku: 'PROD-1004',
            description: 'Water-resistant laptop backpack with multiple compartments',
            createdAt: '2025-02-01T11:20:00Z'
        },
        {
            id: '#PROD-1005',
            name: 'Wireless Mouse',
            category: 'Electronics',
            price: '$34.99',
            stock: 42,
            status: 'active',
            sku: 'PROD-1005',
            description: 'Ergonomic wireless mouse with long battery life',
            createdAt: '2025-02-05T16:30:00Z'
        }
    ];
}

function getProductStatus(product) {
    if (product.status === 'draft') return 'draft';
    if (product.stock === 0) return 'out-of-stock';
    if (product.stock <= 5) return 'low-stock';
    return 'active';
}

// Initialize products
let sampleProducts = getProducts();
let filteredProducts = [...sampleProducts];

// Pagination variables
let currentPage = 1;
const itemsPerPage = 5;

// Initialize current date
function updateCurrentDate() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    currentDateElement.textContent = now.toLocaleDateString('en-US', options);
}

// Navigation functionality
menuItems.forEach(item => {
    item.addEventListener('click', () => {
        // Remove active class from all menu items
        menuItems.forEach(i => i.classList.remove('active'));
        
        // Add active class to clicked item
        item.classList.add('active');
        
        // Hide all sections
        dashboardSections.forEach(section => {
            section.classList.remove('active');
        });
        
        // Show selected section
        const targetId = item.getAttribute('data-target');
        const targetSection = document.getElementById(targetId);
        if (targetSection) {
            targetSection.classList.add('active');
            
            // Update page title
            const pageTitle = document.querySelector('.page-title');
            pageTitle.textContent = targetSection.querySelector('.section-header h2')?.textContent || 
                                  item.textContent.trim();
            
            // Load section-specific data
            if (targetId === 'products') {
                refreshProducts();
            }
        }
    });
});

// Refresh products from localStorage
function refreshProducts() {
    sampleProducts = getProducts();
    filteredProducts = [...sampleProducts];
    currentPage = 1;
    loadProductsTable();
}

// Load products table
function loadProductsTable() {
    if (!productsTableBody) return;
    
    // Calculate pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageProducts = filteredProducts.slice(startIndex, endIndex);
    
    // Clear existing rows
    productsTableBody.innerHTML = '';
    
    if (pageProducts.length === 0) {
        productsTableBody.innerHTML = `
            <tr class="no-results">
                <td colspan="7" style="text-align: center; padding: 40px;">
                    <i class="fas fa-search" style="font-size: 2rem; color: #bdc3c7; margin-bottom: 10px;"></i>
                    <p>No products found</p>
                    ${filteredProducts.length === 0 ? '<p>Add your first product!</p>' : ''}
                </td>
            </tr>
        `;
        return;
    }
    
    // Add products rows
    pageProducts.forEach((product, index) => {
        const row = document.createElement('tr');
        
        // Determine status badge
        let statusBadge = '';
        switch(product.status) {
            case 'active':
                statusBadge = '<span class="status active">Active</span>';
                break;
            case 'low-stock':
                statusBadge = '<span class="status low-stock">Low Stock</span>';
                break;
            case 'out-of-stock':
                statusBadge = '<span class="status out-of-stock">Out of Stock</span>';
                break;
            case 'draft':
                statusBadge = '<span class="status draft">Draft</span>';
                break;
            default:
                statusBadge = '<span class="status active">Active</span>';
        }
        
        row.innerHTML = `
            <td>${product.id}</td>
            <td>${product.name}</td>
            <td>${product.category}</td>
            <td>${product.price}</td>
            <td>${product.stock}</td>
            <td>${statusBadge}</td>
            <td class="actions">
                <a href="update-product.html?id=${product.id.substring(1)}" class="icon-btn edit" title="Edit">
                    <i class="fas fa-edit"></i>
                </a>
                <button class="icon-btn delete" title="Delete" onclick="confirmDeleteProduct('${product.id}', '${product.name}')">
                    <i class="fas fa-trash"></i>
                </button>
                <button class="icon-btn view" title="View" onclick="viewProductDetails('${product.id}')">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        `;
        
        productsTableBody.appendChild(row);
    });
    
    // Update pagination info
    updatePagination();
}

// Update pagination controls
function updatePagination() {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    
    currentPageSpan.textContent = currentPage;
    totalPagesSpan.textContent = totalPages;
    
    // Enable/disable buttons
    prevPageBtn.disabled = currentPage === 1;
    nextPageBtn.disabled = currentPage === totalPages || totalPages === 0;
    
    // Update button states
    prevPageBtn.classList.toggle('disabled', currentPage === 1);
    nextPageBtn.classList.toggle('disabled', currentPage === totalPages || totalPages === 0);
}

// Search products
if (productSearch) {
    productSearch.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        filterProducts(searchTerm);
    });
}

// Filter products by search term and status
function filterProducts(searchTerm = '', statusFilter = 'all') {
    filteredProducts = sampleProducts.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm) ||
                             product.category.toLowerCase().includes(searchTerm) ||
                             product.id.toLowerCase().includes(searchTerm) ||
                             (product.sku && product.sku.toLowerCase().includes(searchTerm));
        
        const matchesStatus = statusFilter === 'all' || product.status === statusFilter;
        
        return matchesSearch && matchesStatus;
    });
    
    currentPage = 1; // Reset to first page
    loadProductsTable();
}

// Status filter
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('filter-btn')) {
        // Update active filter button
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        e.target.classList.add('active');
        
        // Apply filter
        const filter = e.target.getAttribute('data-filter');
        filterProducts(productSearch.value.toLowerCase(), filter);
    }
});

// Pagination event listeners
if (prevPageBtn) {
    prevPageBtn.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            loadProductsTable();
        }
    });
}

if (nextPageBtn) {
    nextPageBtn.addEventListener('click', () => {
        const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
        if (currentPage < totalPages) {
            currentPage++;
            loadProductsTable();
        }
    });
}

function confirmDeleteProduct(productId, productName) {
    if (confirm(`Delete "${productName}" permanently?`)) {
        let products = getProducts();
        products = products.filter(p => p.id !== parseInt(productId));
        localStorage.setItem('products', JSON.stringify(products));
        
        // Refresh table
        refreshProducts();
        alert(`${productName} deleted successfully!`);
    }
}

// View product details
function viewProductDetails(productId) {
    // First check sampleProducts
    let product = sampleProducts.find(p => p.id === productId);
    
    // If not found, check localStorage for full details
    if (!product) {
        const storedProducts = localStorage.getItem('products');
        if (storedProducts) {
            const products = JSON.parse(storedProducts);
            const fullProduct = products.find(p => p.id === productId);
            if (fullProduct) {
                product = {
                    id: fullProduct.id,
                    name: fullProduct.name,
                    category: fullProduct.category,
                    price: `$${fullProduct.price}`,
                    stock: fullProduct.stock,
                    status: getProductStatus(fullProduct),
                    sku: fullProduct.sku,
                    description: fullProduct.description,
                    createdAt: fullProduct.createdAt
                };
            }
        }
    }
    
    if (!product) {
        alert('Product not found!');
        return;
    }
    
    const modal = document.getElementById('viewOrderModal');
    const content = document.getElementById('orderDetailsContent');
    
    // Format date
    const createdDate = product.createdAt ? new Date(product.createdAt).toLocaleDateString() : 'N/A';
    
    content.innerHTML = `
        <div class="product-details">
            <div class="order-detail-row">
                <span class="order-detail-label">Product ID:</span>
                <span class="order-detail-value">${product.id}</span>
            </div>
            <div class="order-detail-row">
                <span class="order-detail-label">SKU:</span>
                <span class="order-detail-value">${product.sku || 'N/A'}</span>
            </div>
            <div class="order-detail-row">
                <span class="order-detail-label">Name:</span>
                <span class="order-detail-value">${product.name}</span>
            </div>
            <div class="order-detail-row">
                <span class="order-detail-label">Category:</span>
                <span class="order-detail-value">${product.category}</span>
            </div>
            <div class="order-detail-row">
                <span class="order-detail-label">Price:</span>
                <span class="order-detail-value">${product.price}</span>
            </div>
            <div class="order-detail-row">
                <span class="order-detail-label">Stock:</span>
                <span class="order-detail-value">${product.stock} units</span>
            </div>
            <div class="order-detail-row">
                <span class="order-detail-label">Status:</span>
                <span class="order-detail-value">
                    ${product.status === 'active' ? 'Active' : 
                      product.status === 'low-stock' ? 'Low Stock' : 
                      product.status === 'out-of-stock' ? 'Out of Stock' : 
                      product.status === 'draft' ? 'Draft' : 'Unknown'}
                </span>
            </div>
            <div class="order-detail-row">
                <span class="order-detail-label">Created:</span>
                <span class="order-detail-value">${createdDate}</span>
            </div>
            <div class="order-detail-row">
                <span class="order-detail-label">Description:</span>
                <span class="order-detail-value">${product.description || 'No description'}</span>
            </div>
        </div>
        <div style="margin-top: 20px; display: flex; gap: 10px; justify-content: flex-end;">
            <a href="update-product.html?id=${product.id.substring(1)}" class="primary-btn" style="text-decoration: none;">
                <i class="fas fa-edit"></i> Edit Product
            </a>
        </div>
    `;
    
    modal.classList.add('active');
}

// Modal functionality
document.addEventListener('click', (e) => {
    // Close modal when clicking close button
    if (e.target.classList.contains('close-modal')) {
        const modal = e.target.closest('.modal');
        if (modal) {
            modal.classList.remove('active');
        }
    }
    
    // Close modal when clicking outside
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('active');
    }
});

// Close modal with Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal.active').forEach(modal => {
            modal.classList.remove('active');
        });
    }
});

// Toggle sidebar on mobile
menuToggle.addEventListener('click', () => {
    sidebar.classList.toggle('active');
});

// Close sidebar when clicking outside on mobile
document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768) {
        if (!sidebar.contains(e.target) && !menuToggle.contains(e.target) && sidebar.classList.contains('active')) {
            sidebar.classList.remove('active');
        }
    }
});

// Handle window resize
window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
        sidebar.classList.remove('active');
    }
});

// Logout functionality
const logoutBtn = document.querySelector('.logout-btn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to logout?')) {
            alert('Logged out successfully! Redirecting to login page...');
            // In real app: window.location.href = '/login.html';
        }
    });
}

// Notification click
const notifications = document.querySelector('.notifications');
if (notifications) {
    notifications.addEventListener('click', () => {
        alert('You have 3 unread notifications:\n1. New order received\n2. Low stock alert\n3. System update available');
    });
}

// Restock button functionality
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('action-btn') && e.target.textContent === 'Restock') {
        const productName = e.target.closest('.alert-item').querySelector('h4').textContent;
        alert(`Restocking ${productName}...\nThis would open a restock form in a real application.`);
    }
});

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    updateCurrentDate();
    
    // Set initial active section
    const initialSection = document.querySelector('.menu-item.active');
    if (initialSection) {
        const targetId = initialSection.getAttribute('data-target');
        const targetSection = document.getElementById(targetId);
        if (targetSection) {
            targetSection.classList.add('active');
        }
    }
    
    // Load products if products section is active
    if (document.getElementById('products')?.classList.contains('active')) {
        refreshProducts();
    }
});