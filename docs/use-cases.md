# OfferTrust — Use-Case Model

## Roles & Actors

1. **Candidate**
   - Register & authenticate account.
   - Manage candidate profile (academic & contact data).
   - Upload offer letters with metadata (role, fixed CTC, variable CTC, date).
   - Manage consent per offer (granting or revoking access for specific prospective companies).
   - Update employment status (Offered, Accepted, Declined, Withdrawn, Joined).
   - View own verification status & audit history.
   - File fraud report if targeted by scam recruiters.

2. **HR / Company User**
   - Register organization profile & submit verification documents.
   - View organization's verification queue (offers claimed under this company).
   - Verify or reject candidate-submitted offers with explicit reasons.
   - Issue official offers directly (auto-verified).
   - Perform consent-gated candidate lookups (view other active verified offers only if candidate consented).
   - File fraud report against fake offer letters.

3. **Platform / Admin**
   - Review pending organization verification requests.
   - Oversee the platform-wide verification queue.
   - Review fraud reports and associated evidence.
   - Issue blacklist decisions with recorded justification.
   - Review and process blacklist appeals.
   - View transparency & fraud telemetry dashboard.

4. **System (Automated Engine)**
   - Compute SHA-256 hash of uploaded documents.
   - Perform duplicate detection (exact hash match + fuzzy metadata matching).
   - Enforce CSRF, JWT expiration, and refresh-token family reuse detection.
   - Maintain immutable append-only verification events.
   - Enforce consent scopes and block unauthorized data leakage.

## Use-Case Diagram

```mermaid
flowchart LR
    subgraph Actors
        Candidate["Candidate"]
        HR["HR / Org Representative"]
        Admin["Platform Admin"]
        System["Automated System Engine"]
    end

    subgraph AuthCases["Authentication & Profiles"]
        UC1["Sign Up / Login (argon2id + JWT + CSRF)"]
        UC2["Maintain Candidate Profile"]
        UC3["Verify Organization Domain / Legitimacy"]
    end

    subgraph OfferCases["Offer Management & Verification"]
        UC4["Upload Offer Document & Fill Metadata"]
        UC5["Compute SHA-256 & Run Duplicate Check"]
        UC6["Review Verification Queue & Decide (Approve/Reject)"]
        UC7["Issue Official Direct Offer"]
        UC8["Log Append-Only Verification Event"]
    end

    subgraph ConsentCases["Consent & Privacy"]
        UC9["Grant / Revoke Company Access to Offer"]
        UC10["Query Candidate Active Offers (Consent-Gated)"]
        UC11["Generate Time-Limited Signed Private Document URL"]
    end

    subgraph GovernanceCases["Fraud & Blacklisting"]
        UC12["File Fraud Report with Evidence"]
        UC13["Investigate Fraud Queue"]
        UC14["Execute Blacklist Action"]
        UC15["Submit & Review Blacklist Appeal"]
        UC16["Aggregate Transparency Metrics (Zero PII)"]
    end

    Candidate --> UC1
    Candidate --> UC2
    Candidate --> UC4
    Candidate --> UC9
    Candidate --> UC11
    Candidate --> UC12

    HR --> UC1
    HR --> UC3
    HR --> UC6
    HR --> UC7
    HR --> UC10
    HR --> UC12

    Admin --> UC1
    Admin --> UC3
    Admin --> UC13
    Admin --> UC14
    Admin --> UC15
    Admin --> UC16

    System --> UC5
    System --> UC8
    System --> UC10
    System --> UC11
```
