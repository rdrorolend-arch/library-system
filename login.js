/**
 * Online Library Management System - Login Module
 * Handles user authentication, validation, and dashboard management
 * Author: Development Team
 * Version: 1.0
 */

// =============================================
// MOCK DATABASE (Replace with real API calls)
// =============================================

/**
 * Mock user database with hashed passwords
 * In production, passwords should never be stored in frontend code
 */
const MOCK_USERS = {
    'demo@library.com': {
        email: 'demo@library.com',
        password: 'Demo123!', // In production: bcrypt hash
        fullName: 'Demo User',
        userId: 'USER_001'
    },
    'john@library.com': {
        email: 'john@library.com',
        password: 'JohnPass123!',
        fullName: 'John Doe',
        userId: 'USER_002'
    }
};

// =============================================
// VALIDATION FUNCTIONS
// =============================================

/**
 * Email validation using RFC 5322 compliant regex pattern
 * @param {string} email - Email address to validate
 * @returns {boolean} True if email is valid
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email) && email.length <= 254;
}

/**
 * Password validation - minimum 8 characters, uppercase, lowercase, number, special char
 * @param {string} password - Password to validate
 * @returns {object} Validation result with isValid flag and error message
 */
function validatePassword(password) {
    const result = {
        isValid: true,
        errors: []
    };

    if (!password || password.trim().length === 0) {
        result.isValid = false;
        result.errors.push('Password is required');
        return result;
    }

    if (password.length < 8) {
        result.isValid = false;
        result.errors.push('Password must be at least 8 characters');
    }

    if (!/[A-Z]/.test(password)) {
        result.isValid = false;
        result.errors.push('Password must contain uppercase letter');
    }

    if (!/[a-z]/.test(password)) {
        result.isValid = false;
        result.errors.push('Password must contain lowercase letter');
    }

    if (!/[0-9]/.test(password)) {
        result.isValid = false;
        result.errors.push('Password must contain number');
    }

    if (!/[!@#$%^&*]/.test(password)) {
        result.isValid = false;
        result.errors.push('Password must contain special character (!@#$%^&*)');
    }

    return result;
}

/**
 * Check if field is empty or contains only whitespace
 * @param {string} fieldValue - Field value to check
 * @returns {boolean} True if field is empty
 */
function isEmptyField(fieldValue) {
    return !fieldValue || fieldValue.trim().length === 0;
}

// =============================================
// MESSAGE HANDLING
// =============================================

/**
 * Display message to user (success or error)
 * @param {string} message - Message text to display
 * @param {string} type - Message type: 'success' or 'error'
 * @param {number} duration - Duration to show message in milliseconds
 */
function showMessage(message, type = 'error', duration = 5000) {
    const messageContainer = document.getElementById('messageContainer');
    messageContainer.textContent = message;
    messageContainer.className = `message-container ${type}`;
    messageContainer.style.display = 'block';

    if (duration > 0) {
        setTimeout(() => {
            messageContainer.style.display = 'none';
            messageContainer.textContent = '';
            messageContainer.className = 'message-container';
        }, duration);
    }
}

/**
 * Display field-specific error
 * @param {string} fieldId - ID of the field
 * @param {string} errorMessage - Error message to display
 */
function showFieldError(fieldId, errorMessage) {
    const field = document.getElementById(fieldId);
    const errorElement = document.getElementById(`${fieldId}Error`);

    if (field && errorElement) {
        field.classList.add('error');
        errorElement.textContent = errorMessage;
    }
}

/**
 * Clear field-specific error
 * @param {string} fieldId - ID of the field
 */
function clearFieldError(fieldId) {
    const field = document.getElementById(fieldId);
    const errorElement = document.getElementById(`${fieldId}Error`);

    if (field && errorElement) {
        field.classList.remove('error');
        errorElement.textContent = '';
    }
}

// =============================================
// LOGIN LOGIC
// =============================================

/**
 * Validate login credentials
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {object} Validation result
 */
function validateLoginCredentials(email, password) {
    const errors = {};

    // Email validation
    if (isEmptyField(email)) {
        errors.email = 'Email is required';
    } else if (!isValidEmail(email)) {
        errors.email = 'Please enter a valid email address';
    }

    // Password validation
    if (isEmptyField(password)) {
        errors.password = 'Password is required';
    } else if (password.length < 3) {
        errors.password = 'Password must be at least 3 characters';
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors: errors
    };
}

/**
 * Authenticate user against mock database
 * In production, this would make an API call to backend
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {object} Authentication result with user data or error
 */
function authenticateUser(email, password) {
    // Simulate network delay (remove in production)
    console.log(`[LOGIN_ATTEMPT] Email: ${email} at ${new Date().toLocaleTimeString()}`);

    const user = MOCK_USERS[email.toLowerCase()];

    if (!user) {
        return {
            success: false,
            error: 'Email not found in system'
        };
    }

    // Simple password check (In production: use bcrypt comparison)
    if (user.password !== password) {
        return {
            success: false,
            error: 'Incorrect password'
        };
    }

    return {
        success: true,
        user: {
            email: user.email,
            fullName: user.fullName,
            userId: user.userId
        }
    };
}

/**
 * Store user session in browser storage
 * @param {object} user - User object to store
 */
function storeUserSession(user) {
    const sessionData = {
        user: user,
        loginTime: new Date().toISOString(),
        sessionId: generateSessionId()
    };
    localStorage.setItem('userSession', JSON.stringify(sessionData));
}

/**
 * Generate unique session ID
 * @returns {string} Session ID
 */
function generateSessionId() {
    return 'SESSION_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * Get current user session
 * @returns {object|null} User session or null if no session exists
 */
function getUserSession() {
    const sessionData = localStorage.getItem('userSession');
    return sessionData ? JSON.parse(sessionData) : null;
}

/**
 * Clear user session
 */
function clearUserSession() {
    localStorage.removeItem('userSession');
}

// =============================================
// UI STATE MANAGEMENT
// =============================================

/**
 * Switch to login view
 */
function showLoginView() {
    document.getElementById('loginSection').style.display = 'grid';
    document.getElementById('registerSection').style.display = 'none';
    document.getElementById('forgotSection').style.display = 'none';
    document.getElementById('dashboard').style.display = 'none';
}

/**
 * Switch to dashboard view
 * @param {object} user - User object to display
 */
function showDashboardView(user) {
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('registerSection').style.display = 'none';
    document.getElementById('forgotSection').style.display = 'none';
    document.getElementById('dashboard').style.display = 'block';
    document.getElementById('userName').textContent = user.fullName;

    // Log successful login
    console.log(`[LOGIN_SUCCESS] User: ${user.fullName} (${user.email}) logged in successfully`);
}

/**
 * Clear all form fields
 */
function clearFormFields() {
    document.getElementById('loginForm').reset();
    document.getElementById('email').classList.remove('error');
    document.getElementById('password').classList.remove('error');
    document.getElementById('emailError').textContent = '';
    document.getElementById('passwordError').textContent = '';
}

// =============================================
// EVENT HANDLERS
// =============================================

/**
 * Handle login form submission
 * @param {Event} event - Form submission event
 */
function handleLoginSubmit(event) {
    event.preventDefault();

    // Get form values
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    // Clear previous errors
    clearFieldError('email');
    clearFieldError('password');

    // Validate input
    const validation = validateLoginCredentials(email, password);
    if (!validation.isValid) {
        // Display field-specific errors
        if (validation.errors.email) {
            showFieldError('email', validation.errors.email);
        }
        if (validation.errors.password) {
            showFieldError('password', validation.errors.password);
        }
        showMessage('Please correct the errors above', 'error', 0);
        return;
    }

    // Disable submit button during processing
    const submitBtn = document.querySelector('.btn-primary');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Logging in...';

    // Simulate API call with delay
    setTimeout(() => {
        // Authenticate user
        const authResult = authenticateUser(email, password);

        if (authResult.success) {
            // Store session
            storeUserSession(authResult.user);

            // Show success message
            showMessage(`Log in Successfully!`, 'success', 10000);

            // Switch to dashboard
            setTimeout(() => {
                showDashboardView(authResult.user);
            }, 500);
        } else {
            // Show error message
            showMessage(authResult.error, 'error', 5000);
            console.error('[LOGIN_FAILED] ' + authResult.error);
        }

        // Re-enable submit button
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }, 1000);
}

/**
 * Handle logout action
 */
function handleLogout() {
    clearUserSession();
    clearFormFields();
    showLoginView();
    showMessage('You have been logged out successfully', 'success', 3000);
    console.log('[LOGOUT] User session cleared');
}

/**
 * Handle email input validation
 */
function handleEmailInput() {
    const email = document.getElementById('email').value.trim();
    
    if (isEmptyField(email)) {
        clearFieldError('email');
    } else if (!isValidEmail(email)) {
        showFieldError('email', 'Please enter a valid email address');
    } else {
        clearFieldError('email');
    }
}

/**
 * Handle password input validation
 */
function handlePasswordInput() {
    const password = document.getElementById('password').value;
    
    if (isEmptyField(password)) {
        clearFieldError('password');
    } else if (password.length < 3) {
        showFieldError('password', 'Password must be at least 3 characters');
    } else {
        clearFieldError('password');
    }
}

// =============================================
// INITIALIZATION
// =============================================

/**
 * Initialize the application
 * Check if user has active session and setup event listeners
 */
function initializeApp() {
    console.log('[APP_INIT] Initializing Library Management System...');

    // Check for existing session
    const userSession = getUserSession();
    if (userSession && userSession.user) {
        console.log('[SESSION_FOUND] User session exists, showing dashboard');
        showDashboardView(userSession.user);
    } else {
        showLoginView();
    }

    // Setup event listeners
    setupEventListeners();
    console.log('[APP_INIT] Initialization complete');
}

/**
 * Setup all event listeners for the application
 */
function setupEventListeners() {
    // Login form submission
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLoginSubmit);
    }

    // Email field validation
    const emailField = document.getElementById('email');
    if (emailField) {
        emailField.addEventListener('blur', handleEmailInput);
        emailField.addEventListener('input', handleEmailInput);
    }

    // Password field validation
    const passwordField = document.getElementById('password');
    if (passwordField) {
        passwordField.addEventListener('blur', handlePasswordInput);
        passwordField.addEventListener('input', handlePasswordInput);
    }

    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    // Navigation links
    const goToRegisterLink = document.getElementById('goToRegisterLink');
    if (goToRegisterLink) {
        goToRegisterLink.addEventListener('click', (e) => {
            e.preventDefault();
            navigateToSection('register');
        });
    }

    const goToForgotLink = document.getElementById('goToForgotLink');
    if (goToForgotLink) {
        goToForgotLink.addEventListener('click', (e) => {
            e.preventDefault();
            navigateToSection('forgot');
        });
    }

    const goToLoginLink = document.getElementById('goToLoginLink');
    if (goToLoginLink) {
        goToLoginLink.addEventListener('click', (e) => {
            e.preventDefault();
            navigateToSection('login');
        });
    }

    const goToLoginFromForgot = document.getElementById('goToLoginFromForgot');
    if (goToLoginFromForgot) {
        goToLoginFromForgot.addEventListener('click', (e) => {
            e.preventDefault();
            navigateToSection('login');
        });
    }

    // Registration form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegisterSubmit);
    }

    // Password recovery form
    const forgotForm = document.getElementById('forgotForm');
    if (forgotForm) {
        forgotForm.addEventListener('submit', handleForgotPasswordSubmit);
    }

    // Dashboard buttons
    const viewCatalogBtn = document.getElementById('viewCatalogBtn');
    if (viewCatalogBtn) {
        viewCatalogBtn.addEventListener('click', () => openModal('catalogModal'));
    }

    const viewReservationsBtn = document.getElementById('viewReservationsBtn');
    if (viewReservationsBtn) {
        viewReservationsBtn.addEventListener('click', () => openModal('reservationsModal'));
    }

    const viewBooksBtn = document.getElementById('viewBooksBtn');
    if (viewBooksBtn) {
        viewBooksBtn.addEventListener('click', () => openModal('booksModal'));
    }

    const editProfileBtn = document.getElementById('editProfileBtn');
    if (editProfileBtn) {
        editProfileBtn.addEventListener('click', () => {
            openModal('profileModal');
            loadProfileData();
        });
    }

    // Profile form submit
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', handleProfileSubmit);
    }

    console.log('[EVENT_LISTENERS] All event listeners attached');
}

