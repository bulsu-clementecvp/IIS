// Authentication Functions
import { auth, db } from './firebase-config.js';
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut,
    onAuthStateChanged as firebaseOnAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { 
    doc, 
    setDoc, 
    serverTimestamp 
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

/**
 * Sign up a new user with email and password
 * @param {string} email - User's email address
 * @param {string} password - User's password
 * @param {string} name - User's full name
 * @returns {Promise<Object>} User credential object
 */
export async function signupWithEmail(email, password, name) {
    try {
        // Create user account
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Check if this is the default admin account
        const isAdmin = email.toLowerCase() === 'admin@sample.com';
        
        // Create user document in Firestore
        await setDoc(doc(db, 'users', user.uid), {
            email: email,
            name: name,
            role: isAdmin ? 'admin' : 'customer', // Auto-admin for specific email
            cart: [],
            createdAt: serverTimestamp()
        });
        
        console.log('User signed up successfully:', user.uid);
        return userCredential;
    } catch (error) {
        console.error('Error signing up:', error);
        throw handleAuthError(error);
    }
}

/**
 * Log in an existing user with email and password
 * @param {string} email - User's email address
 * @param {string} password - User's password
 * @returns {Promise<Object>} User credential object
 */
export async function loginWithEmail(email, password) {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        console.log('User logged in successfully:', userCredential.user.uid);
        return userCredential;
    } catch (error) {
        console.error('Error logging in:', error);
        throw handleAuthError(error);
    }
}

/**
 * Log out the current user
 * @returns {Promise<void>}
 */
export async function logout() {
    try {
        await signOut(auth);
        console.log('User logged out successfully');
    } catch (error) {
        console.error('Error logging out:', error);
        throw new Error('Failed to log out. Please try again.');
    }
}

/**
 * Get the current authenticated user
 * @returns {Object|null} Current user object or null if not authenticated
 */
export function getCurrentUser() {
    return auth.currentUser;
}

/**
 * Check if user is authenticated
 * @returns {boolean} True if user is authenticated, false otherwise
 */
export function isAuthenticated() {
    return auth.currentUser !== null;
}

/**
 * Listen to authentication state changes
 * @param {Function} callback - Callback function to execute when auth state changes
 * @returns {Function} Unsubscribe function
 */
export function onAuthStateChanged(callback) {
    return firebaseOnAuthStateChanged(auth, callback);
}

/**
 * Handle Firebase authentication errors
 * @param {Object} error - Firebase error object
 * @returns {Error} Formatted error with user-friendly message
 */
function handleAuthError(error) {
    const errorCode = error.code;
    let errorMessage = 'An error occurred. Please try again.';
    
    switch (errorCode) {
        case 'auth/email-already-in-use':
            errorMessage = 'This email is already registered. Please log in instead.';
            break;
        case 'auth/invalid-email':
            errorMessage = 'Invalid email address format.';
            break;
        case 'auth/operation-not-allowed':
            errorMessage = 'Email/password accounts are not enabled. Please contact support.';
            break;
        case 'auth/weak-password':
            errorMessage = 'Password is too weak. Please use at least 6 characters.';
            break;
        case 'auth/user-disabled':
            errorMessage = 'This account has been disabled. Please contact support.';
            break;
        case 'auth/user-not-found':
            errorMessage = 'No account found with this email. Please sign up.';
            break;
        case 'auth/wrong-password':
            errorMessage = 'Incorrect password. Please try again.';
            break;
        case 'auth/too-many-requests':
            errorMessage = 'Too many failed login attempts. Please try again later.';
            break;
        case 'auth/network-request-failed':
            errorMessage = 'Network error. Please check your internet connection.';
            break;
        default:
            errorMessage = error.message || 'Authentication failed. Please try again.';
    }
    
    return new Error(errorMessage);
}

// Export auth instance for direct use if needed
export { auth };
