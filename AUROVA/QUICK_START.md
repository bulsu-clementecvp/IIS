# AUROVA - Quick Reference Guide

## 📁 Project Structure
```
AUROVA/
├── index.html              # Homepage with category cards
├── login.html              # User login page
├── signup.html             # User registration page
├── products.html           # Product listing with filters (✓ Modals)
├── cart.html               # Shopping cart page (✓ Modals)
├── checkout.html           # Order checkout page (✓ Modals)
├── account.html            # User account page (✓ Modals)
├── css/
│   └── style.css          # Custom monochrome styles
├── js/
│   ├── firebase-config.js # Firebase initialization
│   ├── auth.js            # Authentication functions
│   ├── products.js        # Product management
│   ├── cart.js            # Shopping cart functions
│   └── notifications.js   # ✨ NEW: Bootstrap modal notifications
├── admin/
│   ├── dashboard.html        # Admin dashboard with stats
│   ├── products.html         # Product management (CRUD)
│   ├── inventory.html        # Stock management
│   ├── orders.html           # Order management
│   ├── stock-management.html # ✨ NEW: Advanced stock control
│   └── manage-accounts.html  # ✨ NEW: User account management
├── includes/
│   └── notification-modals.html # Reusable modal templates
├── README.md              # Complete setup instructions
├── QUICK_START.md         # This file
└── MODAL_SYSTEM.md        # ✨ NEW: Modal notification guide
```

## 🔥 Firebase Setup Steps

### 1. Create Firebase Project
1. Visit https://console.firebase.google.com/
2. Click "Add Project" → Name it "AUROVA"
3. Disable Google Analytics (optional)
4. Click "Create Project"

### 2. Enable Services

**Authentication:**
- Go to "Authentication" → "Get Started"
- Click "Sign-in method" tab
- Enable "Email/Password"
- Click "Save"

**Firestore Database:**
- Go to "Firestore Database" → "Create database"
- Start in "test mode" (for development)
- Select your preferred region
- Click "Enable"

**Storage:**
- Go to "Storage" → "Get Started"
- Start in "test mode"
- Click "Done"

### 3. Get Configuration
1. Go to Project Settings (⚙️ icon)
2. Scroll to "Your apps" section
3. Click the web icon (</>) to add a web app
4. Register app with nickname "AUROVA-Web"
5. Copy the `firebaseConfig` object
6. Paste it into `js/firebase-config.js` (replace the placeholder)

### 4. Update Firebase Config
Open `js/firebase-config.js` and replace:
```javascript
const firebaseConfig = {
  apiKey: "YOUR_ACTUAL_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "1234567890",
  appId: "your-app-id"
};
```

## 📊 Firestore Data Models

### Collection: `users`
```json
{
  "userId": "auto-generated",
  "email": "user@example.com",
  "name": "John Doe",
  "role": "customer",
  "cart": [],
  "createdAt": "timestamp"
}
```

### Collection: `products`
```json
{
  "productId": "auto-generated",
  "name": "Classic White Shirt",
  "category": "Men",
  "type": "SHIRTS",
  "price": 29.99,
  "description": "Premium cotton shirt",
  "imageUrl": "https://...",
  "stock": 50,
  "sizes": ["S", "M", "L", "XL"],
  "createdAt": "timestamp"
}
```

### Collection: `orders`
```json
{
  "orderId": "auto-generated",
  "userId": "user-id",
  "customerEmail": "user@example.com",
  "items": [
    {
      "productId": "product-id",
      "name": "Classic White Shirt",
      "price": 29.99,
      "quantity": 2,
      "size": "M"
    }
  ],
  "totalAmount": 59.98,
  "status": "pending",
  "orderDate": "timestamp"
}
```

## 🔑 Key JavaScript Functions

### Authentication (js/auth.js)
```javascript
// Sign up new user
await signupWithEmail(email, password, name);

// Login existing user
await loginWithEmail(email, password);

// Logout current user
await logout();

// Check auth state
onAuthStateChanged(auth, (user) => {
  if (user) {
    // User is signed in
  } else {
    // User is signed out
  }
});
```

### Products (js/products.js)
```javascript
// Fetch all products
const products = await fetchProducts();

// Fetch with limit
const featured = await fetchProducts(3);

// Fetch with filters
const menShirts = await fetchProducts(null, { 
  category: 'Men', 
  type: 'SHIRTS' 
});

// Add product (admin only)
await addProduct({
  name: "Blue Denim Jeans",
  category: "Men",
  type: "PANTS",
  price: 49.99,
  stock: 30,
  description: "Classic denim jeans",
  imageUrl: "https://...",
  sizes: ["S", "M", "L", "XL"]
});

// Update product
await updateProduct(productId, { price: 39.99 });

// Delete product
await deleteProduct(productId);
```

