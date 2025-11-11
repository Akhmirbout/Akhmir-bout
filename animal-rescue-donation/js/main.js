// ===================================
// Main JavaScript - Core Functionality
// ===================================

// Global state
let currentLanguage = localStorage.getItem('language') || 'en';
let animalsData = [];
let testimonialsData = [];
let campaignData = null;
let faqData = [];
let currentTestimonialIndex = 0;

// ===================================
// Initialization
// ===================================

document.addEventListener('DOMContentLoaded', async () => {
    // Load all data
    await loadAllData();
    
    // Initialize components
    initializeNavigation();
    initializeLanguageToggle();
    initializeHeroStats();
    initializeCampaignProgress();
    initializeImpactStories();
    initializeAnimals();
    initializeWishlist();
    initializeTestimonials();
    initializeFAQ();
    initializeVolunteerForm();
    initializeNewsletterForm();
    initializeScrollEffects();
    initializeScrollToTop();
    
    // Apply initial language
    applyLanguage(currentLanguage);
});

// ===================================
// Data Loading
// ===================================

async function loadAllData() {
    try {
        const [animals, testimonials, campaigns, faq] = await Promise.all([
            fetch('data/animals.json').then(r => r.json()),
            fetch('data/testimonials.json').then(r => r.json()),
            fetch('data/campaigns.json').then(r => r.json()),
            fetch('data/faq.json').then(r => r.json())
        ]);
        
        animalsData = animals;
        testimonialsData = testimonials;
        campaignData = campaigns;
        faqData = faq;
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

// ===================================
// Navigation
// ===================================

function initializeNavigation() {
    const navbar = document.getElementById('navbar');
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    
    // Sticky navbar on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
    
    // Mobile menu toggle
    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', () => {
            const navLinks = document.querySelector('.nav-links');
            navLinks.classList.toggle('active');
        });
    }
    
    // Smooth scroll for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offset = 80;
                const targetPosition = target.offsetTop - offset;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ===================================
// Language Toggle
// ===================================

function initializeLanguageToggle() {
    const langButtons = document.querySelectorAll('.lang-btn');
    
    langButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.dataset.lang;
            switchLanguage(lang);
        });
    });
}

function switchLanguage(lang) {
    currentLanguage = lang;
    localStorage.setItem('language', lang);
    
    // Update active button
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.lang === lang);
    });
    
    // Update HTML dir attribute
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', lang);
    
    // Load RTL CSS if Arabic
    if (lang === 'ar') {
        if (!document.getElementById('rtl-css')) {
            const link = document.createElement('link');
            link.id = 'rtl-css';
            link.rel = 'stylesheet';
            link.href = 'css/rtl.css';
            document.head.appendChild(link);
        }
    } else {
        const rtlCss = document.getElementById('rtl-css');
        if (rtlCss) rtlCss.remove();
    }
    
    // Apply translations
    applyLanguage(lang);
}

async function applyLanguage(lang) {
    try {
        const response = await fetch('data/translations.json');
        const translations = await response.json();
        const t = translations[lang];
        
        // Update all elements with data-i18n attribute
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = getNestedTranslation(t, key);
            if (translation) {
                element.textContent = translation;
            }
        });
        
        // Update placeholders
        document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
            const key = element.getAttribute('data-i18n-placeholder');
            const translation = getNestedTranslation(t, key);
            if (translation) {
                element.placeholder = translation;
            }
        });
    } catch (error) {
        console.error('Error applying language:', error);
    }
}

function getNestedTranslation(obj, path) {
    return path.split('.').reduce((current, key) => current?.[key], obj);
}

// ===================================
// Hero Stats Animation
// ===================================

function initializeHeroStats() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    statNumbers.forEach(stat => observer.observe(stat));
}

function animateCounter(element) {
    const target = parseInt(element.dataset.count);
    const duration = 2000;
    const increment = target / (duration / 16);
    let current = 0;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target.toLocaleString();
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current).toLocaleString();
        }
    }, 16);
}

// ===================================
// Campaign Progress
// ===================================

