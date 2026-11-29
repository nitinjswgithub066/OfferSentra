# OfferTrust — System Architecture

## Overview
OfferTrust uses a monorepo architecture with a clean separation of concerns:
- **Frontend**: Next.js App Router with TypeScript, Tailwind CSS, and shadcn/ui.
- **Backend**: Node.js & Express REST API with TypeScript, custom JWT auth (HttpOnly cookies + CSRF protection), centralized RBAC and resource ownership guards.
- **Database**: PostgreSQL (Neon) with Prisma ORM for relational integrity and audit trails.
- **Object Storage**: Cloudinary Private/Authenticated assets with time-limited signed URLs generated strictly post-authorization.

## Architecture Diagram

```mermaid
flowchart TD
    subgraph ClientLayer["Client Layer (Browser)"]
        UI["Next.js App Router (apps/web)"]
        ClientStorage["HttpOnly Cookies\n(Access Token 15m, Refresh Token 7d)\n+ CSRF Token Header"]
    end

    subgraph APILayer["API Gateway & Middleware Layer (apps/api)"]
        Router["Express REST Router (/api)"]
        CSRF["CSRF Protection Middleware\n(Double Submit / Token Check)"]
        AuthMW["Authentication Middleware\n(JWT Verification & User Context)"]
        RBAC["RBAC & IDOR Ownership Guard\n(Centralized Resource Access Checks)"]
        ZodVal["Input Validation Middleware (Zod)"]
    end

    subgraph ServiceLayer["Service & Business Logic"]
        AuthService["Auth & Token Rotation Service\n(argon2id, Reuse Detection)"]
        OfferService["Offer Management Service"]
        DupService["Duplicate Detection Engine\n(SHA-256 + Metadata Fuzzy Match)"]
        ConsentService["Consent Engine\n(Granular Access Rules)"]
        AuditService["Append-Only Audit Logger\n(VerificationEvent)"]
        StorageService["Storage Gate Service\n(Cloudinary Signed Private URLs)"]
        FraudService["Fraud & Blacklist Service\n(Admin-only Decisions)"]
    end

    subgraph DataLayer["Persistence & Cloud Infrastructure"]
        PrismaORM["Prisma Client"]
        NeonDB[("Neon PostgreSQL Serverless")]
        CloudinaryVault[("Cloudinary Private Storage\n(Encrypted / Authenticated Access)")]
    end

    UI -->|"HTTPS Requests + Cookies"| Router
    Router --> CSRF
    CSRF --> AuthMW
    AuthMW --> RBAC
    RBAC --> ZodVal
    ZodVal --> AuthService
    ZodVal --> OfferService
    ZodVal --> ConsentService
    ZodVal --> FraudService

    OfferService --> DupService
    OfferService --> AuditService
    OfferService --> StorageService
    ConsentService --> OfferService

    AuthService --> PrismaORM
    OfferService --> PrismaORM
    ConsentService --> PrismaORM
    FraudService --> PrismaORM
    AuditService --> PrismaORM

    StorageService -->|"Generate Expiring Signed URL"| CloudinaryVault
    PrismaORM -->|"SQL Queries / Connection Pool"| NeonDB
```
