/**
 * Theme Toggle Functionality
 * Handles theme switching between light and dark modes
 */
document.addEventListener('DOMContentLoaded', function() {
    const themeToggle = document.getElementById('themeToggle');
    const body = document.body;
    const icon = themeToggle.querySelector('i');
    
    // Check for saved theme preference or default to light
    const savedTheme = localStorage.getItem('theme') || 'light';
    body.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
    
    /**
     * Updates the theme icon based on current theme
     * @param {string} theme - Current theme ('light' or 'dark')
     */
    function updateThemeIcon(theme) {
        if (theme === 'dark') {
            icon.className = 'fas fa-sun';
            themeToggle.title = 'Switch to Light Mode';
        } else {
            icon.className = 'fas fa-moon';
            themeToggle.title = 'Switch to Dark Mode';
        }
    }
    
    // Theme toggle event listener
    themeToggle.addEventListener('click', function() {
        const currentTheme = body.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        body.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
    });
    
    /**
     * Intersection Observer for scroll animations
     * Adds 'fade-in' class to elements when they come into view
     */
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => entry.isIntersecting && entry.target.classList.add('fade-in'));
    }, observerOptions);
    
    // Observe all cards and sections for scroll animations
    document.querySelectorAll('.card, .benefit-item, .tech-card, .stack-card').forEach(observer.observe.bind(observer));
    
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(anchor.getAttribute('href'));
            target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });
    
    // Stagger animations for tech cards
    document.querySelectorAll('.tech-card').forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
    });
    
    // Initialize interactive demos
    setupInteractiveDemos();
});

/**
 * Sets up event listeners for interactive demos
 */
function setupInteractiveDemos() {
    // Form validation demo
    const formDemo = document.getElementById('formDemo');
    formDemo?.addEventListener('submit', (e) => {
        e.preventDefault();
        validateForm();
    });
    
    // Color picker demo
    const colorPicker = document.getElementById('colorPicker');
    colorPicker?.addEventListener('input', (e) => updateColorDemo(e.target.value));
    
    // Counter demo
    const counterBtn = document.getElementById('counterBtn');
    counterBtn?.addEventListener('click', incrementCounter);

    // HTML Validation demo: wire the button and keyboard shortcut
    const validateBtn = document.getElementById('validateBtn');
    const validationInput = document.getElementById('validationInput');
    if (validateBtn && validationInput) {
        validateBtn.addEventListener('click', validateHTML);

        // Ctrl+Enter to validate quickly
        validationInput.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                validateHTML();
            }
        });
    }

    // Live HTML Editor removed
}

// Live preview functionality removed

/**
 * Validates the provided HTML string using DOMParser and reports basic issues.
 * Provides a safe preview (sandboxed iframe) and a friendly results panel.
 */
function validateHTML() {
    const input = document.getElementById('validationInput');
    const results = document.getElementById('validationResults');

    if (!input || !results) return;

    const html = input.value.trim();
    if (!html) {
        results.innerHTML = '<div class="alert alert-warning">Please enter some HTML to validate.</div>';
        return;
    }

    // Basic parsing using DOMParser
    try {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');

        // Detect parsererror nodes (some browsers use <parsererror>)
        const parserErrors = doc.querySelectorAll('parsererror');
        const issues = [];

        if (parserErrors.length > 0) {
            parserErrors.forEach(err => {
                issues.push(err.textContent.trim());
            });
        }

        // Additional heuristic checks
        // 1) Unclosed tags heuristic: look for common mismatches using a simple stack parse
        const tagStack = [];
        const tagRegex = /<\/?([a-zA-Z0-9\-]+)(?:\s|>|\/)/g;
        let m;
        while ((m = tagRegex.exec(html)) !== null) {
            const full = m[0];
            const tag = m[1].toLowerCase();
            if (full.startsWith('</')) {
                if (tagStack.length === 0 || tagStack[tagStack.length - 1] !== tag) {
                    issues.push(`Possible mismatched closing tag: </${tag}>`);
                } else {
                    tagStack.pop();
                }
            } else if (!full.endsWith('/>') && !['br','hr','img','input','meta','link'].includes(tag)) {
                tagStack.push(tag);
            }
        }
        if (tagStack.length > 0) {
            issues.push(`Possible unclosed tags: ${tagStack.slice(-5).map(t => `<${t}>`).join(', ')}${tagStack.length > 5 ? ' (and more...)' : ''}`);
        }

        // 2) Missing alt on img
        const tempDoc = parser.parseFromString(html, 'text/html');
        const imgs = tempDoc.querySelectorAll('img');
        imgs.forEach((img, i) => {
            if (!img.hasAttribute('alt') || img.getAttribute('alt').trim() === '') {
                issues.push(`Image ${i + 1} is missing an alt attribute.`);
            }
        });

        // Build results HTML
        if (issues.length === 0) {
            results.innerHTML = `
                <div class="alert alert-success d-flex align-items-center">
                    <i class="fas fa-check-circle me-2"></i>
                    <div>No obvious issues found. Preview updated below.</div>
                </div>
            `;
        } else {
            results.innerHTML = `
                <div class="alert alert-danger">
                    <div class="d-flex align-items-center mb-2">
                        <i class="fas fa-exclamation-triangle me-2"></i>
                        <strong>Issues detected:</strong>
                    </div>
                    <ul class="mb-0">
                        ${issues.map(i => `<li>${i}</li>`).join('')}
                    </ul>
                </div>
            `;
        }

    // Note: live preview removed. Validation results are shown above.

    } catch (err) {
        results.innerHTML = `<div class="alert alert-danger">Error parsing HTML: ${err.message}</div>`;
    }
}

