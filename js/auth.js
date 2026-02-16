/**
 * Zen Apartment - Authentication Logic
 * Handles Login, Signup, Logout, and Navbar State
 */

document.addEventListener('DOMContentLoaded', () => {
    // Listen for auth state changes - MOVED TO MAIN.JS
    // if (auth) {
    //     auth.onAuthStateChanged((user) => { ... });
    // }
    // Only keeping route protection for strictly auth pages if needed, 
    // but main.js handles global UI.
    // We can keep a specific dashboard protector here or rely on main.js logic if we move it.

    auth.onAuthStateChanged((user) => {
        handleProtectedRoutes(user);
    });


    // Attach Event Listeners to Forms
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }

    const resetForm = document.getElementById('resetForm');
    if (resetForm) {
        resetForm.addEventListener('submit', handleForgotPassword);
    }

    const logoutBtn = document.getElementById('logout-btn'); // Only on dashboard page or inside dropdown
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    const googleBtn = document.getElementById('googleLoginBtn');
    if (googleBtn) {
        googleBtn.addEventListener('click', handleGoogleLogin);
    }

    // Phone Login Listeners
    const sendOtpBtn = document.getElementById('sendOtpBtn');
    if (sendOtpBtn) {
        sendOtpBtn.addEventListener('click', handleSendOtp);
    }

    const verifyOtpBtn = document.getElementById('verifyOtpBtn');
    if (verifyOtpBtn) {
        verifyOtpBtn.addEventListener('click', handleVerifyOtp);
    }
});

// Update Navbar - MOVED TO MAIN.JS

// Global for Phone Auth
window.confirmationResult = null;
window.recaptchaVerifier = null;

// UI Switcher
window.switchLoginTab = function (method) {
    const tabEmail = document.getElementById('tabEmail');
    const tabPhone = document.getElementById('tabPhone');
    const emailForm = document.getElementById('loginForm');
    const phoneForm = document.getElementById('phoneLoginForm');
    const errorMsg = document.getElementById('auth-error');

    if (errorMsg) errorMsg.style.display = 'none';

    if (method === 'email') {
        tabEmail.classList.add('active');
        tabPhone.classList.remove('active');
        emailForm.style.display = 'block';
        phoneForm.style.display = 'none';

        tabEmail.style.color = 'var(--primary-color)';
        tabEmail.style.borderBottomColor = 'var(--primary-color)';
        tabPhone.style.color = '#999';
        tabPhone.style.borderBottomColor = 'transparent';
    } else {
        tabPhone.classList.add('active');
        tabEmail.classList.remove('active');
        phoneForm.style.display = 'block';
        emailForm.style.display = 'none';

        tabPhone.style.color = 'var(--primary-color)';
        tabPhone.style.borderBottomColor = 'var(--primary-color)';
        tabEmail.style.color = '#999';
        tabEmail.style.borderBottomColor = 'transparent';

        // Init Recaptcha only once
        if (!window.recaptchaVerifier) {
            setupRecaptcha();
        }
    }
}

function setupRecaptcha() {
    window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container', {
        'size': 'invisible',
        'callback': (response) => {
            // reCAPTCHA solved, allow signInWithPhoneNumber.
            // console.log("Recaptcha Verified");
        }
    });
}

function handleSendOtp() {
    const phoneNumber = document.getElementById('phoneNumber').value;
    const errorMsg = document.getElementById('auth-error');
    if (errorMsg) errorMsg.style.display = 'none';

    if (!phoneNumber) {
        showError(errorMsg, "Please enter a valid phone number.");
        return;
    }

    // Loader
    document.getElementById('phoneStep1').style.display = 'none';
    document.getElementById('phoneLoader').style.display = 'block';

    const appVerifier = window.recaptchaVerifier;

    auth.signInWithPhoneNumber(phoneNumber, appVerifier)
        .then((confirmationResult) => {
            // SMS sent. Prompt user to type the code.
            window.confirmationResult = confirmationResult;

            document.getElementById('phoneLoader').style.display = 'none';
            document.getElementById('phoneStep2').style.display = 'block';
        }).catch((error) => {
            console.error("SMS Error:", error);
            document.getElementById('phoneLoader').style.display = 'none';
            document.getElementById('phoneStep1').style.display = 'block';

            // Reset recaptcha
            if (window.recaptchaVerifier) window.recaptchaVerifier.render().then(function (widgetId) {
                grecaptcha.reset(widgetId);
            });

            showError(errorMsg, error.message);
        });
}

