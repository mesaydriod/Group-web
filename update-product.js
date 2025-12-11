// DOM Elements
const form = document.getElementById('productForm');
const steps = document.querySelectorAll('.form-step');
const stepDots = document.querySelectorAll('.step-dot');
const imageUpload = document.getElementById('imageUpload');
const imageInput = document.getElementById('imageInput');
const imagePreview = document.getElementById('imagePreview');
const successModal = document.getElementById('successModal');
const deleteModal = document.getElementById('deleteModal');
const deleteProductBtn = document.getElementById('deleteProductBtn');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
const productIdDisplay = document.getElementById('productIdDisplay');
const deleteMessage = document.getElementById('deleteMessage');

// State
let currentStep = 1;
let uploadedImages = [];
let currentProduct = null;
let productId = null;

// Get product ID from URL
function getProductIdFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id');
}

// Load product data
async function loadProduct() {
    productId = getProductIdFromURL();
    
    if (!productId) {
        alert('No product ID specified. Redirecting to dashboard...');
        window.location.href = 'admin-dashboard.html';
        return;
    }
    
    const fullId = `#${productId}`;
    productIdDisplay.textContent = `Editing: ${fullId}`;
    
    // Get product from localStorage
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    currentProduct = products.find(p => p.id === fullId);
    
    if (!currentProduct) {
        alert('Product not found. Redirecting to dashboard...');
        window.location.href = 'admin-dashboard.html';
        return;
    }
    
    // Populate form with product data
    populateForm(currentProduct);
}

// Populate form with product data
function populateForm(product) {
    // Step 1: Basic Info
    document.getElementById('name').value = product.name || '';
    document.getElementById('sku').value = product.sku || '';
    document.getElementById('category').value = product.category || '';
    document.getElementById('price').value = product.price || '';
    document.getElementById('description').value = product.description || '';
    
    // Step 2: Images & Stock
    uploadedImages = (product.images || []).map(url => ({ url }));
    updateImagePreview();
    
    document.getElementById('stock').value = product.stock || 0;
    document.getElementById('weight').value = product.weight || '';
    
    // Step 3: Attributes & Status
    const sizes = product.attributes?.sizes || [];
    const colors = product.attributes?.colors || [];
    
    // Check size checkboxes
    document.querySelectorAll('input[name="size"]').forEach(checkbox => {
        checkbox.checked = sizes.includes(checkbox.value);
        updateCheckboxStyle(checkbox);
    });
    
    // Check color checkboxes
    document.querySelectorAll('input[name="color"]').forEach(checkbox => {
        checkbox.checked = colors.includes(checkbox.value);
        updateCheckboxStyle(checkbox);
    });
    
    document.getElementById('status').value = product.status || 'active';
    document.getElementById('tags').value = product.tags?.join(', ') || '';
}

function updateCheckboxStyle(checkbox) {
    const label = checkbox.closest('label');
    if (label) {
        label.style.borderColor = checkbox.checked ? '#3498db' : '#ddd';
        label.style.background = checkbox.checked ? '#f0f8ff' : 'white';
    }
}

// Form Navigation
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('next-step')) {
        if (validateStep(currentStep)) {
            const nextStep = parseInt(e.target.dataset.next);
            goToStep(nextStep);
        }
    }
    
    if (e.target.classList.contains('prev-step')) {
        const prevStep = parseInt(e.target.dataset.prev);
        goToStep(prevStep);
    }
});

// Step Navigation
function goToStep(step) {
    // Hide current step
    document.getElementById(`step${currentStep}`).classList.remove('active');
    document.querySelector(`.step-dot[data-step="${currentStep}"]`).classList.remove('active');
    
    // Show new step
    currentStep = step;
    document.getElementById(`step${currentStep}`).classList.add('active');
    document.querySelector(`.step-dot[data-step="${currentStep}"]`).classList.add('active');
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Form Validation
function validateStep(step) {
    let isValid = true;
    
    if (step === 1) {
        const name = document.getElementById('name');
        const price = document.getElementById('price');
        const category = document.getElementById('category');
        
        // Reset errors
        clearErrors();
        
        // Validate name
        if (!name.value.trim()) {
            showError(name, 'Product name is required');
            isValid = false;
        } else if (name.value.length < 3) {
            showError(name, 'Name must be at least 3 characters');
            isValid = false;
        }
        
        // Validate price
        if (!price.value || parseFloat(price.value) <= 0) {
            showError(price, 'Price must be greater than 0');
            isValid = false;
        }
        
        // Validate category
        if (!category.value) {
            showError(category, 'Please select a category');
            isValid = false;
        }
    }
    
    return isValid;
}

function showError(input, message) {
    const errorEl = input.nextElementSibling;
    if (errorEl && errorEl.classList.contains('error')) {
        errorEl.textContent = message;
        input.style.borderColor = '#e74c3c';
    }
}

function clearErrors() {
    document.querySelectorAll('.error').forEach(el => {
        el.textContent = '';
    });
    document.querySelectorAll('input, select').forEach(el => {
        el.style.borderColor = '#ddd';
    });
}

// Image Upload
imageUpload.addEventListener('click', () => imageInput.click());

imageInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    
    // Validate files
    const validFiles = files.filter(file => {
        const maxSize = 5 * 1024 * 1024; // 5MB
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        
        if (file.size > maxSize) {
            alert(`${file.name} is too large (max 5MB)`);
            return false;
        }
        
        if (!validTypes.includes(file.type)) {
            alert(`${file.name} is not a valid image type`);
            return false;
        }
        
        if (uploadedImages.length >= 5) {
            alert('Maximum 5 images allowed');
            return false;
        }
        
        return true;
    });
    
    // Process valid files
    validFiles.forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
            uploadedImages.push({
                file: file,
                url: e.target.result
            });
            updateImagePreview();
        };
        reader.readAsDataURL(file);
    });
});