// Export validateHTML for direct use if needed
window.validateHTML = validateHTML;

/**
 * Validates the demo form and displays appropriate messages
 * @returns {boolean} Whether the form is valid
 */
function validateForm() {
    const name = document.getElementById('demoName')?.value.trim() || '';
    const email = document.getElementById('demoEmail')?.value.trim() || '';
    const message = document.getElementById('demoMessage')?.value.trim() || '';
    const resultDiv = document.getElementById('validationResult');
    
    if (!resultDiv) return false;
    
    const errors = [];
    
    // Validate name
    if (name.length < 2) {
        errors.push('Name must be at least 2 characters long');
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
        errors.push('Email is required');
    } else if (!emailRegex.test(email)) {
        errors.push('Please enter a valid email address');
    }
    
    // Validate message
    if (message.length < 10) {
        errors.push('Message must be at least 10 characters long');
    }
    
    // Display results
    if (errors.length === 0) {
        resultDiv.innerHTML = `
            <div class="alert alert-success">
                <i class="fas fa-check-circle me-2"></i>
                Form submitted successfully!
            </div>
        `;
        return true;
    } else {
        resultDiv.innerHTML = `
            <div class="alert alert-danger">
                <div class="d-flex align-items-center mb-2">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    <strong>Please fix the following issues:</strong>
                </div>
                <ul class="mb-0">
                    ${errors.map(error => `<li>${error}</li>`).join('')}
                </ul>
            </div>
        `;
        return false;
    }
}

// Color Demo
function updateColorDemo(color) {
    const colorBox = document.getElementById('colorBox');
    const colorValue = document.getElementById('colorValue');
    
    if (colorBox && colorValue) {
        colorBox.style.backgroundColor = color;
        colorValue.textContent = color;
    }
}

// Counter Demo
let counter = 0;
function incrementCounter() {
    counter++;
    const counterDisplay = document.getElementById('counterDisplay');
    if (counterDisplay) {
        counterDisplay.textContent = counter;
        
        // Add animation
        counterDisplay.style.transform = 'scale(1.2)';
        setTimeout(() => {
            counterDisplay.style.transform = 'scale(1)';
        }, 200);
    }
}

// Fetch API Demo
async function fetchUserData() {
    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/users/1');
        const user = await response.json();
        
        const userInfo = document.getElementById('userInfo');
        if (userInfo) {
            userInfo.innerHTML = `
                <div class="card">
                    <div class="card-body">
                        <h5 class="card-title">${user.name}</h5>
                        <p class="card-text"><strong>Email:</strong> ${user.email}</p>
                        <p class="card-text"><strong>Phone:</strong> ${user.phone}</p>
                        <p class="card-text"><strong>Company:</strong> ${user.company.name}</p>
                    </div>
                </div>
            `;
        }
    } catch (error) {
        const userInfo = document.getElementById('userInfo');
        if (userInfo) {
            userInfo.innerHTML = `
                <div class="alert alert-danger">
                    Error fetching user data: ${error.message}
                </div>
            `;
        }
    }
}