function handleVerifyOtp() {
    const code = document.getElementById('otpInput').value;
    const errorMsg = document.getElementById('auth-error');
    const verifyBtn = document.getElementById('verifyOtpBtn');

    if (!code) return;

    verifyBtn.disabled = true;
    verifyBtn.innerText = "Verifying...";
    if (errorMsg) errorMsg.style.display = 'none';

    window.confirmationResult.confirm(code).then((result) => {
        // User signed in successfully.
        const user = result.user;

        // Save user to Firestore (Phone users don't have display name initially)
        db.collection('users').doc(user.uid).set({
            phone: user.phoneNumber,
            createdAt: new Date()
        }, { merge: true }).then(() => {
            window.location.href = 'dashboard.html';
        });

    }).catch((error) => {
        verifyBtn.disabled = false;
        verifyBtn.innerText = "Verify & Login";
        showError(errorMsg, "Invalid Verification Code.");
    });
}

window.retryPhoneLogin = function () {
    document.getElementById('phoneStep2').style.display = 'none';
    document.getElementById('phoneStep1').style.display = 'block';
    document.getElementById('otpInput').value = '';
    const verifyBtn = document.getElementById('verifyOtpBtn');
    verifyBtn.disabled = false;
    verifyBtn.innerText = "Verify & Login";
}


// Handle Google Login

// Handle Google Login
// Handle Google Login
function handleGoogleLogin() {
    const provider = new firebase.auth.GoogleAuthProvider();
    const errorMsg = document.getElementById('auth-error');
    if (errorMsg) errorMsg.style.display = 'none';

    auth.signInWithPopup(provider)
        .then(async (result) => {
            const user = result.user;

            // Requirment C: Smart Profile Logic
            let displayName = user.displayName;

            // If name is missing (e.g. some email providers or privacy settings), prompt ONCE
            if (!displayName) {
                // Determine if we already asked? For now, we just ask if it's missing in the auth object.
                // A native prompt is the simplest way to block and get usage "ONCE" without complex UI state in a popup flow.
                displayName = prompt("Please enter your name for your profile:", "Guest");

                if (displayName) {
                    try {
                        await user.updateProfile({ displayName: displayName });
                    } catch (e) {
                        console.error("Profile update error", e);
                    }
                } else {
                    displayName = "User";
                }
            }

            // Create/Update user document
            db.collection('users').doc(user.uid).set({
                name: displayName,
                email: user.email,
                lastLogin: new Date()
                // Don't overwrite favorites or createdBy
            }, { merge: true }).then(() => {
                // Requirement B: Redirect to HOME PAGE (index.html)
                // "Automatically redirect user to HOME PAGE. No freezing."
                window.location.href = 'index.html';
            });
        }).catch((error) => {
            console.error(error);
            if (errorMsg) showError(errorMsg, error.message);
        });
}

// Handle Login
function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const errorMsg = document.getElementById('auth-error');
    const btn = e.target.querySelector('button');
    const originalText = btn.innerText;

    btn.innerText = 'Logging in...';
    btn.disabled = true;
    errorMsg.style.display = 'none';

    auth.signInWithEmailAndPassword(email, password)
        .then((userCredential) => {
            // Signed in
            window.location.href = 'dashboard.html';
        })
        .catch((error) => {
            btn.innerText = originalText;
            btn.disabled = false;
            showError(errorMsg, error.message);
        });
}