function initializeCampaignProgress() {
    if (!campaignData) return;
    
    const campaign = campaignData.currentCampaign;
    const percentage = (campaign.currentAmount / campaign.goalAmount * 100).toFixed(1);
    
    // Update stats
    document.getElementById('currentAmount').textContent = `$${campaign.currentAmount.toLocaleString()}`;
    document.getElementById('goalAmount').textContent = `$${campaign.goalAmount.toLocaleString()}`;
    document.getElementById('donorCount').textContent = campaign.donorCount.toLocaleString();
    document.getElementById('progressPercentage').textContent = `${percentage}%`;
    
    // Animate progress bar
    setTimeout(() => {
        document.getElementById('progressFill').style.width = `${percentage}%`;
    }, 500);
    
    // Populate recent donors
    const donorList = document.getElementById('donorList');
    campaign.recentDonors.slice(0, 8).forEach(donor => {
        const donorItem = document.createElement('div');
        donorItem.className = 'donor-item';
        donorItem.textContent = `${donor.name} • ${donor.location}`;
        donorList.appendChild(donorItem);
    });
}

// ===================================
// Impact Stories
// ===================================

function initializeImpactStories() {
    if (!campaignData) return;
    
    const storiesGrid = document.getElementById('storiesGrid');
    campaignData.impactStories.forEach(story => {
        const storyCard = createStoryCard(story);
        storiesGrid.appendChild(storyCard);
    });
}

function createStoryCard(story) {
    const card = document.createElement('div');
    card.className = 'story-card fade-in';
    
    card.innerHTML = `
        <div class="story-images">
            <div class="story-image">
                <img src="${story.beforeImage}" alt="${story.animal} before" loading="lazy">
                <span class="story-label">Before</span>
            </div>
            <div class="story-image">
                <img src="${story.afterImage}" alt="${story.animal} after" loading="lazy">
                <span class="story-label">After</span>
            </div>
        </div>
        <div class="story-content">
            <h3>${story.title}</h3>
            <p>${story.shortStory}</p>
            <a href="#" class="story-cta" onclick="showStoryDetails(${story.id}); return false;">
                See full story →
            </a>
        </div>
    `;
    
    return card;
}

function showStoryDetails(storyId) {
    const story = campaignData.impactStories.find(s => s.id === storyId);
    if (!story) return;
    
    showToast('success', 'Impact Story', story.donationImpact);
}

// ===================================
// Animals
// ===================================

function initializeAnimals() {
    const animalsGrid = document.getElementById('animalsGrid');
    animalsData.forEach(animal => {
        const animalCard = createAnimalCard(animal);
        animalsGrid.appendChild(animalCard);
    });
}

function createAnimalCard(animal) {
    const card = document.createElement('div');
    card.className = 'animal-card fade-in';
    card.onclick = () => showAnimalModal(animal.id);
    
    const statusClass = animal.status === 'Sponsored' ? 'sponsored' : 'available';
    
    card.innerHTML = `
        <div class="animal-image">
            <img src="${animal.mainImage}" alt="${animal.name}" loading="lazy">
            <span class="animal-status ${statusClass}">${animal.status}</span>
        </div>
        <div class="animal-info">
            <h3>${animal.name}</h3>
            <div class="animal-meta">
                <span>${animal.breed}</span>
                <span>${animal.age}</span>
            </div>
            <p class="animal-description">${animal.shortDescription}</p>
            <div class="animal-actions">
                <button class="btn btn-primary" onclick="event.stopPropagation(); scrollToDonation();">
                    Sponsor $${animal.sponsorshipMonthly}/mo
                </button>
                <button class="btn btn-secondary" onclick="event.stopPropagation(); showAnimalModal(${animal.id});">
                    Learn More
                </button>
            </div>
        </div>
    `;
    
    return card;
}

