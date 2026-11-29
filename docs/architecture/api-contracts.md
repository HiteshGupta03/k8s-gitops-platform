
# mBeautyCakes API Contracts

## 1. Overview

This document defines the API endpoints, request formats,
response formats and authentication requirements for the
mBeautyCakes microservices platform.

The application consists of three backend services:

1. Auth Service
2. Catalog Service
3. Order Service

The existing React frontend will communicate with these
services through Kubernetes Ingress.

## 2. API Base Path

All public APIs will use the following base path:

```text
/api
```

## 3. Authentication

Authentication is handled by the Auth Service using JWT.

### Authentication Flow

1. Customer registers an account.
2. Customer logs in using their credentials.
3. Auth Service validates the credentials.
4. Auth Service generates a JWT.
5. Frontend sends the JWT with protected API requests.
6. Other services verify the JWT before allowing access.

### Authorization Header

```http
Authorization: Bearer <JWT_TOKEN>
```

JWT tokens currently expire after one hour.

Admin APIs require the authenticated user's role to be `admin`.

---

## 4. Auth Service APIs

Service Responsibility:

- Customer registration
- Customer login
- Password hashing
- JWT generation
- User authentication and roles

Database: `auth_db`

### 4.1 Register User

Endpoint:

```http
POST /api/register
```

Authentication: Not required.

Request Body:

```json
{
  "name": "John Doe",
  "userId": "john123",
  "email": "john@example.com",
  "password": "StrongPassword123"
}
```

Success Response:

HTTP 201 Created

```json
{
  "message": "Account created successfully!",
  "userId": 1
}
```

### 4.2 Login User

Endpoint:

```http
POST /api/login
```

Authentication: Not required.

Request Body:

```json
{
  "userId": "john123",
  "password": "StrongPassword123"
}
```

Success Response:

HTTP 200 OK

```json
{
  "message": "Login successful!",
  "token": "<JWT_TOKEN>",
  "user": {
    "id": 1,
    "name": "John Doe",
    "user_id": "john123",
    "email": "john@example.com",
    "role": "user"
  }
}
```

---

## 5. Catalog Service APIs

Service Responsibility:

- Retrieve cakes
- Retrieve cake information
- Manage product categories
- Manage cake pricing
- Provide product information to the Order Service

Database: `catalog_db`

### 5.1 Get All Cakes

Endpoint:

```http
GET /api/cakes
```

Authentication: Not required.

Success Response:

HTTP 200 OK

```json
[
  {
    "id": 1,
    "name": "Chocolate Truffle Cake",
    "category": "Chocolate",
    "price": 699.00,
    "price_250g": 399.00,
    "price_1kg": 1199.00,
    "description": "Rich and delicious chocolate truffle cake",
    "image": "cake-image-url"
  }
]
```

The price fields represent the available cake weights:

- 250g
- 500g
- 1Kg

### 5.2 Internal Cake Lookup

Proposed internal endpoint:

```http
GET /internal/v1/cakes/{cakeId}
```

Purpose:

The Order Service will use this endpoint to validate
product details and retrieve the current price before
creating an order.

This is an internal service-to-service API and will
not be exposed as a public customer endpoint.

---

## 6. Order Service APIs

Service Responsibility:

- Create customer orders
- Retrieve customer orders
- Retrieve order details
- Manage customer orders
- Admin order management
- Update order status

Database: `orders_db`

### 6.1 Place Order

Endpoint:

```http
POST /api/orders
```

Authentication: JWT required.

Request Body:

```json
{
  "fullName": "John Doe",
  "mobile": "9876543210",
  "deliveryAddress": "Mumbai, Maharashtra",
  "pincode": "400001",
  "items": [
    {
      "name": "Chocolate Truffle Cake",
      "weight": "500g",
      "quantity": 2
    }
  ]
}
```

Success Response:

HTTP 201 Created

```json
{
  "message": "Order placed successfully!",
  "orderId": 101,
  "totalAmount": 1398
}
```

The Order Service will validate products and prices
through the Catalog Service.

### 6.2 Get Customer Orders

Endpoint:

```http
GET /api/orders/my-orders
```

Authentication: JWT required.

Purpose:

Retrieve orders belonging to the authenticated customer.

### 6.3 Get Single Order

Endpoint:

```http
GET /api/orders/{id}
```

Authentication: JWT required.

Purpose:

Retrieve order details and associated order items.

The customer can only access their own orders.

### 6.4 Get All Admin Orders

Endpoint:

```http
GET /api/admin/orders
```

Authentication: JWT required.

Authorization: Admin only.

Purpose:

Retrieve all customer orders for administration.

### 6.5 Get Admin Order Details

Endpoint:

```http
GET /api/admin/orders/{id}
```

Authentication: JWT required.

Authorization: Admin only.

Purpose:

Retrieve a specific order and its associated items.

### 6.6 Update Order Status

Endpoint:

```http
PATCH /api/orders/{id}/status
```

Authentication: JWT required.

Authorization: Admin only.

Request Body:

```json
{
  "status": "Confirmed"
}
```

Supported order statuses:

- Pending
- Confirmed
- Preparing
- Out for Delivery
- Delivered
- Cancelled

Success Response:

HTTP 200 OK

```json
{
  "message": "Order status updated successfully",
  "orderId": "101",
  "status": "Confirmed"
}
```

---

## 7. HTTP Status Codes

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Authentication required |
| 403 | Access forbidden |
| 404 | Resource not found |
| 409 | Duplicate resource |
| 500 | Internal server error |

---

## 8. Security Requirements

- Use JWT authentication.
- Hash passwords using bcrypt.
- Protect admin APIs using role-based access.
- Store credentials in Kubernetes Secrets.
- Never commit passwords or tokens to GitHub.
- Use HTTPS for external traffic.
- Restrict internal service communication.
- Validate request data before processing.

---

## 9. Microservice Communication

The platform will follow this communication model:

```text
React Frontend
      |
      v
Kubernetes Ingress
      |
      +------------------+
      |         |        |
      v         v        v
     Auth    Catalog   Order
      |         ^        |
      v         |        |
   auth_db      +--------+
                |
             Catalog API
                |
             Order Service
                |
             orders_db
```

Each backend service owns its database.

Services must communicate through APIs rather
than directly accessing another service's database.

---

## 10. Future Improvements

- API versioning
- Centralized API gateway policies
- Distributed tracing
- Rate limiting
- OpenAPI / Swagger documentation
- Service-to-service authentication
- Automated API testing
