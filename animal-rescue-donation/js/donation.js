// ===================================
// Donation Widget JavaScript
// ===================================

let donationType = 'one-time';
let selectedAmount = 100;
let paymentMethod = 'card';

// ===================================
// Initialization
// ===================================

document.addEventListener('DOMContentLoaded', () => {
    initializeDonationWidget();
    initializeDonationForm();
});

// ===================================
// Donation Widget
// ===================================

function initializeDonationWidget() {
    // Donation type toggle
    const typeButtons = document.querySelectorAll('.toggle-btn');
    typeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            typeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            donationType = btn.dataset.type;
            updateDonationImpact();
        });
    });
    
    // Amount selection
    const amountButtons = document.querySelectorAll('.amount-btn');
    amountButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            amountButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const amount = btn.dataset.amount;
            if (amount === 'custom') {
                showCustomAmountInput();
            } else {
                hideCustomAmountInput();
                selectedAmount = parseInt(amount);
                updateDonationImpact();
            }
        });
    });
    
    // Custom amount input
    const customAmountInput = document.getElementById('customAmount');
    if (customAmountInput) {
        customAmountInput.addEventListener('input', (e) => {
            selectedAmount = parseInt(e.target.value) || 0;
            updateDonationImpact();
        });
    }
    
    // Payment method selection
    const paymentButtons = document.querySelectorAll('.payment-btn');
    paymentButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            paymentButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            paymentMethod = btn.dataset.method;
            updatePaymentFields();
        });
    });
    
    // Initialize with default impact
    updateDonationImpact();
}

function showCustomAmountInput() {
    const customInput = document.getElementById('customAmountInput');
    customInput.style.display = 'block';
    document.getElementById('customAmount').focus();
}

function hideCustomAmountInput() {
    const customInput = document.getElementById('customAmountInput');
    customInput.style.display = 'none';
}

function updateDonationImpact() {
    const impactElement = document.getElementById('donationImpact');
    const impactMessages = {
        25: "Your $25 donation can provide food for one animal for a week",
        50: "Your $50 donation can cover basic medical care for one animal",
        100: "Your $100 donation can provide medical care for 2 rescued animals",
        250: "Your $250 donation can cover spay/neuter surgery for multiple animals",
        500: "Your $500 donation can fund emergency medical treatment"
    };
    
    let message = impactMessages[selectedAmount];
    
    if (!message) {
        if (selectedAmount < 25) {
            message = `Your $${selectedAmount} donation helps provide essential care for our animals`;
        } else if (selectedAmount > 500) {
            message = `Your generous $${selectedAmount} donation can transform multiple lives`;
        } else {
            message = `Your $${selectedAmount} donation makes a significant impact on animal welfare`;
        }
    }
    
    if (donationType === 'monthly') {
        message = message.replace('donation', 'monthly donation');
    }
    
    impactElement.innerHTML = `<p>${message}</p>`;
}

function updatePaymentFields() {
    // Hide all payment fields
    document.querySelectorAll('.payment-fields').forEach(field => {
        field.style.display = 'none';
    });
    
    // Show selected payment fields
    const fieldMap = {
        'card': 'cardPaymentFields',
        'paypal': 'paypalPaymentFields',
        'mobile': 'mobilePaymentFields'
    };
    
    const fieldId = fieldMap[paymentMethod];
    if (fieldId) {
        document.getElementById(fieldId).style.display = 'block';
    }
}

// ===================================
// Donation Form Submission
// ===================================

function initializeDonationForm() {
    const form = document.getElementById('donationForm');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Validate form
        if (!validateDonationForm()) {
            return;
        }
        
        // Get form data
        const formData = getDonationFormData();
        
        // Show loading state
        const submitButton = document.getElementById('submitDonation');
        const originalText = submitButton.innerHTML;
        submitButton.disabled = true;
        submitButton.innerHTML = '<span>Processing...</span>';
        
        try {
            // Simulate payment processing
            await processDonation(formData);
            
            // Show success message
            showDonationSuccess(formData);
            
            // Reset form
            form.reset();
            document.querySelectorAll('.amount-btn').forEach(b => b.classList.remove('active'));
            document.querySelector('.amount-btn[data-amount="100"]').classList.add('active');
            selectedAmount = 100;
            updateDonationImpact();
            
            // Track conversion
            trackDonationConversion(formData);
            
        } catch (error) {
            showToast('error', 'Payment Failed', error.message || 'Please try again or contact support.');
        } finally {
            submitButton.disabled = false;
            submitButton.innerHTML = originalText;
        }
    });
}

