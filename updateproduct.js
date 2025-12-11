// updateproduct.js - Update Product Functionality Module

// Update Product Variables
let deletedProducts = [];
let productHistory = [];
let lastDeletedProduct = null;
let undoTimeout = null;
let editingProductIndex = -1;
let editUploadedImages = [];

// Subcategories mapping
const subcategories = {
    electronics: ['Smartphones', 'Laptops', 'Headphones', 'Wearables'],
    fashion: ['Men', 'Women', 'Kids', 'Accessories'],
    home: ['Furniture', 'Decor', 'Kitchen', 'Bedding'],
    sports: ['Fitness', 'Outdoor', 'Team Sports', 'Swimming'],
    books: ['Fiction', 'Non-Fiction', 'Educational', 'Children'],
    beauty: ['Skincare', 'Makeup', 'Haircare', 'Fragrances']
};

// Edit Product Function
function editProduct(index) {
    editingProductIndex = index;
    const product = window.productsData[index];
    
    if (!product) {
        console.error('Product not found at index:', index);
        return;
    }
    
    // Populate form with product data
    document.getElementById('editProductId').value = product.id;
    document.getElementById('editProductIndex').value = index;
    document.getElementById('editProductName').value = product.name;
    document.getElementById('editProductDescription').value = product.description || '';
    document.getElementById('editProductPrice').value = parseFloat(product.price.replace('$', ''));
    document.getElementById('editProductSKU').value = product.sku || product.id.replace('#', '');
    document.getElementById('editProductWeight').value = product.weight || '';
    document.getElementById('editProductStock').value = product.stock;
    document.getElementById('editProductTags').value = product.tags || '';
    document.getElementById('editProductMaterial').value = product.material || '';
    document.getElementById('editReorderThreshold').value = product.reorderThreshold || 5;
    document.getElementById('editProductStatus').value = product.status || 'active';
    
    // Set category
    const categorySelect = document.getElementById('editProductCategory');
    const category = product.category.toLowerCase();
    categorySelect.value = category;
    
    // Trigger subcategory update
    const event = new Event('change');
    categorySelect.dispatchEvent(event);
    
    // Set subcategory if exists
    if (product.subcategory) {
        setTimeout(() => {
            const subcategorySelect = document.getElementById('editProductSubcategory');
            if (subcategorySelect) {
                subcategorySelect.value = product.subcategory;
            }
        }, 100);
    }
    
    // Set attributes
    if (product.sizes) {
        product.sizes.forEach(size => {
            const checkbox = document.querySelector(`#editSizeOptions input[value="${size}"]`);
            if (checkbox) checkbox.checked = true;
        });
    }
    
    if (product.colors) {
        product.colors.forEach(color => {
            const checkbox = document.querySelector(`#editColorOptions input[value="${color}"]`);
            if (checkbox) checkbox.checked = true;
        });
    }
    
    // Load images
    editUploadedImages = [];
    if (product.images && product.images.length > 0) {
        product.images.forEach((imageUrl, imgIndex) => {
            editUploadedImages.push({
                url: imageUrl,
                isExisting: true,
                index: imgIndex
            });
        });
    }
    updateEditImagePreview();
    
    // Reset tabs
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    const basicTab = document.querySelector('.tab-btn[data-tab="basic"]');
    const basicContent = document.getElementById('tab-basic');
    
    if (basicTab) basicTab.classList.add('active');
    if (basicContent) basicContent.classList.add('active');
    
    // Show modal
    const editModal = document.getElementById('editProductModal');
    if (editModal) {
        editModal.style.display = 'flex';
    }
}

// Update Edit Image Preview
function updateEditImagePreview() {
    const previewArea = document.getElementById('editImagePreview');
    if (!previewArea) return;
    
    previewArea.innerHTML = '';
    
    editUploadedImages.forEach((image, index) => {
        const previewItem = document.createElement('div');
        previewItem.className = 'preview-item';
        previewItem.innerHTML = `
            <img src="${image.url}" alt="Preview ${index + 1}">
            <button class="remove-image" onclick="removeEditImage(${index})">&times;</button>
        `;
        previewArea.appendChild(previewItem);
    });
}

// Remove edit image
function removeEditImage(index) {
    editUploadedImages.splice(index, 1);
    updateEditImagePreview();
}

