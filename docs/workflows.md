# OfferTrust — Core Workflows & Security Sequences

## 1. Candidate Offer Verification Activity Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Candidate
    participant Web as Next.js Frontend
    participant API as Express API
    participant DupEngine as Duplicate Detection Engine
    participant DB as Neon PostgreSQL
    participant Storage as Cloudinary Vault
    actor HR as Company HR

    Candidate->>Web: Uploads offer letter (PDF/PNG) + inputs metadata
    Web->>API: POST /api/offers (Multipart, CSRF Token in Header)
    API->>API: Validate file MIME (PDF/PNG/JPEG), size (<5MB), metadata (Zod)
    API->>Storage: Upload file as Private/Authenticated Asset
    Storage-->>API: Returns asset public_id
    API->>API: Compute SHA-256 hash of file buffer
    API->>DupEngine: Check duplicate (Exact SHA-256 OR Fuzzy candidate+company+role+CTC+date)
    DupEngine-->>API: Match status (Flagged if found, else Clean)
    API->>DB: INSERT Offer (status: PENDING, duplicate_flag)
    API->>DB: INSERT OfferDocument (private_file_id, sha256_hash)
    API->>DB: INSERT VerificationEvent (action: SUBMITTED)
    API-->>Web: 201 Created (Offer unique_id)

    Note over HR,API: Company HR reviews queue
    HR->>Web: Opens Verification Queue
    Web->>API: GET /api/hr/queue
    API->>API: Centralized RBAC: verify HR belongs to target company
    API->>DB: Query pending offers for HR org_id
    DB-->>API: Offers list
    API-->>Web: Queue data

    HR->>Web: Inspects offer & requests document preview
    Web->>API: GET /api/offers/:id/document-url
    API->>API: Ownership & Permission Check (HR company === offer company_id)
    API->>Storage: Generate 1-hour signed private access URL
    Storage-->>API: Signed URL
    API-->>Web: Signed URL

    HR->>Web: Approves offer with optional note
    Web->>API: POST /api/offers/:id/verify (CSRF Header)
    API->>API: Verify HR company === offer company_id
    API->>DB: UPDATE Offer SET verification_status = 'VERIFIED'
    API->>DB: INSERT VerificationEvent (action: VERIFIED, actor: HR)
    API-->>Web: 200 OK
    Web-->>Candidate: In-app status notification: "Verified"
```

---

## 2. Security & Consent-Gated HR Candidate Lookup Workflow

```mermaid
sequenceDiagram
    autonumber
    actor ProspectiveHR as Prospective Employer HR
    participant API as Express API
    participant DB as Neon PostgreSQL

    ProspectiveHR->>API: GET /api/candidates/:candidateId/offers (Cookie JWT + CSRF)
    API->>API: Centralized RBAC: Authenticate HR & check verified company status
    API->>DB: Query consents where candidate_id = :candidateId AND grantee_org_id = :hrOrgId AND revoked_at IS NULL
    
    alt No active consent found
        DB-->>API: Empty result
        API-->>ProspectiveHR: 403 Forbidden: "Candidate has not consented to share offers with your organization."
    else Active consent found
        DB-->>API: Consent records (scope: ROLE_AND_STATUS_ONLY or FULL_COMPENSATION)
        API->>DB: Fetch candidate verified offers
        DB-->>API: Offer records
        API->>API: Filter fields strictly according to granted scope (strip salary if not in scope)
        API-->>ProspectiveHR: 200 OK (Consented verified fields only)
    end
```

---

## 3. Refresh Token Rotation & Reuse Detection Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Client as Browser
    participant API as Express API
    participant DB as Neon PostgreSQL

    Client->>API: POST /api/auth/refresh (RefreshToken cookie)
    API->>DB: SELECT * FROM RefreshToken WHERE token_hash = HASH(token)

    alt Token not found or already revoked (REUSE ATTACK DETECTED)
        API->>DB: UPDATE RefreshToken SET is_revoked = true WHERE family_id = token.family_id
        API->>API: Clear auth cookies
        API-->>Client: 401 Unauthorized: "Security Alert: Token reuse detected. All sessions revoked."
    else Token valid and not expired
        API->>DB: UPDATE RefreshToken SET is_revoked = true WHERE id = token.id
        API->>API: Generate new Access Token (15m) & new Refresh Token (7d) in same family_id
        API->>DB: INSERT RefreshToken (new token_hash, same family_id)
        API->>API: Set-Cookie HttpOnly (Access & Refresh tokens) + CSRF token
        API-->>Client: 200 OK
    end
```

---

## 4. Fraud Reporting & Admin Blacklist Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Reporter as User (Candidate / HR)
    participant API as Express API
    participant DB as Neon PostgreSQL
    actor Admin as Platform Admin

    Reporter->>API: POST /api/fraud-reports (entity_type, entity_id, reason, evidence)
    API->>DB: INSERT FraudReport (status: PENDING_REVIEW)
    API-->>Reporter: 201 Created

    Admin->>API: GET /api/fraud-reports
    API->>API: RBAC: role === 'PLATFORM_ADMIN'
    API->>DB: Query reports
    DB-->>API: Return reports

    Admin->>API: POST /api/fraud-reports/:id/decision (action: BLACKLIST, reason: "Forged Stamp")
    API->>API: RBAC: role === 'PLATFORM_ADMIN'
    API->>DB: INSERT BlacklistEntry (entity_type, entity_id, reason, decided_by)
    API->>DB: UPDATE FraudReport SET status = 'UPHELD'
    API-->>Admin: 200 OK (Entity now flagged platform-wide)
```
