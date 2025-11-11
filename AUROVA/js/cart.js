// Shopping Cart Functions
import { auth, db } from './firebase-config.js';
import { 
    doc, 
    getDoc, 
    updateDoc, 
    arrayUnion, 
    arrayRemove,
    serverTimestamp 
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

/**
 * Add a product to the user's cart
 * @param {Object} product - Product object to add
 * @param {number} quantity - Quantity to add (default: 1)
 * @param {string} size - Selected size (optional)
 * @returns {Promise<void>}
 */
export async function addToCart(product, quantity = 1, size = 'M') {
    try {
        // Check if user is authenticated
        const user = auth.currentUser;
        if (!user) {
            throw new Error('Please log in to add items to cart');
        }
        
        // Check if product has stock
        if (product.stock === 0) {
            throw new Error('Product is out of stock');
        }
        
        if (quantity > product.stock) {
            throw new Error(`Only ${product.stock} items available in stock`);
        }
        
        // Get user document
        const userRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userRef);
        
        if (!userDoc.exists()) {
            throw new Error('User profile not found');
        }
        
        const userData = userDoc.data();
        const cart = userData.cart || [];
        
        // Check if product already exists in cart
        const existingItemIndex = cart.findIndex(item => 
            item.productId === product.id && item.size === size
        );
        
        if (existingItemIndex !== -1) {
            // Update quantity of existing item
            cart[existingItemIndex].quantity += quantity;
            
            // Check if new quantity exceeds stock
            if (cart[existingItemIndex].quantity > product.stock) {
                throw new Error(`Cannot add more than ${product.stock} items`);
            }
        } else {
            // Add new item to cart
            cart.push({
                productId: product.id,
                name: product.name,
                price: product.price,
                quantity: quantity,
                size: size,
                imageUrl: product.imageUrl || '',
                category: product.category,
                type: product.type,
                stock: product.stock
            });
        }
        
        // Update user's cart in Firestore
        await updateDoc(userRef, {
            cart: cart,
            updatedAt: serverTimestamp()
        });
        
        console.log('Product added to cart');
    } catch (error) {
        console.error('Error adding to cart:', error);
        throw error;
    }
}

/**
 * Get the current user's cart
 * @returns {Promise<Array>} Array of cart items
 */
export async function getCart() {
    try {
        const user = auth.currentUser;
        if (!user) {
            return [];
        }
        
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        
        if (!userDoc.exists()) {
            return [];
        }
        
        return userDoc.data().cart || [];
    } catch (error) {
        console.error('Error getting cart:', error);
        throw new Error('Failed to load cart. Please try again.');
    }
}

/**
 * Update quantity of a cart item
 * @param {string} productId - Product ID in the cart
 * @param {number} newQuantity - New quantity
 * @param {string} size - Size of the item (optional)
 * @returns {Promise<void>}
 */
export async function updateCartItemQuantity(productId, newQuantity, size = null) {
    try {
        const user = auth.currentUser;
        if (!user) {
            throw new Error('Please log in to update cart');
        }
        
        if (newQuantity < 1) {
            throw new Error('Quantity must be at least 1');
        }
        
        const userRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userRef);
        
        if (!userDoc.exists()) {
            throw new Error('User profile not found');
        }
        
        const cart = userDoc.data().cart || [];
        const itemIndex = cart.findIndex(item => {
            if (size) {
                return item.productId === productId && item.size === size;
            }
            return item.productId === productId;
        });
        
        if (itemIndex === -1) {
            throw new Error('Item not found in cart');
        }
        
        // Check stock availability
        if (newQuantity > cart[itemIndex].stock) {
            throw new Error(`Only ${cart[itemIndex].stock} items available`);
        }
        
        cart[itemIndex].quantity = newQuantity;
        
        await updateDoc(userRef, {
            cart: cart,
            updatedAt: serverTimestamp()
        });
        
        console.log('Cart item quantity updated');
    } catch (error) {
        console.error('Error updating cart quantity:', error);
        throw error;
    }
}

/**
 * Remove a product from the cart
 * @param {string} productId - Product ID to remove
 * @param {string} size - Size of the item (optional)
 * @returns {Promise<void>}
 */