// Setup Edit Form
function setupEditForm() {
    const editForm = document.getElementById('editProductForm');
    const cancelEditBtn = document.getElementById('cancelEdit');
    const editModal = document.getElementById('editProductModal');
    
    if (!editForm || !editModal) {
        console.warn('Edit form elements not found');
        return;
    }
    
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            
            // Update active tab
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            const tabContent = document.getElementById(`tab-${tabId}`);
            if (tabContent) {
                tabContent.classList.add('active');
            }
        });
    });
    
    // Edit image upload
    const editUploadArea = document.getElementById('editImageUploadArea');
    const editFileInput = document.getElementById('editFileInput');
    
    if (editUploadArea && editFileInput) {
        editUploadArea.addEventListener('click', (e) => {
            if (!e.target.closest('.preview-item')) {
                editFileInput.click();
            }
        });
        
        editFileInput.addEventListener('change', (e) => {
            handleEditFiles(e.target.files);
        });
    }
    
    // Cancel edit
    if (cancelEditBtn) {
        cancelEditBtn.addEventListener('click', () => {
            editModal.style.display = 'none';
            resetEditForm();
        });
    }
    
    // Edit form submission
    editForm.addEventListener('submit', handleEditFormSubmit);
    
    // Edit category dropdown
    const editCategorySelect = document.getElementById('editProductCategory');
    const editSubcategorySelect = document.getElementById('editProductSubcategory');
    
    if (editCategorySelect && editSubcategorySelect) {
        editCategorySelect.addEventListener('change', (e) => {
            const category = e.target.value;
            editSubcategorySelect.innerHTML = '<option value="">Select Subcategory</option>';
            
            if (category && subcategories[category]) {
                subcategories[category].forEach(sub => {
                    const option = document.createElement('option');
                    option.value = sub.toLowerCase();
                    option.textContent = sub;
                    editSubcategorySelect.appendChild(option);
                });
            }
        });
    }
    
    // Close modal when clicking outside
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) {
            editModal.style.display = 'none';
            resetEditForm();
        }
    });
    
    // Close modal with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && editModal.style.display === 'flex') {
            editModal.style.display = 'none';
            resetEditForm();
        }
    });
}

// Handle edit files upload
function handleEditFiles(files) {
    const maxFiles = 5;
    const maxSize = 5 * 1024 * 1024;
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    
    if (editUploadedImages.length + files.length > maxFiles) {
        alert(`Maximum ${maxFiles} images allowed`);
        return;
    }
    
    Array.from(files).forEach(file => {
        if (!allowedTypes.includes(file.type)) {
            alert(`Invalid file type: ${file.name}. Please upload JPG, PNG, or WebP images.`);
            return;
        }
        
        if (file.size > maxSize) {
            alert(`File too large: ${file.name}. Maximum size is 5MB.`);
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            const imageUrl = e.target.result;
            editUploadedImages.push({
                file: file,
                url: imageUrl,
                isExisting: false
            });
            updateEditImagePreview();
        };
        reader.readAsDataURL(file);
    });
}

// Handle edit form submission
function handleEditFormSubmit(e) {
    e.preventDefault();
    
    const index = parseInt(document.getElementById('editProductIndex').value);
    if (isNaN(index) || index < 0 || index >= window.productsData.length) {
        alert('Invalid product index');
        return;
    }
    
    const originalProduct = window.productsData[index];
    const updatedProduct = collectEditFormData();
    
    // Check for concurrent modification
    if (originalProduct.lastModified && updatedProduct.lastModified !== originalProduct.lastModified) {
        showConflictWarning(originalProduct, updatedProduct);
        return;
    }
    
    // Save to history before updating
    saveToHistory(originalProduct, updatedProduct, 'update');
    
    // Update product
    updatedProduct.lastModified = Date.now();
    window.productsData[index] = updatedProduct;
    
    // Update table
    if (typeof window.populateProductsTable === 'function') {
        window.populateProductsTable();
    }
    
    // Hide modal
    document.getElementById('editProductModal').style.display = 'none';
    
    // Reset form
    resetEditForm();
    
    // Show success message
    showSuccessNotification('Product updated successfully!');
}