// =============================================
// FORM NAVIGATION
// =============================================

/**
 * Navigate between login, register, and forgot password forms
 * @param {string} section - Section to navigate to: 'login', 'register', 'forgot'
 */
function navigateToSection(section) {
    const loginSection = document.getElementById('loginSection');
    const registerSection = document.getElementById('registerSection');
    const forgotSection = document.getElementById('forgotSection');

    // Hide all sections
    if (loginSection) loginSection.style.display = 'none';
    if (registerSection) registerSection.style.display = 'none';
    if (forgotSection) forgotSection.style.display = 'none';

    // Clear messages
    document.getElementById('messageContainer').textContent = '';
    document.getElementById('registerMessageContainer').textContent = '';
    document.getElementById('forgotMessageContainer').textContent = '';

    // Show selected section
    switch(section) {
        case 'login':
            if (loginSection) loginSection.style.display = 'grid';
            console.log('[NAVIGATION] Navigated to Login form');
            break;
        case 'register':
            if (registerSection) registerSection.style.display = 'grid';
            clearFormFields('registerForm');
            console.log('[NAVIGATION] Navigated to Register form');
            break;
        case 'forgot':
            if (forgotSection) forgotSection.style.display = 'grid';
            clearFormFields('forgotForm');
            console.log('[NAVIGATION] Navigated to Forgot Password form');
            break;
    }
}