// Handle Signup
function handleSignup(e) {
    e.preventDefault();
    const name = document.getElementById('name').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('confirm-password')?.value;

    const errorMsg = document.getElementById('auth-error');
    const loader = document.getElementById('signupLoader');
    const successMsg = document.getElementById('signupSuccess');
    const btn = e.target.querySelector('button');
    const originalText = btn.innerText;

    // Reset UI
    if (errorMsg) errorMsg.style.display = 'none';
    if (loader) loader.style.display = 'none';
    if (successMsg) successMsg.style.display = 'none';
    btn.disabled = false;

    if (confirmPassword && password !== confirmPassword) {
        showError(errorMsg, "Passwords do not match.");
        return;
    }

    // Show Loader
    if (loader) loader.style.display = 'block';

    // Disable inputs/button
    btn.innerText = 'Processing...';
    btn.disabled = true;

    auth.createUserWithEmailAndPassword(email, password)
        .then((userCredential) => {
            // Account created
            const user = userCredential.user;
            user.updateProfile({
                displayName: name
            }).then(() => {
                db.collection('users').doc(user.uid).set({
                    name: name,
                    email: email,
                    favorites: [], // Initialize empty favorites
                    createdAt: new Date()
                }).then(() => {
                    // Success!
                    if (loader) loader.style.display = 'none';
                    if (successMsg) successMsg.style.display = 'block';

                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 2000);
                });
            });
        })
        .catch((error) => {
            // Error
            if (loader) loader.style.display = 'none';
            btn.innerText = originalText;
            btn.disabled = false;

            // Clean error message if it's a firebase one
            let cleanMessage = error.message;
            if (cleanMessage.includes("auth/email-already-in-use")) {
                cleanMessage = "This email is already in use.";
            } else if (cleanMessage.includes("auth/weak-password")) {
                cleanMessage = "Password should be at least 6 characters.";
            }

            showError(errorMsg, cleanMessage);
        });
}

// Handle Forgot Password
function handleForgotPassword(e) {
    e.preventDefault();
    const email = document.getElementById('resetEmail').value;
    const messageDiv = document.getElementById('auth-message');
    const errorMsg = document.getElementById('auth-error');
    const btn = e.target.querySelector('button');

    btn.disabled = true;
    errorMsg.style.display = 'none';
    messageDiv.style.display = 'none';

    auth.sendPasswordResetEmail(email)
        .then(() => {
            messageDiv.innerText = "Password reset email sent! Check your inbox.";
            messageDiv.style.display = 'block';
            btn.disabled = false;
        })
        .catch((error) => {
            btn.disabled = false;
            showError(errorMsg, error.message);
        });
}

// Handle Logout
function handleLogout(e) {
    e.preventDefault();
    auth.signOut().then(() => {
        window.location.href = 'login.html';
    }).catch((error) => {
        console.error('Logout error', error);
    });
}

// Protect Routes
// Protect Routes & Handle Redirects
function handleProtectedRoutes(user) {
    const path = window.location.pathname;
    const isDashboard = path.includes('dashboard.html');
    const isLoginPage = path.includes('login.html');
    const isSignupPage = path.includes('signup.html');

    if (isDashboard && !user) {
        // Redirect to login if trying to access dashboard without auth
        window.location.href = 'login.html';
    }

    // Redirect logged-in users away from login/signup pages
    if ((isLoginPage || isSignupPage) && user) {
        window.location.href = 'index.html';
    }

    // Requirement A: Update Login Text if User is authenticated (and somehow stays on page)
    if (isLoginPage && user) {
        const headerTitle = document.getElementById('login-header-title');
        if (headerTitle) headerTitle.innerText = "Welcome Back";
    }
}

// Helper: Show Error
function showError(element, message) {
    element.innerText = message;
    element.style.display = 'block';
}