export async function removeFromCart(productId, size = null) {
    try {
        const user = auth.currentUser;
        if (!user) {
            throw new Error('Please log in to modify cart');
        }
        
        const userRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userRef);
        
        if (!userDoc.exists()) {
            throw new Error('User profile not found');
        }
        
        const cart = userDoc.data().cart || [];
        const updatedCart = cart.filter(item => {
            if (size) {
                return !(item.productId === productId && item.size === size);
            }
            return item.productId !== productId;
        });
        
        await updateDoc(userRef, {
            cart: updatedCart,
            updatedAt: serverTimestamp()
        });
        
        console.log('Product removed from cart');
    } catch (error) {
        console.error('Error removing from cart:', error);
        throw error;
    }
}

/**
 * Clear the entire cart
 * @returns {Promise<void>}
 */
export async function clearCart() {
    try {
        const user = auth.currentUser;
        if (!user) {
            throw new Error('Please log in to clear cart');
        }
        
        const userRef = doc(db, 'users', user.uid);
        await updateDoc(userRef, {
            cart: [],
            updatedAt: serverTimestamp()
        });
        
        console.log('Cart cleared');
    } catch (error) {
        console.error('Error clearing cart:', error);
        throw new Error('Failed to clear cart. Please try again.');
    }
}

/**
 * Get cart item count
 * @returns {Promise<number>} Number of items in cart
 */
export async function getCartItemCount() {
    try {
        const cart = await getCart();
        return cart.length;
    } catch (error) {
        console.error('Error getting cart count:', error);
        return 0;
    }
}

/**
 * Calculate cart total
 * @returns {Promise<Object>} Object with subtotal, tax, shipping, and total
 */
export async function calculateCartTotal() {
    try {
        const cart = await getCart();
        
        const subtotal = cart.reduce((sum, item) => {
            return sum + (item.price * item.quantity);
        }, 0);
        
        const shipping = subtotal > 100 ? 0 : 10; // Free shipping over $100
        const tax = subtotal * 0.1; // 10% tax
        const total = subtotal + shipping + tax;
        
        return {
            subtotal: subtotal.toFixed(2),
            shipping: shipping.toFixed(2),
            tax: tax.toFixed(2),
            total: total.toFixed(2)
        };
    } catch (error) {
        console.error('Error calculating cart total:', error);
        return {
            subtotal: '0.00',
            shipping: '0.00',
            tax: '0.00',
            total: '0.00'
        };
    }
}

/**
 * Validate cart items against current product stock
 * @returns {Promise<Array>} Array of validation errors (empty if all valid)
 */
export async function validateCart() {
    try {
        const cart = await getCart();
        const errors = [];
        
        for (const item of cart) {
            // In a real application, you would fetch the current product data
            // to check stock availability
            if (item.quantity > item.stock) {
                errors.push({
                    productId: item.productId,
                    message: `${item.name} only has ${item.stock} items in stock`
                });
            }
        }
        
        return errors;
    } catch (error) {
        console.error('Error validating cart:', error);
        return [];
    }
}

/**
 * Merge local cart with user cart after login (future implementation)
 * @param {Array} localCart - Local cart items to merge
 * @returns {Promise<void>}
 */
export async function mergeCart(localCart) {
    try {
        if (!localCart || localCart.length === 0) {
            return;
        }
        
        const user = auth.currentUser;
        if (!user) {
            throw new Error('Please log in to merge cart');
        }
        
        const userRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userRef);
        
        if (!userDoc.exists()) {
            throw new Error('User profile not found');
        }
        
        const userCart = userDoc.data().cart || [];
        
        // Merge carts (avoid duplicates)
        const mergedCart = [...userCart];
        
        localCart.forEach(localItem => {
            const existingIndex = mergedCart.findIndex(item => 
                item.productId === localItem.productId && item.size === localItem.size
            );
            
            if (existingIndex !== -1) {
                // Update quantity
                mergedCart[existingIndex].quantity += localItem.quantity;
            } else {
                // Add new item
                mergedCart.push(localItem);
            }
        });
        
        await updateDoc(userRef, {
            cart: mergedCart,
            updatedAt: serverTimestamp()
        });
        
        console.log('Cart merged successfully');
    } catch (error) {
        console.error('Error merging cart:', error);
        throw error;
    }
}
