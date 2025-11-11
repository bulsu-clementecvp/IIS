// Product Management Functions
import { db } from './firebase-config.js';
import { 
    collection, 
    addDoc, 
    getDocs, 
    doc, 
    getDoc, 
    updateDoc, 
    deleteDoc, 
    query, 
    where, 
    orderBy, 
    limit,
    serverTimestamp 
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

/**
 * Fetch products from Firestore
 * @param {number} limitCount - Optional limit for number of products to fetch
 * @param {Object} filters - Optional filters (category, type)
 * @returns {Promise<Array>} Array of product objects
 */
export async function fetchProducts(limitCount = null, filters = {}) {
    try {
        let productsQuery = collection(db, 'products');
        const constraints = [];
        
        // Apply filters
        if (filters.category) {
            constraints.push(where('category', '==', filters.category));
        }
        
        if (filters.type) {
            constraints.push(where('type', '==', filters.type));
        }
        
        // Add ordering
        constraints.push(orderBy('createdAt', 'desc'));
        
        // Add limit if specified
        if (limitCount) {
            constraints.push(limit(limitCount));
        }
        
        // Build query
        if (constraints.length > 0) {
            productsQuery = query(productsQuery, ...constraints);
        }
        
        const querySnapshot = await getDocs(productsQuery);
        const products = [];
        
        querySnapshot.forEach((doc) => {
            products.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        console.log(`Fetched ${products.length} products`);
        return products;
    } catch (error) {
        console.error('Error fetching products:', error);
        throw new Error('Failed to load products. Please try again.');
    }
}

/**
 * Fetch a single product by ID
 * @param {string} productId - Product document ID
 * @returns {Promise<Object>} Product object
 */
export async function fetchProductById(productId) {
    try {
        const productDoc = await getDoc(doc(db, 'products', productId));
        
        if (!productDoc.exists()) {
            throw new Error('Product not found');
        }
        
        return {
            id: productDoc.id,
            ...productDoc.data()
        };
    } catch (error) {
        console.error('Error fetching product:', error);
        throw error;
    }
}

/**
 * Add a new product to Firestore (Admin only)
 * @param {Object} productData - Product information
 * @returns {Promise<string>} Product document ID
 */
export async function addProduct(productData) {
    try {
        // Validate required fields
        if (!productData.name || !productData.category || !productData.type || 
            productData.price === undefined || productData.stock === undefined) {
            throw new Error('Missing required product fields');
        }
        
        // Create product document
        const product = {
            name: productData.name,
            category: productData.category,
            type: productData.type,
            price: parseFloat(productData.price),
            stock: parseInt(productData.stock),
            description: productData.description || '',
            imageUrl: productData.imageUrl || '',
            sizes: productData.sizes || ['S', 'M', 'L', 'XL'],
            createdAt: serverTimestamp()
        };
        
        const docRef = await addDoc(collection(db, 'products'), product);
        console.log('Product added with ID:', docRef.id);
        return docRef.id;
    } catch (error) {
        console.error('Error adding product:', error);
        throw new Error('Failed to add product. Please try again.');
    }
}

/**
 * Update an existing product (Admin only)
 * @param {string} productId - Product document ID
 * @param {Object} updates - Fields to update
 * @returns {Promise<void>}
 */
export async function updateProduct(productId, updates) {
    try {
        const productRef = doc(db, 'products', productId);
        await updateDoc(productRef, {
            ...updates,
            updatedAt: serverTimestamp()
        });
        
        console.log('Product updated:', productId);
    } catch (error) {
        console.error('Error updating product:', error);
        throw new Error('Failed to update product. Please try again.');
    }
}

/**
 * Delete a product (Admin only)
 * @param {string} productId - Product document ID
 * @returns {Promise<void>}
 */
export async function deleteProduct(productId) {
    try {
        await deleteDoc(doc(db, 'products', productId));
        console.log('Product deleted:', productId);
    } catch (error) {
        console.error('Error deleting product:', error);
        throw new Error('Failed to delete product. Please try again.');
    }
}

/**
 * Update product stock (Admin only)
 * @param {string} productId - Product document ID
 * @param {number} newStock - New stock quantity
 * @returns {Promise<void>}
 */
export async function updateProductStock(productId, newStock) {
    try {
        const productRef = doc(db, 'products', productId);
        await updateDoc(productRef, {
            stock: parseInt(newStock),
            updatedAt: serverTimestamp()
        });
        
        console.log('Product stock updated:', productId);
    } catch (error) {
        console.error('Error updating stock:', error);
        throw new Error('Failed to update stock. Please try again.');
    }
}

/**
 * Search products by name
 * @param {string} searchTerm - Search term
 * @returns {Promise<Array>} Array of matching products
 */
export async function searchProducts(searchTerm) {
    try {
        const productsSnapshot = await getDocs(collection(db, 'products'));
        const products = [];
        
        productsSnapshot.forEach((doc) => {
            const product = { id: doc.id, ...doc.data() };
            if (product.name.toLowerCase().includes(searchTerm.toLowerCase())) {
                products.push(product);
            }
        });
        
        return products;
    } catch (error) {
        console.error('Error searching products:', error);
        throw new Error('Failed to search products. Please try again.');
    }
}

/**
 * Get products by category
 * @param {string} category - Category name (Men, Women, Kids)
 * @returns {Promise<Array>} Array of products in the category
 */
export async function getProductsByCategory(category) {
    return fetchProducts(null, { category });
}

/**
 * Get products by type
 * @param {string} type - Product type (SHIRTS, PANTS)
 * @returns {Promise<Array>} Array of products of the type
 */
export async function getProductsByType(type) {
    return fetchProducts(null, { type });
}

/**
 * Check product availability
 * @param {string} productId - Product document ID
 * @param {number} quantity - Desired quantity
 * @returns {Promise<boolean>} True if available, false otherwise
 */
export async function checkProductAvailability(productId, quantity) {
    try {
        const product = await fetchProductById(productId);
        return product.stock >= quantity;
    } catch (error) {
        console.error('Error checking availability:', error);
        return false;
    }
}
