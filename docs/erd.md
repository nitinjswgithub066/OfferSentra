# OfferTrust — Entity Relationship Diagram (ERD)

## Database Design Specifications
- **Relational engine**: PostgreSQL via Neon Serverless.
- **ORM**: Prisma.
- **Key security features**:
  - Verification status (`verification_status`) and employment status (`employment_status`) are separated.
  - Refresh tokens have explicit rotation families and revocation flags for reuse detection.
  - Verification events (`VerificationEvent`) are append-only.
  - Document hashes (`SHA-256`) stored separately for duplicate detection.
  - Private storage references (`public_id` / `version`) stored, never permanent public URLs.

## ERD Diagram

```mermaid
erDiagram
    User {
        uuid id PK
        string email UK
        string password_hash
        string name
        enum role "CANDIDATE | HR | ORG_ADMIN | PLATFORM_ADMIN"
        uuid org_id FK "nullable"
        boolean is_active
        datetime created_at
        datetime updated_at
    }

    RefreshToken {
        uuid id PK
        string token_hash UK
        uuid user_id FK
        uuid family_id
        boolean is_revoked
        datetime expires_at
        datetime created_at
    }

    Organization {
        uuid id PK
        string name
        string domain UK
        enum verified_status "PENDING | VERIFIED | REJECTED"
        datetime verified_at
        datetime created_at
        datetime updated_at
    }

    CandidateProfile {
        uuid id PK
        uuid user_id FK,UK
        string institution
        string program
        string contact_number
        datetime created_at
        datetime updated_at
    }

    Offer {
        uuid id PK
        string unique_offer_id UK
        uuid candidate_id FK
        uuid company_id FK
        string role_title
        decimal ctc_fixed
        decimal ctc_variable
        string joining_date
        enum verification_status "PENDING | UNDER_REVIEW | VERIFIED | REJECTED | EXPIRED"
        enum employment_status "OFFERED | ACCEPTED | DECLINED | WITHDRAWN | JOINED"
        boolean duplicate_flag
        string duplicate_reason
        datetime created_at
        datetime updated_at
    }

    OfferDocument {
        uuid id PK
        uuid offer_id FK,UK
        string storage_provider "CLOUDINARY"
        string private_file_id
        string file_name
        string mime_type
        int file_size
        string sha256_hash
        datetime created_at
    }

    Consent {
        uuid id PK
        uuid offer_id FK
        uuid candidate_id FK
        uuid grantee_org_id FK
        enum scope "ALL | ROLE_AND_STATUS_ONLY | FULL_COMPENSATION"
        datetime granted_at
        datetime revoked_at "nullable"
    }

    VerificationEvent {
        uuid id PK
        uuid offer_id FK
        uuid actor_id FK
        enum action "SUBMITTED | UNDER_REVIEW | VERIFIED | REJECTED | STATUS_CHANGED | DUPLICATE_FLAGGED"
        string reason
        string metadata_snapshot "json"
        datetime created_at
    }

    FraudReport {
        uuid id PK
        enum reported_entity_type "CANDIDATE | HR | ORGANIZATION"
        uuid reported_entity_id
        uuid reporter_id FK
        string reason
        string description
        string evidence_url
        enum status "PENDING_REVIEW | INVESTIGATING | DISMISSED | UPHELD"
        datetime created_at
        datetime updated_at
    }

    BlacklistEntry {
        uuid id PK
        enum entity_type "CANDIDATE | HR | ORGANIZATION"
        uuid entity_id UK
        string reason
        uuid decided_by FK
        datetime decided_at
        enum appeal_status "NONE | SUBMITTED | REJECTED | UPHELD"
    }

    Appeal {
        uuid id PK
        uuid blacklist_entry_id FK
        uuid submitted_by FK
        string statement
        enum status "PENDING | APPROVED | REJECTED"
        datetime submitted_at
        datetime reviewed_at
    }

    User ||--o{ RefreshToken : "owns"
    User ||--o| CandidateProfile : "has"
    User }o--o| Organization : "belongs to"
    User ||--o{ Offer : "candidate has"
    Organization ||--o{ Offer : "issues / verifies"
    Offer ||--|| OfferDocument : "has attached"
    Offer ||--o{ Consent : "has access rules"
    Offer ||--o{ VerificationEvent : "immutable log"
    User ||--o{ VerificationEvent : "actor in"
    User ||--o{ FraudReport : "files"
    BlacklistEntry ||--o{ Appeal : "can have"
    User ||--o{ BlacklistEntry : "decided by"
```