// Collect edit form data
function collectEditFormData() {
    const name = document.getElementById('editProductName').value;
    const price = document.getElementById('editProductPrice').value;
    const sku = document.getElementById('editProductSKU').value;
    const category = document.getElementById('editProductCategory').value;
    const stock = parseInt(document.getElementById('editProductStock').value);
    const status = document.getElementById('editProductStatus').value;
    
    // Collect attributes
    const sizes = [];
    document.querySelectorAll('#editSizeOptions input:checked').forEach(cb => {
        sizes.push(cb.value);
    });
    
    const colors = [];
    document.querySelectorAll('#editColorOptions input:checked').forEach(cb => {
        colors.push(cb.value);
    });
    
    return {
        id: document.getElementById('editProductId').value,
        name: name,
        description: document.getElementById('editProductDescription').value,
        category: category.charAt(0).toUpperCase() + category.slice(1),
        subcategory: document.getElementById('editProductSubcategory').value,
        price: `$${parseFloat(price).toFixed(2)}`,
        stock: stock,
        status: status,
        sku: sku,
        weight: document.getElementById('editProductWeight').value || undefined,
        tags: document.getElementById('editProductTags').value || undefined,
        material: document.getElementById('editProductMaterial').value || undefined,
        sizes: sizes.length > 0 ? sizes : undefined,
        colors: colors.length > 0 ? colors : undefined,
        images: editUploadedImages.map(img => img.url),
        reorderThreshold: parseInt(document.getElementById('editReorderThreshold').value) || 5,
        lastModified: Date.now()
    };
}

// Reset edit form
function resetEditForm() {
    editUploadedImages = [];
    updateEditImagePreview();
    editingProductIndex = -1;
}

// Stock adjustment
function adjustStock(action, amount) {
    const stockInput = document.getElementById('editProductStock');
    if (!stockInput) return;
    
    let currentStock = parseInt(stockInput.value) || 0;
    
    if (action === 'add') {
        currentStock += amount;
    } else if (action === 'subtract') {
        currentStock = Math.max(0, currentStock - amount);
    }
    
    stockInput.value = currentStock;
}

// Delete Product with Undo
function confirmDelete(index) {
    const product = window.productsData[index];
    lastDeletedProduct = {
        index: index,
        product: { ...product },
        timestamp: Date.now()
    };
    
    // Store in deleted products
    deletedProducts.push({
        ...product,
        deletedAt: new Date().toISOString(),
        deletedBy: 'Admin User',
        originalIndex: index
    });
    
    // Remove from products data
    window.productsData.splice(index, 1);
    
    // Update table
    if (typeof window.populateProductsTable === 'function') {
        window.populateProductsTable();
    }
    
    // Show undo notification
    showUndoNotification();
    
    // Save to history
    saveToHistory(product, null, 'delete');
}

// Show undo notification
function showUndoNotification() {
    const notification = document.getElementById('undoNotification');
    if (!notification) return;
    
    notification.style.display = 'block';
    
    // Auto hide after 10 seconds
    clearTimeout(undoTimeout);
    undoTimeout = setTimeout(() => {
        hideUndoNotification();
        lastDeletedProduct = null;
    }, 10000);
}

// Hide undo notification
function hideUndoNotification() {
    const notification = document.getElementById('undoNotification');
    if (!notification) return;
    
    notification.style.display = 'none';
    lastDeletedProduct = null;
}

// Undo delete
function setupUndoFunctionality() {
    const undoBtn = document.getElementById('undoDeleteBtn');
    if (undoBtn) {
        undoBtn.addEventListener('click', undoDelete);
    }
}

function undoDelete() {
    if (!lastDeletedProduct) return;
    
    // Restore product
    window.productsData.splice(lastDeletedProduct.index, 0, lastDeletedProduct.product);
    
    // Remove from deleted products
    deletedProducts.pop();
    
    // Update table
    if (typeof window.populateProductsTable === 'function') {
        window.populateProductsTable();
    }
    
    // Hide notification
    hideUndoNotification();
    
    // Show success message
    showSuccessNotification('Product restored successfully!');
    
    // Save to history
    saveToHistory(null, lastDeletedProduct.product, 'restore');
}

// Restore Products Functionality
function showRestoreModal() {
    populateDeletedProductsTable();
    const restoreModal = document.getElementById('restoreModal');
    if (restoreModal) {
        restoreModal.style.display = 'flex';
    }
}

