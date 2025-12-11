// DOM Elements
const form = document.getElementById('productForm');
const steps = document.querySelectorAll('.form-step');
const stepDots = document.querySelectorAll('.step-dot');
const imageUpload = document.getElementById('imageUpload');
const imageInput = document.getElementById('imageInput');
const imagePreview = document.getElementById('imagePreview');
const successModal = document.getElementById('successModal');

// State
let currentStep = 1;
let uploadedImages = [];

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
        const sku = document.getElementById('sku');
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
        
        // Validate SKU
        if (!sku.value.trim()) {
            showError(sku, 'SKU is required');
            isValid = false;
        } else {
            // Check for duplicate SKU
            const products = JSON.parse(localStorage.getItem('products') || '[]');
            const isDuplicate = products.some(p => p.sku === sku.value.trim());
            if (isDuplicate) {
                showError(sku, 'This SKU already exists');
                isValid = false;
            }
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

// Form Submission
// FINAL WORKING SUBMIT — IMAGES SHOW ON HOME.HTML
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validateStep(currentStep)) {
        goToStep(1);
        return;
    }

    const submitBtn = form.querySelector('.submit-btn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
    submitBtn.disabled = true;

    const formData = new FormData(form);

    // Save first image as main image (Base64), others as array
    const mainImage = uploadedImages.length > 0 ? uploadedImages[0].url : 'https://via.placeholder.com/300x300/2c3e50/fff?text=No+Image';
    const galleryImages = uploadedImages.map(img => img.url);

    const newProduct = {
        id: Date.now(),  // simple number ID (works with your home.html)
        name: formData.get('name'),
        price: parseFloat(formData.get('price')),
        description: formData.get('description') || '',
        image: mainImage,           // THIS IS WHAT home.html USES
        images: galleryImages,      // extra gallery (optional)
        category: formData.get('category'),
        sku: formData.get('sku'),
        stock: parseInt(formData.get('stock') || 0),
        status: formData.get('status') || 'active',
        createdAt: new Date().toISOString()
    };

    // Save to localStorage
    let products = JSON.parse(localStorage.getItem('products') || '[]');
    products.push(newProduct);
    localStorage.setItem('products', JSON.stringify(products));

    // Success
    setTimeout(() => {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        successModal.classList.add('active');
    }, 800);
});
// Reset Form
function resetForm() {
    form.reset();
    uploadedImages = [];
    updateImagePreview();
    goToStep(1);
    successModal.classList.remove('active');
    clearErrors();
    
    // Generate new SKU
    document.getElementById('sku').value = `PROD-${Date.now().toString().slice(-4)}`;
}

// Close modal on outside click
successModal.addEventListener('click', (e) => {
    if (e.target === successModal) {
        resetForm();
    }
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Auto-generate SKU
    const skuInput = document.getElementById('sku');
    skuInput.value = `PROD-${Date.now().toString().slice(-4)}`;
    
    // Setup attribute toggles
    document.querySelectorAll('.attribute-options label').forEach(label => {
        const checkbox = label.querySelector('input');
        
        // Set initial state
        label.style.borderColor = checkbox.checked ? '#3498db' : '#ddd';
        label.style.background = checkbox.checked ? '#f0f8ff' : 'white';
        
        label.addEventListener('click', (e) => {
            if (!e.target.matches('input')) {
                checkbox.checked = !checkbox.checked;
                label.style.borderColor = checkbox.checked ? '#3498db' : '#ddd';
                label.style.background = checkbox.checked ? '#f0f8ff' : 'white';
            }
        });
        
        // Update on checkbox change
        checkbox.addEventListener('change', () => {
            label.style.borderColor = checkbox.checked ? '#3498db' : '#ddd';
            label.style.background = checkbox.checked ? '#f0f8ff' : 'white';
        });
    });
});