function updateImagePreview() {
    imagePreview.innerHTML = '';
    
    uploadedImages.forEach((image, index) => {
        const div = document.createElement('div');
        div.className = 'preview-item';
        div.innerHTML = `
            <img src="${image.url}" alt="Preview ${index + 1}">
            <button class="remove-image" onclick="removeImage(${index})">&times;</button>
        `;
        imagePreview.appendChild(div);
    });
}

function removeImage(index) {
    uploadedImages.splice(index, 1);
    updateImagePreview();
}

// Drag and Drop
imageUpload.addEventListener('dragover', (e) => {
    e.preventDefault();
    imageUpload.style.borderColor = '#3498db';
    imageUpload.style.background = '#f8f9fa';
});

imageUpload.addEventListener('dragleave', () => {
    imageUpload.style.borderColor = '#bdc3c7';
    imageUpload.style.background = 'white';
});

imageUpload.addEventListener('drop', (e) => {
    e.preventDefault();
    imageUpload.style.borderColor = '#bdc3c7';
    imageUpload.style.background = 'white';
    
    if (e.dataTransfer.files.length) {
        imageInput.files = e.dataTransfer.files;
        imageInput.dispatchEvent(new Event('change'));
    }
});

// Setup attribute toggles
function setupAttributeToggles() {
    document.querySelectorAll('.attribute-options label').forEach(label => {
        const checkbox = label.querySelector('input');
        
        // Set initial state
        updateCheckboxStyle(checkbox);
        
        label.addEventListener('click', (e) => {
            if (!e.target.matches('input')) {
                checkbox.checked = !checkbox.checked;
                updateCheckboxStyle(checkbox);
            }
        });
        
        // Update on checkbox change
        checkbox.addEventListener('change', () => {
            updateCheckboxStyle(checkbox);
        });
    });
}

// Form Submission
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (!validateStep(currentStep)) {
        goToStep(1);
        return;
    }
    
    // Show loading
    const submitBtn = form.querySelector('.submit-btn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Updating...';
    submitBtn.disabled = true;
    
    // Collect form data
    const formData = new FormData(form);
    const updatedProduct = {
        ...currentProduct,
        name: formData.get('name'),
        category: formData.get('category'),
        price: parseFloat(formData.get('price')).toFixed(2),
        stock: parseInt(formData.get('stock')),
        status: formData.get('status'),
        description: formData.get('description'),
        weight: formData.get('weight') || null,
        tags: formData.get('tags') ? formData.get('tags').split(',').map(t => t.trim()) : [],
        images: uploadedImages.map(img => img.url),
        attributes: {
            sizes: Array.from(form.querySelectorAll('input[name="size"]:checked')).map(cb => cb.value),
            colors: Array.from(form.querySelectorAll('input[name="color"]:checked')).map(cb => cb.value)
        },
        updatedAt: new Date().toISOString()
    };
    
    // Update product in localStorage
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const productIndex = products.findIndex(p => p.id === currentProduct.id);
    
    if (productIndex !== -1) {
        products[productIndex] = updatedProduct;
        localStorage.setItem('products', JSON.stringify(products));
        
        // Show success after delay
        setTimeout(() => {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            successModal.classList.add('active');
        }, 1000);
    } else {
        alert('Product not found!');
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
});

// Delete Product
deleteProductBtn.addEventListener('click', () => {
    if (currentProduct) {
        deleteMessage.textContent = `Are you sure you want to delete "${currentProduct.name}" (${currentProduct.id})? This action cannot be undone.`;
        deleteModal.classList.add('active');
    }
});

confirmDeleteBtn.addEventListener('click', deleteProduct);

function deleteProduct() {
    if (!currentProduct) return;
    
    // Remove from localStorage
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const updatedProducts = products.filter(p => p.id !== currentProduct.id);
    localStorage.setItem('products', JSON.stringify(updatedProducts));
    
    // Close modal and redirect
    closeDeleteModal();
    alert(`Product "${currentProduct.name}" deleted successfully!`);
    window.location.href = 'admin-dashboard.html';
}

function closeDeleteModal() {
    deleteModal.classList.remove('active');
}

// Close modal on outside click
successModal.addEventListener('click', (e) => {
    if (e.target === successModal) {
        successModal.classList.remove('active');
    }
});

deleteModal.addEventListener('click', (e) => {
    if (e.target === deleteModal) {
        closeDeleteModal();
    }
});

// Close with Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        successModal.classList.remove('active');
        closeDeleteModal();
    }
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadProduct();
    setupAttributeToggles();
});