// DOM Manipulation Demo
function changeText() {
    const textElement = document.getElementById('changeableText');
    if (textElement) {
        textElement.textContent = 'Text has been changed by JavaScript!';
        textElement.style.color = '#28a745';
        textElement.style.fontWeight = 'bold';
    }
}

function resetText() {
    const textElement = document.getElementById('changeableText');
    if (textElement) {
        textElement.textContent = 'This text can be changed by JavaScript!';
        textElement.style.color = '';
        textElement.style.fontWeight = '';
    }
}

// Animation Demo
function startAnimation() {
    const animatedElement = document.getElementById('animatedElement');
    if (animatedElement) {
        // If already animating, restart the animation
        animatedElement.classList.remove('animate');
        // Force reflow to allow re-adding the class to restart animation
        // eslint-disable-next-line no-unused-expressions
        void animatedElement.offsetWidth;
        animatedElement.classList.add('animate');

        // Remove the class when animation finishes to reset state
        const onAnimEnd = () => {
            animatedElement.classList.remove('animate');
            animatedElement.removeEventListener('animationend', onAnimEnd);
        };
        animatedElement.addEventListener('animationend', onAnimEnd);
    }
}

// Progress Bar Demo removed per request

// Local Storage Demo
function saveToStorage() {
    const input = document.getElementById('storageInput');
    if (input && input.value.trim()) {
        localStorage.setItem('userInput', input.value);
        showStorageMessage('Data saved to local storage!', 'success');
    } else {
        showStorageMessage('Please enter some text first!', 'danger');
    }
}

function loadFromStorage() {
    const savedData = localStorage.getItem('userInput');
    const output = document.getElementById('storageOutput');
    
    if (output) {
        if (savedData) {
            output.textContent = savedData;
            showStorageMessage('Data loaded from local storage!', 'success');
        } else {
            output.textContent = 'No data found in storage';
            showStorageMessage('No data found in local storage!', 'warning');
        }
    }
}

function clearStorage() {
    localStorage.removeItem('userInput');
    const output = document.getElementById('storageOutput');
    if (output) {
        output.textContent = '';
    }
    showStorageMessage('Local storage cleared!', 'info');
}

function showStorageMessage(message, type) {
    const messageDiv = document.getElementById('storageMessage');
    if (messageDiv) {
        messageDiv.innerHTML = `<div class="alert alert-${type} alert-dismissible fade show">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>`;
        
        // Auto-hide after 3 seconds
        setTimeout(() => {
            const alert = messageDiv.querySelector('.alert');
            if (alert) {
                alert.remove();
            }
        }, 3000);
    }
}

// Utility Functions
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
    notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

/**
 * Escapes HTML to avoid injecting markup from user input.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

/**
 * Update the live button preview in the Bootstrap demo.
 * Reads #buttonText, #buttonVariant, #buttonSize and renders a safe button.
 */
function updateButton() {
    const textInput = document.getElementById('buttonText');
    const variantInput = document.getElementById('buttonVariant');
    const sizeInput = document.getElementById('buttonSize');
    const preview = document.getElementById('buttonPreview');

    if (!preview) return;

    const text = textInput?.value || 'Button';
    const variant = variantInput?.value || 'primary';
    const size = sizeInput?.value || '';

    const classes = ['btn', `btn-${variant}`];
    if (size) classes.push(size);

    // Render a safe button (escape text) and keep preview accessible
    preview.innerHTML = `<button type="button" class="${classes.join(' ')}">${escapeHtml(text)}</button>`;
}

// Export for inline onclick handler in HTML
window.updateButton = updateButton;

// Add smooth reveal animation to elements
function revealOnScroll() {
    const elements = document.querySelectorAll('.reveal');
    elements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;
        const elementVisible = 150;
        
        if (elementTop < window.innerHeight - elementVisible) {
            element.classList.add('active');
        }
    });
}

// Event listeners for scroll animations
window.addEventListener('scroll', revealOnScroll);
window.addEventListener('load', revealOnScroll);

// Export functions for use in HTML
window.validateForm = validateForm;
window.updateColorDemo = updateColorDemo;
window.incrementCounter = incrementCounter;
window.fetchUserData = fetchUserData;
window.changeText = changeText;
window.resetText = resetText;
window.startAnimation = startAnimation;
// window.updateProgress removed
window.saveToStorage = saveToStorage;
window.loadFromStorage = loadFromStorage;
window.clearStorage = clearStorage;
window.showNotification = showNotification;