function showAnimalModal(animalId) {
    const animal = animalsData.find(a => a.id === animalId);
    if (!animal) return;
    
    const modal = document.getElementById('animalModal');
    const modalBody = document.getElementById('modalBody');
    
    modalBody.innerHTML = `
        <div class="animal-modal-content">
            <div class="animal-modal-gallery">
                ${animal.images.map(img => `<img src="${img}" alt="${animal.name}" loading="lazy">`).join('')}
            </div>
            <div class="animal-modal-header">
                <h2>${animal.name}</h2>
                <div class="animal-modal-meta">
                    <div class="meta-item">
                        <span class="meta-label">Species</span>
                        <span class="meta-value">${animal.species}</span>
                    </div>
                    <div class="meta-item">
                        <span class="meta-label">Breed</span>
                        <span class="meta-value">${animal.breed}</span>
                    </div>
                    <div class="meta-item">
                        <span class="meta-label">Age</span>
                        <span class="meta-value">${animal.age}</span>
                    </div>
                    <div class="meta-item">
                        <span class="meta-label">Gender</span>
                        <span class="meta-value">${animal.gender}</span>
                    </div>
                    <div class="meta-item">
                        <span class="meta-label">Size</span>
                        <span class="meta-value">${animal.size}</span>
                    </div>
                </div>
            </div>
            <div class="animal-modal-description">
                <h3>About ${animal.name}</h3>
                <p>${animal.fullDescription}</p>
                <h3>Personality</h3>
                <div class="badge-group">
                    ${animal.personality.map(trait => `<span class="badge-item badge-primary">${trait}</span>`).join('')}
                </div>
                <h3>Medical Information</h3>
                <p>${animal.medicalInfo}</p>
            </div>
            <div class="animal-modal-actions">
                <button class="btn btn-primary" onclick="closeModal(); scrollToDonation();">
                    Adopt - $${animal.adoptionFee}
                </button>
                <button class="btn btn-secondary" onclick="closeModal(); scrollToDonation();">
                    Sponsor - $${animal.sponsorshipMonthly}/month
                </button>
            </div>
        </div>
    `;
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const modal = document.getElementById('animalModal');
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

// ===================================
// Wishlist
// ===================================

function initializeWishlist() {
    if (!campaignData) return;
    
    const wishlistGrid = document.getElementById('wishlistGrid');
    campaignData.wishlist.forEach(item => {
        const wishlistItem = createWishlistItem(item);
        wishlistGrid.appendChild(wishlistItem);
    });
}

function createWishlistItem(item) {
    const div = document.createElement('div');
    div.className = 'wishlist-item fade-in';
    
    div.innerHTML = `
        <div class="wishlist-icon">${item.icon}</div>
        <h4>${item.item}</h4>
        <p>${item.description}</p>
        <div class="wishlist-price">$${item.price}</div>
        <button class="btn btn-primary" onclick="donateItem(${item.id})">
            Donate This Item
        </button>
    `;
    
    return div;
}

function donateItem(itemId) {
    const item = campaignData.wishlist.find(i => i.id === itemId);
    if (item) {
        // Set donation amount and scroll to donation form
        const customAmountInput = document.getElementById('customAmount');
        if (customAmountInput) {
            customAmountInput.value = item.price;
            document.querySelector('.custom-amount-btn').click();
        }
        scrollToDonation();
        showToast('info', 'Item Selected', `You're donating: ${item.item} ($${item.price})`);
    }
}

// ===================================
// Testimonials Carousel
// ===================================

function initializeTestimonials() {
    if (testimonialsData.length === 0) return;
    
    const carousel = document.getElementById('testimonialsCarousel');
    
    testimonialsData.forEach((testimonial, index) => {
        const card = createTestimonialCard(testimonial, index === 0);
        carousel.appendChild(card);
    });
    
    // Carousel controls
    document.getElementById('prevTestimonial').addEventListener('click', () => {
        navigateTestimonial(-1);
    });
    
    document.getElementById('nextTestimonial').addEventListener('click', () => {
        navigateTestimonial(1);
    });
    
    // Auto-rotate every 5 seconds
    setInterval(() => {
        navigateTestimonial(1);
    }, 5000);
}

function createTestimonialCard(testimonial, isActive) {
    const card = document.createElement('div');
    card.className = `testimonial-card ${isActive ? 'active' : ''}`;
    
    card.innerHTML = `
        <div class="testimonial-photo">
            <img src="${testimonial.photo}" alt="${testimonial.name}" loading="lazy">
        </div>
        <p class="testimonial-text">"${testimonial.text}"</p>
        <div class="testimonial-author">${testimonial.name}</div>
        <div class="testimonial-role">${testimonial.role} • ${testimonial.location}</div>
    `;
    
    return card;
}

function navigateTestimonial(direction) {
    const cards = document.querySelectorAll('.testimonial-card');
    cards[currentTestimonialIndex].classList.remove('active');
    
    currentTestimonialIndex = (currentTestimonialIndex + direction + cards.length) % cards.length;
    cards[currentTestimonialIndex].classList.add('active');
}

// ===================================
// FAQ Accordion
// ===================================

function initializeFAQ() {
    const faqAccordion = document.getElementById('faqAccordion');
    
    faqData.forEach(faq => {
        const faqItem = createFAQItem(faq);
        faqAccordion.appendChild(faqItem);
    });
}

function createFAQItem(faq) {
    const item = document.createElement('div');
    item.className = 'faq-item';
    
    item.innerHTML = `
        <button class="faq-question">
            <span>${faq.question}</span>
            <span class="faq-icon">▼</span>
        </button>
        <div class="faq-answer">
            <div class="faq-answer-content">${faq.answer}</div>
        </div>
    `;
    
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
        item.classList.toggle('active');
    });
    
    return item;
}