### Cart (js/cart.js)
```javascript
// Add to cart
await addToCart(product, quantity, size);

// Get cart items
const cartItems = await getCart();

// Update item quantity
await updateCartItemQuantity(productId, newQuantity);

// Remove from cart
await removeFromCart(productId);

// Clear entire cart
await clearCart();

// Get cart count
const count = await getCartItemCount();

// Calculate totals
const totals = await calculateCartTotal();
// Returns: { subtotal, shipping, tax, total }
```

## 👤 Creating an Admin User

1. Sign up normally through the website
2. Go to Firebase Console → Firestore Database
3. Find the `users` collection
4. Locate your user document
5. Edit the document
6. Change   `role` from `"customer"` to `"admin"`
7. Save the changes
8. Go to `admin/dashboard.html` to access admin panel

## 🎨 Design Features

- **Monochrome Theme**: Pure black and white design
- **Bootstrap 5**: Fully responsive grid system
- **Custom CSS**: Borders, hover effects, and transitions
- **Clean Cards**: Product cards with hover animations
- **Professional Tables**: Striped tables with clear data display
- **Form Validation**: Client-side validation with error messages

## 📱 Pages Overview

### User Pages
- **index.html**: Homepage with category navigation
- **products.html**: Product listing with filters and sorting
- **cart.html**: Shopping cart with quantity management
- **account.html**: User profile and order history
- **login.html**: User authentication
- **signup.html**: New user registration

### Admin Pages
- **admin/dashboard.html**: Overview statistics and recent orders
- **admin/products.html**: Add, edit, delete products
- **admin/inventory.html**: Stock management and monitoring
- **admin/orders.html**: Order processing and status updates

## 🚀 Running the Project

1. Complete Firebase setup (see above)
2. Update `js/firebase-config.js` with your config
3. Open `index.html` in a web browser
4. For local development, use a local server:
   ```bash
   # Python
   python -m http.server 8000
   
   # Node.js (http-server)
   npx http-server
   
   # VS Code Live Server extension
   Right-click index.html → "Open with Live Server"
   ```

## 🔒 Security Notes

**For Production:**
1. Update Firestore Security Rules (see README.md)
2. Update Storage Security Rules
3. Enable proper authentication methods
4. Add rate limiting
5. Validate all inputs server-side
6. Use HTTPS only

## 📝 Categories & Types

**Categories:** Men, Women, Kids
**Types:** SHIRTS, PANTS

All products must have both a category and a type.

## ✨ New Features

### Bootstrap Modal Notifications
All JavaScript `alert()` calls have been replaced with professional Bootstrap modals:
- **Success notifications** - Green themed
- **Error notifications** - Red themed
- **Warning notifications** - Yellow themed
- **Info notifications** - Dark themed
- **Confirmation dialogs** - Interactive two-button modals

**See MODAL_SYSTEM.md for complete documentation**

### Stock Management Page
Advanced inventory control with:
- Real-time stock level monitoring
- Low stock alerts (≤10 units)
- Bulk stock updates by category
- Quick +10 and custom update actions
- Color-coded status indicators

### Account Management Page
User administration features:
- View all registered users
- Filter by role (Customer/Admin)
- Search by email
- Change user roles
- Enable/disable accounts
- View user order history

## 💡 Tips

1. Use placeholder images during development
2. Test admin features before going live
3. Add sample products to test the shop
4. Check browser console for Firebase errors
5. Keep Firebase API keys secure (don't commit to public repos)
6. Use environment variables for production
7. ✨ **NEW**: Import `notify` from `./js/notifications.js` to use modal system
8. ✨ **NEW**: Default admin account: `admin@sample.com` / `123456`

## 🐛 Common Issues

**Firebase not initializing:**
- Check if config is correct in `firebase-config.js`
- Verify Firebase services are enabled in console

**Authentication not working:**
- Ensure Email/Password auth is enabled
- Check Firebase console for user creation

**Products not loading:**
- Check Firestore rules allow read access
- Verify collection name is "products"

**Admin access denied:**
- Make sure user role is set to "admin" in Firestore

## 📞 Support

For Firebase issues: https://firebase.google.com/support
For Bootstrap: https://getbootstrap.com/docs/5.3/

---

**Built with ❤️ using HTML, JavaScript, Bootstrap 5, and Firebase**
