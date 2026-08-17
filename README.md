# MERN ECOM 🛍️

A full-stack e-commerce application built with the **MERN stack (MongoDB, Express.js, React.js, Node.js)**. The project implements authentication, email OTP verification, product management, shopping cart, checkout, Cash on Delivery, Razorpay payments, stock management, PDF invoices, email notifications, product reviews, order history, user profiles, and admin analytics.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Backend Functions](#backend-functions)
- [Middleware](#middleware)
- [Database Models](#database-models)
- [API Reference](#api-reference)
- [Frontend](#frontend)
- [Application Workflows](#application-workflows)
- [Email and Invoice System](#email-and-invoice-system)
- [Security](#security)
- [Environment Variables](#environment-variables)
- [Installation](#installation)
- [Running Locally](#running-locally)
- [Deployment](#deployment)
- [Testing Checklist](#testing-checklist)
- [Future Improvements](#future-improvements)
- [Author](#author)

---

## Overview

MERN ECOM follows a client-server REST API architecture:

```text
React Frontend
      │
      │ Axios / REST API
      ▼
Express + Node.js Backend
      │
      ├── MongoDB Atlas
      ├── Razorpay
      ├── Cloudinary
      ├── Gmail SMTP
      └── PDFKit
```

Typical request flow:

```text
React Component
      ↓
Express Route
      ↓
Authentication / Authorization Middleware
      ↓
Controller
      ↓
Mongoose Model
      ↓
MongoDB
      ↓
JSON Response
      ↓
React UI
```

---

## Features

### User
- Registration with email OTP verification
- Secure password hashing with bcrypt
- JWT authentication
- Protected user APIs
- User profile and address management
- Login/logout
- My Orders

### Products
- Product listing and details
- Product search
- Category filtering
- Price filtering
- Rating filtering
- Stock filtering
- Sorting
- Cloudinary product images
- Admin CRUD operations

### Cart
- Add products
- Increase/decrease quantity
- Remove products
- Clear cart
- Stock validation
- Persistent database cart
- Cart clearing after successful checkout

### Checkout and Payments
- Shipping address
- Order summary
- Cash on Delivery
- Razorpay
- Server-side payment/order validation
- Razorpay signature verification
- Payment status
- Automatic stock reduction

### Orders
- Create orders
- User order history
- Admin order management
- Order status updates
- Payment status tracking

### Reviews
- Add review
- 1–5 star rating
- View product reviews
- View individual review
- Edit own review
- Delete own review
- Duplicate-review prevention
- Automatic product rating/count recalculation

### Invoice and Email
- PDF invoice generation with PDFKit
- HTML order-confirmation email
- Plain-text email fallback
- Invoice attached to email
- Order, product, payment, total, and delivery information

### Analytics
- Total users
- Total products
- Total orders
- Total revenue
- Average order value
- Total items sold
- Out-of-stock products
- Low-stock products
- New users
- Order status statistics
- Top-selling products
- Product revenue

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, React Router, Axios, Bootstrap, CSS, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose, MongoDB Atlas |
| Authentication | JWT, bcrypt |
| Payments | Razorpay |
| Images | Cloudinary |
| Email | Nodemailer, Gmail SMTP |
| PDF | PDFKit |
| Development | Nodemon, Concurrently |

---

## Architecture

```text
                       ┌─────────────────┐
                       │  React Frontend │
                       └────────┬────────┘
                                │
                         Axios / REST API
                                │
                                ▼
                       ┌─────────────────┐
                       │ Express Routes  │
                       └────────┬────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │   Middleware    │
                       │ JWT / Admin     │
                       └────────┬────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │   Controllers   │
                       └────────┬────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │ Mongoose Models │
                       └────────┬────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │    MongoDB      │
                       └─────────────────┘

        ┌──────────────┬──────────────┬──────────────┐
        ▼              ▼              ▼              ▼
    Razorpay       Cloudinary     Gmail SMTP      PDFKit
```

---

## Project Structure

```text
MERN_ECOM/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── productController.js
│   │   ├── cartController.js
│   │   ├── orderController.js
│   │   ├── paymentController.js
│   │   ├── reviewController.js
│   │   └── analyticsController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── adminMiddleware.js
│   │
│   ├── model/
│   │   ├── User.js
│   │   ├── products.js
│   │   ├── Cart.js
│   │   ├── Orders.js
│   │   └── Reviews.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── cartRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── paymentRoutes.js
│   │   ├── reviewRoutes.js
│   │   └── analyticsRoutes.js
│   │
│   ├── utils/
│   │   ├── generateInvoice.js
│   │   ├── sendInvoiceEmail.js
│   │   └── sendmail.js
│   │
│   ├── index.js
│   ├── package.json
│   └── .env
│
├── frontend/
│   └── MERN_ECOM/
│       ├── src/
│       │   ├── components/
│       │   ├── pages/
│       │   ├── styles/
│       │   ├── App.jsx
│       │   └── main.jsx
│       ├── public/
│       ├── package.json
│       └── vite.config.js
│
├── package.json
└── README.md
```

---

# Backend Functions

## 1. Authentication

### `token(id)`

Generates a JWT containing the user's MongoDB ID.

```text
Input: User ID
Output: JWT
```

The token is used by the authentication middleware to identify authenticated users.

### `registerUser(req, res)`

Creates a user account and starts email verification.

```text
Name + Email + Password
        ↓
Check existing user
        ↓
Hash password with bcrypt
        ↓
Generate 6-digit OTP
        ↓
Set OTP expiry
        ↓
Create user
        ↓
Send OTP email
```

### `OTPVerification(req, res)`

Verifies the registration OTP.

```text
Email + OTP
    ↓
Find user
    ↓
Validate OTP and expiry
    ↓
Mark account verified
    ↓
Remove OTP data
    ↓
Generate JWT
```

### `loginUser(req, res)`

Authenticates a verified user.

```text
Email + Password
       ↓
Find user
       ↓
Compare bcrypt hash
       ↓
Check verification
       ↓
Generate JWT
```

### `getUsers(req, res)`

Returns users for administrative use while excluding sensitive authentication information.

### `getProfile(req, res)`

Returns the authenticated user's profile using `req.user._id`.

### `updateProfile(req, res)`

Updates the authenticated user's profile and address information.

---

## 2. Product Management

### `getProducts()`

Returns products for the product listing.

### `createProduct(req, res)`

Creates a product and uploads its image to Cloudinary.

```text
Product Data
    ↓
Validate
    ↓
Upload Image → Cloudinary
    ↓
Save Product → MongoDB
```

### `getProductById(req, res)`

Returns a single product using its MongoDB ID.

### `updateProduct(req, res)`

Updates product information. A replacement image can also be uploaded to Cloudinary.

### `deleteProduct(req, res)`

Deletes a product by ID.

---

## 3. Cart Management

### `getCart()`

Gets the authenticated user's cart and populates product information.

### `addToCart()`

Adds a product or increases its quantity.

```text
Product + Quantity
       ↓
Validate product
       ↓
Check stock
       ↓
Find user's cart
       ↓
Update existing item / add new item
       ↓
Save cart
```

### `updateCartItem()`

Changes a cart item's quantity and validates available stock. A quantity of zero removes the item.

### `removeFromCart()`

Removes one product:

```http
DELETE /api/cart/:productId
```

### `clearCart()`

Deletes the authenticated user's cart. It is used after successful checkout.

---

## 4. Order Management

### `createOrder()`

Creates an order containing:

- User
- Products
- Total amount
- Payment method
- Shipping address
- Order status

### `getOrders()`

Returns all orders for administrators and populates basic user information.

### `getMyOrders()`

Returns only the authenticated user's orders.

### `updateOrderStatus()`

Allows administrators to update an order's status, such as:

```text
Pending
Processing
Shipped
Delivered
Cancelled
```

---

## 5. Payment System

The application supports:

```text
Cash on Delivery
Razorpay
```

### `createOrder()` in payment controller

The payment controller validates the products, retrieves current database prices, checks stock, calculates the total, and then creates the appropriate payment/order flow.

### COD Flow

```text
Checkout
   ↓
Validate products and stock
   ↓
Calculate server-side total
   ↓
Create order
   ↓
Set payment status
   ↓
Reduce stock
   ↓
Clear cart
   ↓
Generate invoice
   ↓
Send email
```

### Razorpay Flow

```text
Checkout
   ↓
Create backend order
   ↓
Create Razorpay order
   ↓
Open Razorpay Checkout
   ↓
Customer pays
   ↓
Receive Razorpay payment details
   ↓
Verify signature on backend
   ↓
Mark order Paid
   ↓
Reduce stock
   ↓
Clear cart
   ↓
Generate invoice
   ↓
Send email
```

### `verifyPayment()`

Receives:

```text
razorpay_order_id
razorpay_payment_id
razorpay_signature
```

The backend verifies the Razorpay signature before marking the order as paid.

---

## 6. Review System

### `createReview()`

Creates a review after validating:

- Product ID
- Rating from 1–5
- Comment
- Product existence
- Duplicate-review prevention

The product's average rating and review count are recalculated.

### `getProductReviews()`

Returns reviews for a product, including reviewer information, newest first.

### `getReviewById()`

Returns a single review with user and product information.

### `updateReview()`

Allows only the owner of a review to update it. Product rating statistics are recalculated.

### `deleteReview()`

Allows only the review owner to delete it. Remaining reviews are used to recalculate the product rating.

---

## 7. Analytics

The analytics controller provides administrative business statistics including:

```text
totalUsers
totalProducts
totalOrders
totalRevenue
averageOrderValue
totalItemsSold
outOfStockProducts
lowStockProducts
newUsers
orderStatusStatistics
topSellingProducts
productRevenue
```

MongoDB aggregation is used for sales and product analysis.

---

# Middleware

## `protect`

Authenticates requests using:

```http
Authorization: Bearer <JWT>
```

Flow:

```text
Authorization Header
       ↓
Extract Token
       ↓
Verify JWT
       ↓
Find User
       ↓
req.user
       ↓
next()
```

## `admin`

Checks that the authenticated user has administrative privileges before allowing administrative operations.

---

# Database Models

## User

Stores:

```text
name
email
password
role
isVerified
OTP information
phone
address
```

## Product

Stores:

```text
name
price
description
category
stock
image
rating
numReviews
```

## Cart

```text
user
items[]
 ├── product
 └── quantity
```

## Order

```text
user
orderItems
totalPrice
status
paymentMethod
paymentStatus
shippingAddress
payment information
createdAt
```

## Review

```text
product
user
rating
comment
createdAt
updatedAt
```

---

# API Reference

## Authentication

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register user |
| POST | `/api/auth/verify-otp` | No | Verify email |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/auth/users` | Admin | Get users |
| GET | `/api/auth/profile` | User | Get profile |
| PUT | `/api/auth/profile` | User | Update profile |

## Products

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| GET | `/api/products` | No | Get products |
| GET | `/api/products/:id` | No | Get product |
| POST | `/api/products` | Admin | Create product |
| PUT | `/api/products/:id` | Admin | Update product |
| DELETE | `/api/products/:id` | Admin | Delete product |

## Cart

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| GET | `/api/cart` | User | Get cart |
| POST | `/api/cart` | User | Add product |
| PUT | `/api/cart` | User | Update quantity |
| DELETE | `/api/cart/:productId` | User | Remove product |
| DELETE | `/api/cart` | User | Clear cart |

## Orders

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/api/orders` | User | Create order |
| GET | `/api/orders` | Admin | Get all orders |
| GET | `/api/orders/myorders` | User | Get own orders |
| PUT | `/api/orders/:id/status` | Admin | Update status |

## Payments

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/api/payments/create` | User | Create payment/order |
| POST | `/api/payments/verify` | User | Verify Razorpay payment |

> Keep these endpoint names synchronized with the actual payment route configuration in the deployed version.

## Reviews

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/api/reviews` | User | Create review |
| GET | `/api/reviews/product/:productId` | No | Product reviews |
| GET | `/api/reviews/:id` | No | Single review |
| PUT | `/api/reviews/:id` | User | Update own review |
| DELETE | `/api/reviews/:id` | User | Delete own review |

---

# Frontend

The React/Vite frontend provides the customer and administrative interfaces.

Important areas include:

```text
Header
Products
ProductDetails
Cart
Checkout
Login
Register
OTP Verification
Profile
My Orders
Order Success
Admin Dashboard
```

### Header

Provides:

- Navigation
- Global product search
- Cart
- Login/Signup
- Profile dropdown
- My Profile
- My Orders
- My Cart
- Logout

### Products

Provides:

- Search
- Category filter
- Price range
- Rating filter
- Stock filter
- Sorting
- Product navigation

### Product Details

Provides:

- Product image
- Product information
- Stock status
- Quantity selection
- Add to Cart
- Buy Now
- Rating
- Review submission
- Review listing

### Cart

Provides:

- Product quantities
- Remove item
- Clear cart
- Subtotal
- Total items
- Checkout

### Checkout

Provides:

- Shipping address
- Order summary
- COD
- Razorpay
- Payment processing
- Order completion

### My Orders

Retrieves and displays orders belonging to the logged-in user.

---

# Application Workflows

## Registration

```text
Register
  ↓
Hash Password
  ↓
Generate OTP
  ↓
Send Email
  ↓
Verify OTP
  ↓
Generate JWT
```

## Add to Cart

```text
Product Details
  ↓
Select Quantity
  ↓
POST /api/cart
  ↓
Authenticate User
  ↓
Validate Stock
  ↓
Save Cart
```

## COD Checkout

```text
Cart
 ↓
Checkout
 ↓
Shipping Address
 ↓
COD
 ↓
Validate Products
 ↓
Create Order
 ↓
Reduce Stock
 ↓
Clear Cart
 ↓
Generate Invoice
 ↓
Email Invoice
 ↓
Order Success
```

## Razorpay Checkout

```text
Cart
 ↓
Checkout
 ↓
Razorpay
 ↓
Create Razorpay Order
 ↓
Customer Payment
 ↓
Verify Signature
 ↓
Mark Paid
 ↓
Reduce Stock
 ↓
Clear Cart
 ↓
Generate Invoice
 ↓
Email Invoice
 ↓
Order Success
```

## Review

```text
Product
 ↓
Login
 ↓
Write Review
 ↓
Select Rating
 ↓
Submit
 ↓
Validate
 ↓
Prevent Duplicate
 ↓
Save Review
 ↓
Recalculate Rating
```

---

# Email and Invoice System

## Email

Nodemailer with Gmail SMTP is used for:

- Registration OTP
- Order confirmation
- Invoice delivery

The order email contains:

- MERN ECOM branding
- Customer name
- Order ID
- Order date
- Payment method
- Payment status
- Products
- Total
- Delivery address

## PDF Invoice

PDFKit generates the invoice in memory as a `Buffer`.

The invoice contains:

```text
MERN E-Commerce
ORDER INVOICE

Order ID
Date
Payment Status
Payment Method

Shipping Address

Order Items
Product | Quantity | Price

Total
```

The PDF is attached directly to the confirmation email.

---

# Security

The project uses several security measures:

- bcrypt password hashing
- JWT authentication
- Protected API routes
- Role-based admin authorization
- Review ownership validation
- User-specific order queries
- Server-side product/price validation during payment
- Razorpay signature verification
- Environment variables for secrets
- Sensitive user fields excluded from responses

### Important

Never commit secrets to GitHub.

Add the following to `.gitignore`:

```gitignore
.env
.env.local
node_modules/
dist/
```

If credentials have ever been exposed publicly, rotate them before deployment.

---

# Environment Variables

Create `backend/.env`:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
JWT_SECRET=your_jwt_secret

SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_gmail_app_password
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

Do not place real credentials in this README.

---

# Installation

## 1. Clone

```bash
git clone https://github.com/rizaul0/MERN_ECOM.git
cd MERN_ECOM
```

## 2. Root dependencies

```bash
npm install
```

## 3. Backend

```bash
cd backend
npm install
```

## 4. Frontend

```bash
cd ../frontend/MERN_ECOM
npm install
```

## 5. Configure environment variables

Create:

```text
backend/.env
```

and provide MongoDB, JWT, SMTP, Cloudinary, and Razorpay credentials.

---

# Running Locally

From the project root:

```bash
npm run dev
```

The root script runs frontend and backend concurrently.

Typical local addresses:

```text
Frontend:
http://localhost:5173

Backend:
http://localhost:5000
```

You can also run them separately:

### Backend

```bash
cd backend
npm run dev
```

### Frontend

```bash
cd frontend/MERN_ECOM
npm run dev
```

---

# Deployment

Recommended production architecture:

```text
                 Internet
                    │
                    ▼
          ┌──────────────────┐
          │ React Frontend   │
          │ Vercel / Render  │
          └────────┬─────────┘
                   │ HTTPS
                   ▼
          ┌──────────────────┐
          │ Node + Express   │
          │ Render           │
          └────────┬─────────┘
                   │
        ┌──────────┼──────────┐
        ▼          ▼          ▼
   MongoDB      Razorpay   Cloudinary
    Atlas
```

For production:

1. Deploy the backend.
2. Add production environment variables to the backend host.
3. Deploy the React frontend.
4. Replace local API URLs with the deployed backend URL.
5. Configure CORS for the frontend domain.
6. Configure Razorpay production/test credentials as appropriate.
7. Configure SMTP credentials.
8. Verify Cloudinary configuration.
9. Test authentication, cart, checkout, payments, invoices, and reviews.

---

# Testing Checklist

## Authentication

- [ ] Registration works
- [ ] OTP arrives
- [ ] OTP expiration works
- [ ] Login works
- [ ] Invalid password is rejected
- [ ] Protected APIs reject missing/invalid tokens

## Products

- [ ] Products load
- [ ] Search works
- [ ] Filters work
- [ ] Sorting works
- [ ] Product details work
- [ ] Images load

## Cart

- [ ] Add to cart
- [ ] Increase quantity
- [ ] Decrease quantity
- [ ] Stock limit works
- [ ] Remove item
- [ ] Clear cart

## Checkout

- [ ] COD order
- [ ] Razorpay order
- [ ] Payment verification
- [ ] Stock reduction
- [ ] Cart clearing
- [ ] Order creation

## Invoice

- [ ] PDF generated
- [ ] Correct order data
- [ ] Email received
- [ ] PDF attached
- [ ] HTML email renders correctly

## Reviews

- [ ] Create review
- [ ] Duplicate review blocked
- [ ] Reviews displayed
- [ ] Own review updated
- [ ] Own review deleted
- [ ] Product rating recalculated

## Orders

- [ ] My Orders works
- [ ] Only user's orders appear
- [ ] Admin sees all orders
- [ ] Admin can update status

---

# Future Improvements

Possible improvements include:

- Wishlist
- Coupons
- Product pagination
- Multiple product images
- Product variants
- Password reset
- Refresh tokens
- Razorpay webhooks
- Refund management
- Review moderation
- API rate limiting
- Input sanitization
- Swagger/OpenAPI documentation
- Automated tests
- CI/CD
- Production logging
- Error monitoring
- Redis caching
- Advanced order tracking

---

# Author

**Shekh Rijaul**

B.Tech Computer Science & Engineering

GitHub: https://github.com/rizaul0

---

## Project Highlights

This project demonstrates practical full-stack development using:

- MERN stack
- REST API development
- JWT authentication
- Role-based authorization
- MongoDB/Mongoose
- CRUD operations
- Razorpay payment integration
- Payment signature verification
- Cloudinary
- Nodemailer
- PDF generation
- Shopping cart architecture
- Order processing
- Inventory/stock management
- Product reviews
- MongoDB aggregation
- Admin analytics
- React Router
- Axios
- Responsive e-commerce UI
- Frontend/backend integration

---

## License

This project is intended for educational, portfolio, and demonstration purposes.