// ===================================
// Forms
// ===================================

function initializeVolunteerForm() {
    const form = document.getElementById('volunteerForm');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);
        
        // Simulate form submission
        console.log('Volunteer form submitted:', data);
        
        showToast('success', 'Application Submitted!', 'Thank you for your interest in volunteering. We\'ll contact you soon!');
        form.reset();
        
        // Track conversion
        trackConversion('volunteer_signup');
    });
}

function initializeNewsletterForm() {
    const form = document.getElementById('newsletterForm');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = form.querySelector('input[type="email"]').value;
        
        // Simulate form submission
        console.log('Newsletter signup:', email);
        
        showToast('success', 'Subscribed!', 'You\'ve been added to our newsletter.');
        form.reset();
    });
}

// ===================================
// Scroll Effects
// ===================================

function initializeScrollEffects() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('slide-up');
            }
        });
    }, { threshold: 0.1 });
    
    document.querySelectorAll('.fade-in').forEach(el => {
        observer.observe(el);
    });
}

function initializeScrollToTop() {
    const scrollBtn = document.createElement('button');
    scrollBtn.className = 'scroll-to-top';
    scrollBtn.innerHTML = '↑';
    scrollBtn.setAttribute('aria-label', 'Scroll to top');
    document.body.appendChild(scrollBtn);
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
            scrollBtn.classList.add('visible');
        } else {
            scrollBtn.classList.remove('visible');
        }
    });
    
    scrollBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ===================================
// Utility Functions
// ===================================

function scrollToDonation() {
    const donationSection = document.getElementById('donation');
    const offset = 80;
    const targetPosition = donationSection.offsetTop - offset;
    window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
    });
}

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        const offset = 80;
        const targetPosition = section.offsetTop - offset;
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
    }
}

function showToast(type, title, message) {
    // Create toast container if it doesn't exist
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    
    // Create toast
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
    };
    
    toast.innerHTML = `
        <div class="toast-icon">${icons[type] || 'ℹ'}</div>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" onclick="this.parentElement.remove()">×</button>
    `;
    
    container.appendChild(toast);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    }, 5000);
}

function trackConversion(eventName) {
    // Google Analytics tracking
    if (typeof gtag !== 'undefined') {
        gtag('event', eventName, {
            'event_category': 'conversion',
            'event_label': eventName
        });
    }
    
    // Facebook Pixel tracking
    if (typeof fbq !== 'undefined') {
        fbq('track', eventName);
    }
    
    console.log('Conversion tracked:', eventName);
}

// Make functions globally accessible
window.scrollToDonation = scrollToDonation;
window.scrollToSection = scrollToSection;
window.showAnimalModal = showAnimalModal;
window.closeModal = closeModal;
window.donateItem = donateItem;
window.showStoryDetails = showStoryDetails;