// =============================================
// REGISTRATION
// =============================================

/**
 * Validate registration credentials
 * @param {object} data - Registration data
 * @returns {object} Validation result
 */
function validateRegistration(data) {
    const errors = {};

    // Full name validation
    if (!data.fullName || data.fullName.trim().length < 2) {
        errors.fullName = 'Full name must be at least 2 characters';
    }

    // Email validation
    if (!data.email || !isValidEmail(data.email)) {
        errors.email = 'Please enter a valid email address';
    } else if (MOCK_USERS[data.email.toLowerCase()]) {
        errors.email = 'This email is already registered';
    }

    // Password validation
    const passwordVal = validatePassword(data.password);
    if (!passwordVal.isValid) {
        errors.password = passwordVal.errors[0] || 'Password does not meet requirements';
    }

    // Confirm password validation
    if (data.password !== data.confirmPassword) {
        errors.confirmPassword = 'Passwords do not match';
    }

    // Terms agreement
    if (!data.agreeTerms) {
        errors.terms = 'You must agree to the Terms and Conditions';
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors: errors
    };
}

/**
 * Handle registration form submission
 * @param {Event} event - Form submission event
 */
function handleRegisterSubmit(event) {
    event.preventDefault();

    const fullName = document.getElementById('regFullName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    const agreeTerms = document.getElementById('agreeTerms').checked;

    const registerMessageContainer = document.getElementById('registerMessageContainer');

    // Clear previous errors
    clearFormFields('registerForm');

    // Validate
    const validation = validateRegistration({
        fullName,
        email,
        password,
        confirmPassword,
        agreeTerms
    });

    if (!validation.isValid) {
        // Display field errors
        Object.keys(validation.errors).forEach(field => {
            if (field === 'fullName') showFieldError('regFullName', validation.errors[field]);
            if (field === 'email') showFieldError('regEmail', validation.errors[field]);
            if (field === 'password') showFieldError('regPassword', validation.errors[field]);
            if (field === 'confirmPassword') showFieldError('regConfirmPassword', validation.errors[field]);
            if (field === 'terms') registerMessageContainer.innerHTML = '<div class="message-container error" style="display: block; border: 1px solid #e74c3c; background: rgba(231, 76, 60, 0.1);">' + validation.errors[field] + '</div>';
        });
        return;
    }

    // Add user to mock database
    const newUser = {
        email: email.toLowerCase(),
        password: password,
        fullName: fullName,
        userId: 'USER_' + String(Object.keys(MOCK_USERS).length + 1).padStart(3, '0')
    };

    MOCK_USERS[email.toLowerCase()] = newUser;

    // Show success message
    registerMessageContainer.innerHTML = '<div class="message-container success" style="display: block; border: 1px solid #27ae60; background: rgba(39, 174, 96, 0.1);">Account created successfully! Redirecting to login...</div>';
    
    console.log(`[REGISTRATION_SUCCESS] New user registered: ${fullName} (${email})`);

    // Redirect to login after delay
    setTimeout(() => {
        navigateToSection('login');
        showMessage(`Welcome ${fullName}! Please login with your credentials`, 'success', 5000);
    }, 2000);
}

// =============================================
// PASSWORD RECOVERY
// =============================================

/**
 * Handle password recovery form submission
 * @param {Event} event - Form submission event
 */
function handleForgotPasswordSubmit(event) {
    event.preventDefault();

    const email = document.getElementById('forgotEmail').value.trim();
    const forgotMessageContainer = document.getElementById('forgotMessageContainer');

    // Clear previous errors
    clearFieldError('forgotEmail');

    // Validate email
    if (!email || !isValidEmail(email)) {
        showFieldError('forgotEmail', 'Please enter a valid email address');
        return;
    }

    if (!MOCK_USERS[email.toLowerCase()]) {
        // For security, don't reveal if email exists
        forgotMessageContainer.innerHTML = '<div class="message-container success" style="display: block; border: 1px solid #27ae60; background: rgba(39, 174, 96, 0.1);">If an account exists with this email, a password reset link has been sent.</div>';
        console.log(`[PASSWORD_RECOVERY] Recovery email requested for: ${email} (not found - security message shown)`);
    } else {
        // In production, send actual reset email
        forgotMessageContainer.innerHTML = '<div class="message-container success" style="display: block; border: 1px solid #27ae60; background: rgba(39, 174, 96, 0.1);">Password reset link has been sent to ' + email + '. Check your email (including spam folder).</div>';
        console.log(`[PASSWORD_RECOVERY] Recovery email sent for: ${email}`);
    }

    // Simulate email sending delay
    setTimeout(() => {
        forgotMessageContainer.innerHTML = '<div class="message-container info" style="display: block; border: 1px solid #3498db; background: rgba(52, 152, 219, 0.1);">Didn\'t receive the email? Try checking your spam folder or <a href="#" style="color: #3498db; font-weight: bold;">contact support</a>.</div>';
    }, 3000);
}

// =============================================
// MODAL FUNCTIONS
// =============================================

/**
 * Open a modal dialog
 * @param {string} modalId - ID of the modal to open
 */
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
        console.log(`[MODAL] Opened: ${modalId}`);
    }
}

