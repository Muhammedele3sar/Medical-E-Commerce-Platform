# IQRAA Backend — Security & Hardening Guide

## Threat Model & Implemented Mitigations

| Threat | Implementation in Backend |
|---|---|
| **SQL Injection** | Exclusively PDO Prepared Statements (`?` or named placeholders). Zero string interpolation in SQL queries. |
| **Cross-Site Scripting (XSS)** | Input sanitization helpers (`sanitizeString`, `strip_tags`, `htmlspecialchars`) and JSON response rendering. |
| **Insecure Direct Object References (IDOR)** | Ownership validation in all controllers (`OrderController`, `AddressController`, `OrganizationController`, `InvoiceController`). |
| **Brute Force & DoS** | `RateLimitMiddleware` with configurable time windows on `/auth/login`, `/auth/register`, `/coupons/validate`, and `/orders`. |
| **Price & Coupon Tampering** | Complete recalculation of items, subtotals, coupons, taxes, and shipping on the backend inside database transactions. |
| **Inventory Overselling** | `SELECT ... FOR UPDATE` row locks inside order transaction. |
| **File Upload Exploits** | Strict MIME inspection via `finfo`, extension whitelisting, file size limits, and randomized UUID filenames stored outside the web root. |
| **Sensitive Data Exposure** | Centralized `Handler` catches all unhandled exceptions, logs full stack traces to private logs, and sends sanitized friendly JSON messages to users. |
