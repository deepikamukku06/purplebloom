// Mobile Menu Toggle
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const navbar = document.querySelector('.navbar');

if (mobileMenuBtn && navbar) {
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenuBtn.classList.toggle('active');
        navbar.classList.toggle('active');
    });
}

// Close mobile menu when clicking on a link
document.querySelectorAll('.navbar ul li a').forEach(link => {
    link.addEventListener('click', () => {
        if (mobileMenuBtn && navbar) {
            mobileMenuBtn.classList.remove('active');
            navbar.classList.remove('active');
        }
    });
});

// Cart functionality
let cart = JSON.parse(localStorage.getItem('cart')) || [];

function updateCartCount() {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartCount.textContent = totalItems;
    }
}

// Initialize cart count on page load
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    
    // Add to cart buttons
    document.querySelectorAll('.product-card .btn:not(.checkout-btn)').forEach(button => {
        button.addEventListener('click', (e) => {
            const productCard = e.target.closest('.product-card');
            const productName = productCard.querySelector('h3').textContent;
            const productPrice = parseFloat(productCard.querySelector('.price').textContent.replace('$', ''));
            const productImage = productCard.querySelector('img').src;
            
            // Check if product already in cart
            const existingItem = cart.find(item => item.name === productName);
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    name: productName,
                    price: productPrice,
                    image: productImage,
                    quantity: 1
                });
            }
            
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartCount();
            
            // Show added to cart message
            alert(`${productName} has been added to your cart!`);
        });
    });
    
    // Wishlist functionality
    document.querySelectorAll('.remove-wishlist').forEach(button => {
        button.addEventListener('click', (e) => {
            if (confirm('Are you sure you want to remove this item from your wishlist?')) {
                e.target.closest('.product-card').remove();
            }
        });
    });
    
    // Cart page functionality
    if (document.querySelector('.cart-items')) {
        renderCartItems();
        setupCartEventListeners();
    }
    
    // Registration form validation
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const password = document.getElementById('reg-password').value;
            const confirmPassword = document.getElementById('reg-confirm-password').value;
            
            if (password !== confirmPassword) {
                alert('Passwords do not match!');
                return;
            }
            
            if (!document.getElementById('reg-terms').checked) {
                alert('You must agree to the terms and conditions');
                return;
            }
            
            // If validation passes
            alert('Registration successful! You can now login.');
            window.location.href = 'login.html';
        });
    }
    
    // Payment form validation
    const paymentForm = document.getElementById('paymentForm');
    if (paymentForm) {
        paymentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Simple validation
            const cardNumber = document.getElementById('cardNumber').value;
            const expiryDate = document.getElementById('expiryDate').value;
            const cvc = document.getElementById('cvc').value;
            const cardName = document.getElementById('cardName').value;

            if (!cardNumber || !expiryDate || !cvc || !cardName) {
                alert('Please fill in all required fields');
                return;
            }

            // If validation passes
            if (confirm('Confirm purchase?')) {
                // Clear cart
                cart = [];
                localStorage.setItem('cart', JSON.stringify(cart));
                updateCartCount();
                
                // Redirect to thank you page
                window.location.href = 'thank-you.html';
            }
        });
    }
});

function renderCartItems() {
    const cartItemsContainer = document.querySelector('.cart-items');
    const cartSummary = document.querySelector('.cart-summary');
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p>Your cart is empty.</p>';
        if (cartSummary) cartSummary.style.display = 'none';
        return;
    }
    
    cartItemsContainer.innerHTML = '';
    
    cart.forEach((item, index) => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <div class="item-details">
                <h3>${item.name}</h3>
                <p class="price">$${item.price.toFixed(2)}</p>
                <div class="quantity-control">
                    <button class="quantity-btn minus">-</button>
                    <span class="quantity">${item.quantity}</span>
                    <button class="quantity-btn plus">+</button>
                </div>
            </div>
            <button class="remove-item" data-index="${index}">×</button>
        `;
        cartItemsContainer.appendChild(cartItem);
    });
    
    updateCartTotal();
}

function setupCartEventListeners() {
    // Quantity controls
    document.querySelectorAll('.quantity-btn.minus').forEach(button => {
        button.addEventListener('click', (e) => {
            const index = e.target.closest('.cart-item').querySelector('.remove-item').dataset.index;
            if (cart[index].quantity > 1) {
                cart[index].quantity -= 1;
                localStorage.setItem('cart', JSON.stringify(cart));
                renderCartItems();
            }
        });
    });
    
    document.querySelectorAll('.quantity-btn.plus').forEach(button => {
        button.addEventListener('click', (e) => {
            const index = e.target.closest('.cart-item').querySelector('.remove-item').dataset.index;
            cart[index].quantity += 1;
            localStorage.setItem('cart', JSON.stringify(cart));
            renderCartItems();
        });
    });
    
    // Remove items
    document.querySelectorAll('.remove-item').forEach(button => {
        button.addEventListener('click', (e) => {
            const index = e.target.dataset.index;
            if (confirm('Are you sure you want to remove this item from your cart?')) {
                cart.splice(index, 1);
                localStorage.setItem('cart', JSON.stringify(cart));
                renderCartItems();
                updateCartCount();
            }
        });
    });
}

function updateCartTotal() {
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const shipping = 5.99;
    const total = subtotal + shipping;
    
    // Update cart page
    if (document.querySelector('#subtotal')) {
        document.querySelector('#subtotal').textContent = `$${subtotal.toFixed(2)}`;
    }
    
    if (document.querySelectorAll('.summary-row')[0]) {
        document.querySelectorAll('.summary-row')[0].innerHTML = `
            <span>Subtotal (${cart.reduce((total, item) => total + item.quantity, 0)} items)</span>
            <span>$${subtotal.toFixed(2)}</span>
        `;
    }
    
    if (document.querySelector('.summary-row.total span:last-child')) {
        document.querySelector('.summary-row.total span:last-child').textContent = `$${total.toFixed(2)}`;
    }
    
    // Update payment page
    if (document.querySelector('.summary-items')) {
        const summaryItems = document.querySelector('.summary-items');
        summaryItems.innerHTML = '';
        
        cart.forEach(item => {
            const summaryItem = document.createElement('div');
            summaryItem.className = 'summary-item';
            summaryItem.innerHTML = `
                <span>${item.name} ×${item.quantity}</span>
                <span>$${(item.price * item.quantity).toFixed(2)}</span>
            `;
            summaryItems.appendChild(summaryItem);
        });
        
        document.querySelectorAll('.summary-totals .summary-row')[0].innerHTML = `
            <span>Subtotal</span>
            <span>$${subtotal.toFixed(2)}</span>
        `;
        
        document.querySelectorAll('.summary-totals .summary-row.total')[0].innerHTML = `
            <span>Total</span>
            <span>$${total.toFixed(2)}</span>
        `;
    }
}