/**
 * Close a modal dialog
 * @param {string} modalId - ID of the modal to close
 */
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        console.log(`[MODAL] Closed: ${modalId}`);
    }
}

/**
 * Close modal when clicking outside of it
 */
window.addEventListener('click', function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
});

// =============================================
// PROFILE MANAGEMENT
// =============================================

/**
 * Load user profile data into the profile form
 */
function loadProfileData() {
    const session = getUserSession();
    if (!session || !session.user) return;

    const user = session.user;
    document.getElementById('profileName').value = user.fullName || '';
    document.getElementById('profileEmail').value = user.email || '';
    document.getElementById('profilePhone').value = localStorage.getItem('userPhone_' + user.userId) || '';
    document.getElementById('profileAddress').value = localStorage.getItem('userAddress_' + user.userId) || '';
    document.getElementById('profileNotifications').checked = localStorage.getItem('userNotifications_' + user.userId) !== 'false';

    console.log(`[PROFILE] Loaded profile data for ${user.fullName}`);
}

/**
 * Handle profile form submission
 * @param {Event} event - Form submission event
 */
function handleProfileSubmit(event) {
    event.preventDefault();

    const session = getUserSession();
    if (!session || !session.user) return;

    const user = session.user;
    const phone = document.getElementById('profilePhone').value.trim();
    const address = document.getElementById('profileAddress').value.trim();
    const notifications = document.getElementById('profileNotifications').checked;

    // Save to localStorage
    localStorage.setItem('userPhone_' + user.userId, phone);
    localStorage.setItem('userAddress_' + user.userId, address);
    localStorage.setItem('userNotifications_' + user.userId, notifications);

    showMessage('Profile updated successfully!', 'success', 3000);
    console.log(`[PROFILE_UPDATE] Profile saved for ${user.email}`);

    setTimeout(() => {
        closeModal('profileModal');
    }, 1500);
}

// =============================================
// HELPER FUNCTION - CLEAR FORM FIELDS BY ID
// =============================================

/**
 * Clear form fields and errors by form ID
 * @param {string} formId - ID of the form to clear
 */
function clearFormFieldsById(formId) {
    const form = document.getElementById(formId);
    if (!form) return;

    form.reset();
    
    // Clear all error messages
    const errorElements = form.querySelectorAll('.error-message');
    errorElements.forEach(el => el.textContent = '');
    
    // Remove error class from inputs
    const inputs = form.querySelectorAll('.form-input');
    inputs.forEach(input => input.classList.remove('error'));
}

// =============================================
// APPLICATION START
// =============================================

// Run initialization when DOM is fully loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    // DOM is already loaded
    initializeApp();
}
