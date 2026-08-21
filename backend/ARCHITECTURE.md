# IQRAA Backend — Architecture & System Design

## Overview
The IQRAA backend is structured following **Clean Architecture** and **Domain-Driven Design (DDD)** principles in PHP 8.2+. It isolates the domain and business logic from transport layers and persistence.

```text
[ React Frontend ] 
       │ (JSON via HTTPS)
       ▼
[ Public Entry (index.php) ]
       │
[ Global Middlewares: CORS, RateLimit, Auth, Error Handler ]
       │
[ Router & Route Matcher ]
       │
[ Controllers (HTTP Request Validation & Response Envelopes) ]
       │
[ Domain Services (Business Logic & Transactions) ]
       │
[ Repositories & Database Adapter (PDO MySQL 8 Prepared Statements) ]
```

---

## Key Design Patterns Applied

1. **Transaction Script / Unit of Work**:
   Order creation orchestrates 21 atomic sub-steps inside a single MySQL InnoDB transaction (`$db->beginTransaction()`). A failure at any point rolls back changes cleanly.

2. **Provider / Adapter Pattern**:
   - `WhatsAppProviderInterface`: Allows swapping between test log driver and Meta WhatsApp Business Cloud API.
   - `PaymentProviderInterface`: Decouples checkout logic from payment gateways (COD, Card, Apple Pay, Bank Transfer).
   - `ShippingProviderInterface`: Extensible for DHL, Aramex, or internal cold-chain medical fleets.

3. **Multi-Tenant / Org Isolation (IDOR Defense)**:
   All queries touching organization-sensitive records enforce `organization_id` verification against the authenticated user's session token.

4. **Stateless JWT Authentication**:
   Dual-token architecture:
   - Access Token (Short-lived: 15 minutes, cryptographically signed HS256).
   - Refresh Token (Stored as SHA-256 hash in MySQL, 30 days expiry, single-use rotation on refresh).