function validateDonationForm() {
    const name = document.getElementById('donorName').value.trim();
    const email = document.getElementById('donorEmail').value.trim();
    
    if (!name) {
        showToast('error', 'Validation Error', 'Please enter your name');
        return false;
    }
    
    if (!email || !isValidEmail(email)) {
        showToast('error', 'Validation Error', 'Please enter a valid email address');
        return false;
    }
    
    if (selectedAmount < 1) {
        showToast('error', 'Validation Error', 'Please select or enter a donation amount');
        return false;
    }
    
    // Validate payment method specific fields
    if (paymentMethod === 'mobile') {
        const mobileNumber = document.getElementById('mobileNumber').value.trim();
        const provider = document.getElementById('mobileProvider').value;
        
        if (!mobileNumber) {
            showToast('error', 'Validation Error', 'Please enter your mobile number');
            return false;
        }
        
        if (!provider) {
            showToast('error', 'Validation Error', 'Please select your mobile money provider');
            return false;
        }
    }
    
    return true;
}

function getDonationFormData() {
    const coverFees = document.getElementById('coverFees').checked;
    const emailUpdates = document.getElementById('emailUpdates').checked;
    
    let totalAmount = selectedAmount;
    if (coverFees) {
        // Add 3% processing fee
        totalAmount = Math.ceil(selectedAmount * 1.03);
    }
    
    return {
        name: document.getElementById('donorName').value.trim(),
        email: document.getElementById('donorEmail').value.trim(),
        phone: document.getElementById('donorPhone').value.trim(),
        amount: selectedAmount,
        totalAmount: totalAmount,
        type: donationType,
        paymentMethod: paymentMethod,
        coverFees: coverFees,
        emailUpdates: emailUpdates,
        timestamp: new Date().toISOString()
    };
}

async function processDonation(formData) {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // In production, this would call your payment processor API
    // Example for Stripe:
    /*
    if (paymentMethod === 'card') {
        const stripe = Stripe('YOUR_PUBLISHABLE_KEY');
        const result = await stripe.confirmCardPayment(clientSecret, {
            payment_method: {
                card: cardElement,
                billing_details: {
                    name: formData.name,
                    email: formData.email
                }
            }
        });
        
        if (result.error) {
            throw new Error(result.error.message);
        }
    }
    */
    
    // Example for PayPal:
    /*
    if (paymentMethod === 'paypal') {
        // PayPal SDK handles this automatically
    }
    */
    
    // For demo purposes, we'll just log the data
    console.log('Processing donation:', formData);
    
    // Simulate success
    return { success: true, transactionId: generateTransactionId() };
}

function showDonationSuccess(formData) {
    const typeText = formData.type === 'monthly' ? 'monthly donation' : 'donation';
    const message = `Thank you for your ${typeText} of $${formData.amount}! You'll receive a confirmation email shortly.`;
    
    showToast('success', 'Donation Successful! 🎉', message);
    
    // Scroll to top to show success message
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Show detailed success modal (optional)
    setTimeout(() => {
        showDonationReceiptModal(formData);
    }, 1000);
}

