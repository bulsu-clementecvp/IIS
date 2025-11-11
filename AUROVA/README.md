# AUROVA - E-Commerce Website

A modern, monochrome (black & white) e-commerce platform for selling PANTS and SHIRTS across Men, Women, and Kids categories.

## Tech Stack
- HTML5
- Bootstrap 5
- Vanilla JavaScript
- Firebase (Authentication, Firestore, Storage)

## Firebase Setup

### 1. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project" and name it "AUROVA"
3. Follow the setup wizard

### 2. Enable Firebase Services

#### Authentication
- Go to Authentication → Sign-in method
- Enable "Email/Password" authentication

#### Firestore Database
- Go to Firestore Database → Create database
- Start in **test mode** (change rules later for production)
- Choose your server location

#### Storage
- Go to Storage → Get started
- Start in **test mode**
- This will store product images

### 3. Get Firebase Configuration
1. Go to Project Settings (gear icon)
2. Scroll to "Your apps" → Web app
3. Register your app with nickname "AUROVA-Web"
4. Copy the configuration object
5. Paste it into `js/firebase-config.js`

### 4. Firestore Data Structure

#### Collection: `users`
```json
{
  "userId": "auto-generated-id",
  "email": "user@example.com",
  "name": "John Doe",
  "role": "customer",
  "createdAt": "timestamp",
  "cart": []
}
```

#### Collection: `products`
```json
{
  "productId": "auto-generated-id",
  "name": "Classic White Shirt",
  "category": "Men",
  "type": "SHIRTS",
  "price": 29.99,
  "description": "Premium cotton white shirt",
  "imageUrl": "https://storage.googleapis.com/...",
  "stock": 50,
  "sizes": ["S", "M", "L", "XL"],
  "createdAt": "timestamp"
}
```

#### Collection: `orders`
```json
{
  "orderId": "auto-generated-id",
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

### 5. Firestore Security Rules (Update later)
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Anyone can read products
    match /products/{productId} {
      allow read: if true;
      allow write: if request.auth != null && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Users can read their own orders
    match /orders/{orderId} {
      allow read: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null;
      allow update: if request.auth != null && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```

## Running the Project
1. Complete Firebase setup above
2. Open `index.html` in a web browser
3. For admin access, manually set user role to "admin" in Firestore

## Admin Access
To create an admin user:
1. Sign up normally through the website
2. Go to Firebase Console → Firestore
3. Find your user document in the `users` collection
4. Edit the document and change `role` from "customer" to "admin"

## Categories
- Men (Pants, Shirts)
- Women (Pants, Shirts)
- Kids (Pants, Shirts)
