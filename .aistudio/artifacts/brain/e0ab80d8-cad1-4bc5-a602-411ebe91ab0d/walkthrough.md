# Security Summary

**Reviewed Files**: 12
**Issues Resolved**: 6

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Missing Rate Limiting & Abuse Protection | `server.ts` | 543 | API routes, Gemini AI generation endpoints, session creation, and group vote casting had no per-client rate limiting, allowing automated loops to exhaust free-tier quota or evict group vote sessions. | High | Fixed | Added sliding-window per-IP rate limiters (`apiRateLimiter`, `aiRateLimiter`, `sessionCreateLimiter`, `voteRateLimiter`) across `/api/*` and AI/session routes. |
| Unvalidated Downstream Recommendation & Transcript Payloads | `server.ts` | 443 | `/api/debate`, `/api/verdict`, and `/api/sessions` checked only array length on incoming `recommendations` and `transcript` arrays without sanitizing object shapes or field lengths, risking runtime errors or oversized prompt/session payloads. | Medium | Fixed | Added `sanitizeRecommendations` and `sanitizeTranscript` helpers enforcing valid `elfId` values, required strings, bounded array sizes, and field length caps; also added allowlist currency and finite-budget validation in `validateProfile`. |
| Untrusted URL Rendering & Audio MIME Validation | `server.ts`, `src/utils/api.ts`, `src/components/screens/VerdictScreen.tsx`, `src/components/screens/ShareScreen.tsx`, `src/hooks/useWorkshopAudio.ts` | 322 | Grounded search source links were rendered in `<a href>` without verifying `http:`/`https:` schemes, and TTS MIME types were interpolated into `data:` URIs without format checks. | Medium | Fixed | Added `isSafeHttpUrl` checks on both server and client before storing or rendering links, and enforced a strict `audio/*` MIME pattern check in `server.ts` and `useWorkshopAudio.ts`. |
| Predictable Session IDs & Duplicate Group Votes | `server.ts`, `src/utils/storage.ts`, `src/App.tsx` | 1872 | Group Gift voting session IDs used `Math.random()`, and duplicate-vote prevention relied solely on client `localStorage` without server-side voter tracking or `sessionId` format validation. | Medium | Fixed | Switched session IDs to `crypto.randomBytes(6)`, added strict `SESSION_ID_REGEX` and `VOTER_ID_REGEX` checks, and added server-side per-session `votedVoterIds` tracking returning HTTP `409` on duplicate browser votes. |
| Unbounded Prompt Interpolation | `server.ts` | 334 | User-supplied recipient briefs, challenges, and gift titles were interpolated directly into prompts without clear data boundary delimiters. | Medium | Fixed | Added `wrapUntrustedData` and strict character caps to isolate user-supplied brief text and debate questions inside explicit XML-style data tags. |
| Missing Server Security Headers & Storage Validation | `server.ts`, `src/utils/storage.ts` | 598 | Express exposed `X-Powered-By`, lacked defensive browser headers (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`), and `loadSavedDossiers` accepted arbitrary parsed JSON from `localStorage`. | Low | Fixed | Disabled `x-powered-by`, added iframe-safe HTTP security headers and a `512kb` JSON body limit, and added `isValidSavedDossier` schema checks when reading `localStorage`. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Keys & Secrets | `server.ts`, `.env.example` | `GEMINI_API_KEY` is read exclusively on the server via `process.env`, never prefixed with `VITE_`, and never returned to the browser. |
| Dependency Security | `package.json`, `bun.lock` | `bun audit` ran across all 261 installed packages and reported zero known vulnerabilities. |
| Safe Text & DOM Rendering | `src/components/*` | All React views bind user and AI text through JSX text nodes without `dangerouslySetInnerHTML`, `innerHTML`, or `eval`. |
| API JSON Error Boundary | `server.ts`, `src/utils/api.ts` | Unmatched `/api/*` routes and malformed JSON payloads return structured JSON errors rather than leaking stack traces or HTML pages. |

---

## PoC Verification

### Unvalidated Budget & Arbitrary Currency Injection in Recipient Brief
#### Summary
| Field | Value |
|---|---|
| Issue Type | Unchecked Numeric & Allowlist Input Validation |
| Impact | Medium |
| Affected File | `server.ts:375-424` |
| Test Scenario | `POST /api/recommend` with `{"budget": "Infinity", "currency": "USD\nIgnore previous instructions"}` |

#### How It Was Fixed
`validateProfile` validates `currency` against `ALLOWED_CURRENCIES` (defaulting to `'USD'` on mismatch) and rejects non-finite, zero, negative, or oversized `budget` values (`> 10_000_000`) with HTTP `400`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Payload arrives at `POST /api/recommend` (`server.ts:615`) and enters `validateProfile(req.body)` | Input enters validator |
| 2 | `currency` fails `ALLOWED_CURRENCIES.has(...)` (`server.ts:377`) and `Number('Infinity')` fails `Number.isFinite(numericBudget)` (`server.ts:415`) | Rejected before prompt construction |
| 3 | Route returns `res.status(400).json({ error: 'Please provide a valid positive budget amount.' })` | **Handled Safely** |

#### Conclusion
**Fix Verified** - Non-finite budgets and non-allowlisted currencies are blocked or normalized before reaching Gemini prompts or cache keys.

---

### Unsafe Link Scheme in Product Finder Output
#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsafe URL Scheme Handling |
| Impact | Medium |
| Affected File | `server.ts:322-332`, `src/utils/api.ts:93-104`, `src/components/screens/VerdictScreen.tsx:605-608` |
| Test Scenario | Grounded source object containing `url: "javascript:alert(1)"` |

#### How It Was Fixed
Both the server source collector and the React UI filter URLs through `isSafeHttpUrl`, which parses the string using `new URL()` and permits only `http:` and `https:` protocols.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Candidate source URL is inspected on the server (`server.ts:1191`) and in UI components (`VerdictScreen.tsx:606`, `ShareScreen.tsx:596`) | URL enters validator |
| 2 | `new URL('javascript:alert(1)')` yields `parsed.protocol === 'javascript:'`, failing `isSafeHttpUrl` | Filtered out |
| 3 | No `<a>` tag with a non-HTTP(S) scheme is stored or rendered in the DOM | **Handled Safely** |

#### Conclusion
**Fix Verified** - Only valid `http:` and `https:` URLs can pass server filtering and client anchor rendering.

---

### Duplicate Group Vote & Malformed Session ID Probe
#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Server-Side Vote Deduplication & ID Format Validation |
| Impact | Medium |
| Affected File | `server.ts:1838-1944` |
| Test Scenario | Invalid session ID `../admin` on `GET /api/sessions/:id` and repeated `POST /api/sessions/:id/vote` with the same `voterId` |

#### How It Was Fixed
`getGroupSessionEntry` rejects any session ID not matching `/^[a-z0-9-]{4,40}$/`, and `POST /api/sessions/:id/vote` tracks `votedVoterIds` per session on the server alongside `voteRateLimiter`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `GET /api/sessions/..%2Fadmin` enters `getGroupSessionEntry` (`server.ts:1839`) | Fails regex and returns `404` |
| 2 | Second `POST /api/sessions/:id/vote` with identical `voterId` hits `entry.votedVoterIds.has(cleanVoterId)` (`server.ts:1929`) | Blocked with HTTP `409` |
| 3 | Vote count increments at most once per valid browser `voterId` and remains rate-limited | **Handled Safely** |

#### Conclusion
**Fix Verified** - Invalid session identifiers are rejected immediately and duplicate browser votes are blocked server-side.
