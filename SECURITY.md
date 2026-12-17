# Security & Compliance Policy

## 1. Zero Paid APIs & Privacy-by-Design
- **No Paid External APIs:** STOCKORA operates 100% self-contained using open-source libraries only. No paid third-party APIs or external SaaS billing dependencies are used.
- **No Tracking or Third-Party Cookies:** STOCKORA does not load third-party analytics, advertising pixels, or tracking cookies.
- **Data Ownership:** All stock records remain solely in your configured database (Cloudflare D1 or local SQLite).

## 2. Implemented Application Security Controls
- **HTTP Security Headers:** Enforces `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security`.
- **SQL Injection Prevention:** All database operations use parameterized prepared statements.
- **Input & UUID Validation:** All API payloads are strictly validated for type, length, positive numeric bounds, and valid ISO dates. Record IDs are validated as UUIDs.
- **CSV Formula Injection Protection:** Exported CSV cells neutralize leading formula characters (`=`, `+`, `-`, `@`, tab, carriage return).
- **No Proxy Caching of API Data:** API responses include `Cache-Control: no-store`.

## 3. Reporting a Vulnerability
Please report security issues privately via the repository's GitHub Security Advisories or by contacting the maintainer directly before public disclosure.