function populateDeletedProductsTable() {
    const tableBody = document.getElementById('deletedProductsTable');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    if (deletedProducts.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; padding: 40px;">
                    <i class="far fa-trash-alt" style="font-size: 2rem; color: #bdc3c7;"></i>
                    <p>No deleted products to restore</p>
                </td>
            </tr>
        `;
        return;
    }
    
    deletedProducts.forEach((product, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${product.id}</td>
            <td>${product.name}</td>
            <td>${new Date(product.deletedAt).toLocaleDateString()}</td>
            <td>${product.deletedBy}</td>
            <td>
                <button class="icon-btn restore-btn" onclick="restoreSingleProduct(${index})" title="Restore">
                    <i class="fas fa-redo"></i>
                </button>
                <button class="icon-btn delete" onclick="permanentDelete(${index})" title="Delete Permanently">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function restoreSingleProduct(deletedIndex) {
    const product = deletedProducts[deletedIndex];
    
    // Restore to products
    window.productsData.push(product);
    
    // Remove from deleted products
    deletedProducts.splice(deletedIndex, 1);
    
    // Update tables
    if (typeof window.populateProductsTable === 'function') {
        window.populateProductsTable();
    }
    populateDeletedProductsTable();
    
    // Show success message
    showSuccessNotification('Product restored successfully!');
    
    // Save to history
    saveToHistory(null, product, 'restore');
}

function restoreAllProducts() {
    if (deletedProducts.length === 0) {
        alert('No products to restore');
        return;
    }
    
    if (confirm(`Restore all ${deletedProducts.length} deleted products?`)) {
        // Restore all products
        deletedProducts.forEach(product => {
            window.productsData.push(product);
        });
        
        // Clear deleted products
        deletedProducts = [];
        
        // Update tables
        if (typeof window.populateProductsTable === 'function') {
            window.populateProductsTable();
        }
        populateDeletedProductsTable();
        
        // Close modal
        const restoreModal = document.getElementById('restoreModal');
        if (restoreModal) {
            restoreModal.style.display = 'none';
        }
        
        // Show success message
        showSuccessNotification('All products restored successfully!');
    }
}

function permanentDelete(deletedIndex) {
    const product = deletedProducts[deletedIndex];
    
    if (confirm(`Permanently delete "${product.name}"? This action cannot be undone.`)) {
        // Remove from deleted products
        deletedProducts.splice(deletedIndex, 1);
        
        // Update table
        populateDeletedProductsTable();
        
        // Show success message
        showSuccessNotification('Product permanently deleted!');
    }
}

// History Log
function saveToHistory(oldProduct, newProduct, action) {
    const historyItem = {
        timestamp: Date.now(),
        action: action,
        oldProduct: oldProduct,
        newProduct: newProduct,
        user: 'Admin User',
        ip: '127.0.0.1'
    };
    
    productHistory.unshift(historyItem);
    
    // Keep only last 50 history items
    if (productHistory.length > 50) {
        productHistory.pop();
    }
    
    // Update history display if it exists
    updateHistoryDisplay();
}

function updateHistoryDisplay() {
    const historyContainer = document.getElementById('historyContainer');
    if (!historyContainer) return;
    
    historyContainer.innerHTML = '';
    
    productHistory.slice(0, 10).forEach(item => {
        const historyItem = document.createElement('div');
        historyItem.className = `history-item ${item.action}`;
        
        let actionText = '';
        switch(item.action) {
            case 'create':
                actionText = `Added "${item.newProduct.name}"`;
                break;
            case 'update':
                actionText = `Updated "${item.newProduct.name}"`;
                break;
            case 'delete':
                actionText = `Deleted "${item.oldProduct.name}"`;
                break;
            case 'restore':
                actionText = `Restored "${item.newProduct.name}"`;
                break;
        }
        
        historyItem.innerHTML = `
            <div>${actionText}</div>
            <div class="history-meta">
                ${new Date(item.timestamp).toLocaleString()} by ${item.user}
            </div>
        `;
        
        historyContainer.appendChild(historyItem);
    });
}

// Conflict Warning
function showConflictWarning(originalProduct, updatedProduct) {
    // In a real application, this would show a detailed diff
    // For now, just show a confirmation
    if (confirm('This product was modified by another user. Do you want to overwrite their changes?')) {
        // Proceed with update
        updatedProduct.lastModified = Date.now();
        window.productsData[editingProductIndex] = updatedProduct;
        
        if (typeof window.populateProductsTable === 'function') {
            window.populateProductsTable();
        }
        
        const editModal = document.getElementById('editProductModal');
        if (editModal) {
            editModal.style.display = 'none';
        }
        
        resetEditForm();
        showSuccessNotification('Product updated successfully!');
    }
}

// Success Notification
function showSuccessNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'undo-notification';
    notification.style.backgroundColor = '#27ae60';
    notification.innerHTML = `
        <div class="undo-content">
            <span>${message}</span>
            <button class="undo-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 3000);
}

// Archive product
function archiveProduct(index) {
    const product = window.productsData[index];
    
    if (confirm(`Archive "${product.name}"? Archived products will not be visible to customers.`)) {
        // Save to history
        const oldProduct = { ...product };
        product.status = 'archived';
        
        // Update table
        if (typeof window.populateProductsTable === 'function') {
            window.populateProductsTable();
        }
        
        // Save to history
        saveToHistory(oldProduct, product, 'update');
        
        // Show success message
        showSuccessNotification('Product archived successfully!');
    }
}

// Restore from archive
function restoreFromArchive(index) {
    const product = window.productsData[index];
    
    if (confirm(`Restore "${product.name}" from archive?`)) {
        // Save to history
        const oldProduct = { ...product };
        product.status = 'active';
        
        // Update table
        if (typeof window.populateProductsTable === 'function') {
            window.populateProductsTable();
        }
        
        // Save to history
        saveToHistory(oldProduct, product, 'update');
        
        // Show success message
        showSuccessNotification('Product restored from archive!');
    }
}

// Update product table to include archive/restore buttons
function updateProductTableRow(row, product, index) {
    // Add archive/restore buttons based on status
    const actionsCell = row.querySelector('.actions');
    if (!actionsCell) return;
    
    // Remove existing archive/restore buttons
    const existingArchiveBtn = actionsCell.querySelector('.archive-btn');
    const existingRestoreBtn = actionsCell.querySelector('.restore-btn');
    if (existingArchiveBtn) existingArchiveBtn.remove();
    if (existingRestoreBtn) existingRestoreBtn.remove();
    
    // Add appropriate button
    if (product.status === 'archived') {
        const restoreBtn = document.createElement('button');
        restoreBtn.className = 'icon-btn restore-btn';
        restoreBtn.title = 'Restore from Archive';
        restoreBtn.innerHTML = '<i class="fas fa-redo"></i>';
        restoreBtn.onclick = () => restoreFromArchive(index);
        
        // Insert before delete button
        const deleteBtn = actionsCell.querySelector('.delete');
        if (deleteBtn) {
            actionsCell.insertBefore(restoreBtn, deleteBtn);
        } else {
            actionsCell.appendChild(restoreBtn);
        }
    } else if (product.status !== 'archived') {
        const archiveBtn = document.createElement('button');
        archiveBtn.className = 'icon-btn archive-btn';
        archiveBtn.title = 'Archive Product';
        archiveBtn.innerHTML = '<i class="fas fa-archive"></i>';
        archiveBtn.onclick = () => archiveProduct(index);
        
        // Insert before delete button
        const deleteBtn = actionsCell.querySelector('.delete');
        if (deleteBtn) {
            actionsCell.insertBefore(archiveBtn, deleteBtn);
        } else {
            actionsCell.appendChild(archiveBtn);
        }
    }
}

// Initialize Update Product Module
function initUpdateProduct() {
    setupEditForm();
    setupUndoFunctionality();
    
    // Add Restore button to header if not exists
    const productsHeader = document.querySelector('#products .section-header div');
    if (productsHeader && !productsHeader.querySelector('.restore-modal-btn')) {
        const restoreBtn = document.createElement('button');
        restoreBtn.className = 'secondary-btn restore-modal-btn';
        restoreBtn.style.marginRight = '10px';
        restoreBtn.innerHTML = '<i class="fas fa-trash-restore"></i> Restore';
        restoreBtn.onclick = showRestoreModal;
        productsHeader.insertBefore(restoreBtn, productsHeader.firstChild);
    }
}

// Make functions globally available
window.editProduct = editProduct;
window.removeEditImage = removeEditImage;
window.adjustStock = adjustStock;
window.confirmDelete = confirmDelete;
window.hideUndoNotification = hideUndoNotification;
window.showRestoreModal = showRestoreModal;
window.restoreSingleProduct = restoreSingleProduct;
window.restoreAllProducts = restoreAllProducts;
window.permanentDelete = permanentDelete;
window.archiveProduct = archiveProduct;
window.restoreFromArchive = restoreFromArchive;
window.initUpdateProduct = initUpdateProduct;

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUpdateProduct);
} else {
    initUpdateProduct();
}