function showDonationReceiptModal(formData) {
    const modal = document.getElementById('animalModal');
    const modalBody = document.getElementById('modalBody');
    
    const transactionId = generateTransactionId();
    const date = new Date().toLocaleDateString();
    
    modalBody.innerHTML = `
        <div class="animal-modal-content" style="text-align: center; padding: 2rem;">
            <div style="font-size: 4rem; margin-bottom: 1rem;">✓</div>
            <h2 style="color: var(--success); margin-bottom: 1rem;">Donation Successful!</h2>
            <p style="font-size: 1.125rem; margin-bottom: 2rem;">
                Thank you, ${formData.name}, for your generous ${formData.type} donation!
            </p>
            
            <div style="background: var(--gray-50); padding: 1.5rem; border-radius: var(--radius-lg); margin-bottom: 2rem; text-align: left;">
                <h3 style="margin-bottom: 1rem;">Receipt Details</h3>
                <div style="display: grid; gap: 0.5rem;">
                    <div style="display: flex; justify-content: space-between;">
                        <span>Transaction ID:</span>
                        <strong>${transactionId}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span>Date:</span>
                        <strong>${date}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span>Amount:</span>
                        <strong>$${formData.totalAmount}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span>Type:</span>
                        <strong>${formData.type === 'monthly' ? 'Monthly Recurring' : 'One-Time'}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span>Payment Method:</span>
                        <strong>${paymentMethod.charAt(0).toUpperCase() + paymentMethod.slice(1)}</strong>
                    </div>
                </div>
            </div>
            
            <p style="margin-bottom: 2rem;">
                A detailed receipt has been sent to <strong>${formData.email}</strong>
            </p>
            
            <div style="display: flex; gap: 1rem; justify-content: center;">
                <button class="btn btn-primary" onclick="closeModal()">Done</button>
                <button class="btn btn-secondary" onclick="downloadReceipt('${transactionId}')">Download Receipt</button>
            </div>
        </div>
    `;
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function downloadReceipt(transactionId) {
    // In production, this would generate and download a PDF receipt
    console.log('Downloading receipt for transaction:', transactionId);
    showToast('info', 'Receipt', 'Receipt download would start here. Check your email for the official receipt.');
}

function trackDonationConversion(formData) {
    // Google Analytics Enhanced Ecommerce
    if (typeof gtag !== 'undefined') {
        gtag('event', 'purchase', {
            transaction_id: generateTransactionId(),
            value: formData.totalAmount,
            currency: 'USD',
            items: [{
                item_name: `${formData.type} donation`,
                item_category: 'Donation',
                price: formData.totalAmount,
                quantity: 1
            }]
        });
    }
    
    // Facebook Pixel
    if (typeof fbq !== 'undefined') {
        fbq('track', 'Purchase', {
            value: formData.totalAmount,
            currency: 'USD'
        });
    }
    
    console.log('Donation conversion tracked:', formData);
}

// ===================================
// Stripe Integration (Placeholder)
// ===================================

function initializeStripe() {
    // Uncomment and configure when ready to integrate Stripe
    /*
    const stripe = Stripe('YOUR_PUBLISHABLE_KEY');
    const elements = stripe.elements();
    
    const cardElement = elements.create('card', {
        style: {
            base: {
                fontSize: '16px',
                color: '#1F2937',
                '::placeholder': {
                    color: '#9CA3AF'
                }
            }
        }
    });
    
    cardElement.mount('#card-element');
    
    cardElement.on('change', (event) => {
        if (event.error) {
            showToast('error', 'Card Error', event.error.message);
        }
    });
    
    return { stripe, cardElement };
    */
}

// ===================================
// PayPal Integration (Placeholder)
// ===================================

function initializePayPal() {
    // Uncomment and configure when ready to integrate PayPal
    /*
    paypal.Buttons({
        createOrder: function(data, actions) {
            return actions.order.create({
                purchase_units: [{
                    amount: {
                        value: selectedAmount.toString()
                    },
                    description: `${donationType} donation to Animal Rescue`
                }]
            });
        },
        onApprove: function(data, actions) {
            return actions.order.capture().then(function(details) {
                const formData = {
                    name: details.payer.name.given_name + ' ' + details.payer.name.surname,
                    email: details.payer.email_address,
                    amount: selectedAmount,
                    totalAmount: selectedAmount,
                    type: donationType,
                    paymentMethod: 'paypal',
                    coverFees: false,
                    emailUpdates: true,
                    timestamp: new Date().toISOString()
                };
                
                showDonationSuccess(formData);
                trackDonationConversion(formData);
            });
        },
        onError: function(err) {
            showToast('error', 'PayPal Error', 'Payment failed. Please try again.');
            console.error('PayPal error:', err);
        }
    }).render('#paypal-button-container');
    */
}

// ===================================
// Utility Functions
// ===================================

function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function generateTransactionId() {
    return 'TXN-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
}

// Make functions globally accessible
window.downloadReceipt = downloadReceipt;
