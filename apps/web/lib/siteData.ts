export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "what-is-offersentra",
    question: "What is OfferSentra?",
    answer:
      "OfferSentra is a consent-driven recruitment offer verification and market transparency platform. It enables candidates to submit and manage offer letters, allows verified organizations' HR teams to review and issue official offers, flags potential duplicate submissions, and tracks verification actions in an append-only audit log.",
  },
  {
    id: "how-verification-works",
    question: "How does offer verification work?",
    answer:
      "When a candidate uploads an offer letter (PDF, JPG, or PNG up to 5MB), OfferSentra calculates its SHA-256 file fingerprint, screens for duplicate submissions, and places it in the relevant organization's verification queue. An authorized HR or organization administrator reviews the claim and marks it as Verified or Rejected with a recorded reason. Organizations can also issue direct offers that are pre-verified upon creation.",
  },
  {
    id: "can-candidates-upload",
    question: "Can candidates upload their own offer letters?",
    answer:
      "Yes. Authenticated accounts with the Candidate role can upload offer documents along with organization, role title, compensation (fixed and variable), and joining date details through the Candidate Offer Portal.",
  },
  {
    id: "hr-access-without-permission",
    question: "Can HR access candidate information without permission?",
    answer:
      "No. Outside of offers directly issued to or naming their own organization for verification, prospective HR teams cannot view a candidate's verified offers from other companies unless the candidate explicitly grants consent to that organization. Data visibility is further restricted by the candidate's chosen scope (Role and Status Only, Full Compensation, or All).",
  },
  {
    id: "duplicate-offer-detected",
    question: "What happens when a duplicate offer is detected?",
    answer:
      "During upload screening, OfferSentra compares the uploaded document's SHA-256 hash and offer metadata against existing records. If a match or collision is found, the offer is flagged with a duplicate warning indicator and reason, and a DUPLICATE_FLAGGED event is logged so HR reviewers and administrators can inspect the submission.",
  },
  {
    id: "can-candidates-revoke-consent",
    question: "Can candidates revoke their consent?",
    answer:
      "Yes. Candidates can revoke any active per-offer consent grant at any time from their Candidate Portal. Once revoked, the consent record is marked revoked and prospective HR lookups immediately lose access to that offer.",
  },
  {
    id: "how-to-report-suspicious-offer",
    question: "How can someone report a suspicious offer?",
    answer:
      "Any authenticated user can submit an evidence-backed fraud report specifying the reported entity type, entity identifier, reason, description, and optional evidence URL. Submitted reports enter the Pending Review queue for investigation.",
  },
  {
    id: "who-investigates-fraud-reports",
    question: "Who investigates fraud reports?",
    answer:
      "Platform Administrators review incoming fraud reports inside the Platform Governance & Security Administration dashboard. Administrators can dismiss unsubstantiated reports or uphold them and record a blacklist sanction, which subjects can formally appeal.",
  },
  {
    id: "does-offersentra-guarantee",
    question: "Does OfferSentra guarantee that every offer is genuine?",
    answer:
      "No platform can provide an absolute legal guarantee on external documents. OfferSentra reduces risk through SHA-256 fingerprint duplicate screening, authorized employer HR verification workflows, audit trails, and fraud reporting, while final authenticity relies on the confirming organization and submitted evidence.",
  },
  {
    id: "can-anyone-access-private-docs",
    question: "Can anyone access private offer documents?",
    answer:
      "No. Uploaded offer letters are stored privately (using authenticated Cloudinary storage in production or a restricted local vault in development) and are never exposed as public URLs. Document viewing requires JWT authentication, strict role and offer-level authorization checks, and generates a time-limited URL expiring after 1 hour.",
  },
];
