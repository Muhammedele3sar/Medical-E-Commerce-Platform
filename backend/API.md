# IQRAA API Reference Manual (v1)

Base URL: `http://localhost:8000/api/v1`

All responses follow the standard JSON envelope:
```json
{
  "success": true,
  "message": "تمت العملية بنجاح",
  "data": {},
  "errors": null
}
```

---

## 1. Authentication

### `POST /auth/register`
- **Auth**: None
- **Body**:
  ```json
  {
    "name": "د. أحمد",
    "email": "doctor@example.com",
    "password": "Password123!",
    "phone": "+966501234567"
  }
  ```
- **Response 201**: Returns `{ token, refresh_token, expires_in, user }`

### `POST /auth/login`
- **Auth**: None
- **Body**: `{ "email": "admin@iqraa-med.com", "password": "Password123!" }`
- **Response 200**: Returns `{ token, refresh_token, expires_in, user }`

### `POST /auth/refresh`
- **Auth**: None
- **Body**: `{ "refresh_token": "..." }`

### `GET /auth/me`
- **Auth**: Bearer Token
- **Response 200**: User profile with organization and permissions array

---

## 2. Products & Categories

### `GET /products`
- **Auth**: Optional
- **Query Params**: `page`, `per_page`, `search`, `category_id`, `min_price`, `max_price`, `in_stock`, `sort`, `order`
- **Response 200**: Paginated list of products matching `PaginatedData<Product>`

### `GET /products/{id}`
- **Auth**: Optional
- **Path**: Product ID or Slug
- **Response 200**: Full product details including images and variants

### `POST /admin/products`
- **Auth**: Required (`products.create` permission)
- **Body**: Product object with SKU, price, stock, specs, etc.

### `GET /categories`
- **Auth**: Optional
- **Response 200**: Hierarchical category tree with product count

---

## 3. Cart & Checkout

### `GET /cart`
- **Auth**: Optional (Supports Session Cookie or User Token)
- **Response 200**: Cart items with stock availability

### `POST /cart/items`
- **Body**: `{ "productId": "1", "variantId": null, "quantity": 2 }`

### `PUT /cart/items/{id}`
- **Body**: `{ "quantity": 5 }`

### `DELETE /cart/items/{id}`
- Removes an item from cart.

---

## 4. Orders & Invoices

### `POST /orders`
- **Auth**: Optional (Supports Guest & Registered)
- **Headers**: `X-Idempotency-Key` (Optional, protects against double submission)
- **Body**:
  ```json
  {
    "items": [{ "productId": "1", "quantity": 2 }],
    "address": {
      "recipientName": "د. أحمد",
      "phone": "+966501234567",
      "city": "الرياض",
      "street": "شارع التخصصي"
    },
    "paymentMethod": "cod",
    "coupon_code": "IQRAA10"
  }
  ```
- **Response 201**: Complete order object with tracking number and invoice URL.

### `GET /orders`
- **Auth**: Required (Returns user's orders, or organization orders for B2B)

### `GET /orders/{id}`
- **Auth**: Required (Guarded against IDOR)

### `GET /invoices/{id}`
- **Auth**: Required

---

## 5. B2B Organizations

### `GET /organizations`
- Returns user's organization profile or all orgs for Super Admin.

### `GET /organizations/{id}/members`
- Lists authorized members and their roles.

### `POST /organizations/{id}/members`
- Invites/adds a member to the medical organization.

---

## 6. Loyalty & Coupons

### `POST /coupons/validate`
- **Body**: `{ "code": "IQRAA10", "amount": 1000 }`
- **Response 200**: Discount breakdown and validity status.

### `GET /loyalty`
- **Response 200**: Current point balance and redeemable rewards.
