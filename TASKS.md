ENCORE ke liye architecture aisa banayenge ke frontend, backend, database, Admin/Organizer/Exhibitor/Attendee panels, 3D venue viewer, booking engine, security, testing aur complete documentation sab clearly separated hon, lekin maintain karna complicated na ho.

Ismein `docs/` sirf README files ka folder nahi hoga. Ismein PRD, TRD, SRS, architecture diagrams, database schema, API contracts, security policies, UI/UX design system, testing strategy, deployment guide aur user manuals bhi honge. AI ko pehle existing repository audit karna hoga, phir structure implement karna hoga. Agar tumhara project pehle se bana hua hai, toh existing working code ko bina wajah replace nahi karna.

# ENCORE — Complete Project Architecture Master Prompt

Copy this entire prompt into your coding AI. It defines the folder structure, all major features, PRD/TRD documentation, frontend and backend architecture, security, 3D venue booking, testing and delivery requirements.

# ENCORE

## Complete MERN Architecture, PRD, TRD, Documentation & Implementation Specification

### 1. Your role

Act as a Principal Software Architect, Product Manager, Senior MERN Developer, Database Engineer, UI/UX Designer, 3D Web Developer, Security Engineer and QA Lead.

Build ENCORE, a premium event, expo, exhibition and venue management platform using the existing project repository wherever possible.

The system must support:

- Administrators.
- Event organizers.
- Exhibitors.
- Attendees.
- Public visitors.

Core capabilities include event management, exhibitor applications, booth allocation, event schedules, attendee registration, session bookings, interactive 3D venue exploration, seat/booth reservations, notifications, analytics and administrative controls.

This is a complete software project, not merely a UI prototype.

### 2. Mandatory implementation rules

1. Inspect the repository before creating, moving or deleting files.
2. Identify installed dependencies, framework versions, scripts and existing functionality.
3. Preserve working code and existing user data.
4. Do not generate the whole project in one oversized file.
5. Do not create redundant folders, duplicate components or duplicate business logic.
6. Use modular, feature-oriented architecture with clear boundaries.
7. Use the existing dependency when it already solves the problem correctly.
8. Never hardcode production credentials, user data, availability or analytics.
9. Never claim that an implementation, test or security check succeeded without verifying it.
10. Implement features in the phases specified below.
11. Document every important architectural decision and any material deviation from this specification.
12. If the repository already has a different but sound structure, adapt it instead of restructuring everything without justification.

---

# 3. Technology architecture

Use a MERN monorepo unless the existing project has a good reason to remain separate.

- Frontend: React, Vite and React Router.
- Styling: the existing compatible styling system; Tailwind CSS if appropriate.
- UI components: carefully adapted 21st.dev components where useful.
- UI motion: Framer Motion.
- Complex timelines: GSAP only when justified.
- 3D venue: Three.js with React Three Fiber and Drei, subject to compatibility checks.
- Icons: Lucide React.
- Backend: Node.js and Express.
- Database: MongoDB and Mongoose.
- Validation: Zod or an equivalent compatible validation library.
- API: versioned REST API.
- Real-time events: Socket.IO where persistent real-time updates materially improve the experience.
- Testing: compatible unit, API integration and end-to-end testing tools.
- Documentation: Markdown, Mermaid diagrams and OpenAPI specifications.

Do not install every suggested package automatically. Audit dependencies, check compatibility and explain any necessary additions.

---

# 4. Target root directory structure

Create or adapt the following architecture. This is the target organization, not permission to delete existing files blindly.

ENCORE/\
├── apps/\
│   ├── web/\
│   │   ├── public/\
│   │   │   ├── images/\
│   │   │   ├── models/\
│   │   │   ├── fonts/\
│   │   │   └── favicon/\
│   │   ├── src/\
│   │   │   ├── app/\
│   │   │   │   ├── App.jsx\
│   │   │   │   ├── router.jsx\
│   │   │   │   ├── providers/\
│   │   │   │   └── error-boundaries/\
│   │   │   ├── assets/\
│   │   │   ├── components/\
│   │   │   │   ├── ui/\
│   │   │   │   ├── forms/\
│   │   │   │   ├── feedback/\
│   │   │   │   └── data-display/\
│   │   │   ├── layouts/\
│   │   │   │   ├── PublicLayout.jsx\
│   │   │   │   ├── AuthLayout.jsx\
│   │   │   │   └── DashboardLayout.jsx\
│   │   │   ├── features/\
│   │   │   │   ├── auth/\
│   │   │   │   ├── events/\
│   │   │   │   ├── exhibitors/\
│   │   │   │   ├── attendees/\
│   │   │   │   ├── booths/\
│   │   │   │   ├── venues/\
│   │   │   │   ├── schedules/\
│   │   │   │   ├── bookings/\
│   │   │   │   ├── notifications/\
│   │   │   │   ├── messaging/\
│   │   │   │   ├── analytics/\
│   │   │   │   ├── feedback/\
│   │   │   │   └── admin/\
│   │   │   ├── hooks/\
│   │   │   ├── lib/\
│   │   │   │   ├── api-client.js\
│   │   │   │   ├── formatters.js\
│   │   │   │   └── permissions.js\
│   │   │   ├── styles/\
│   │   │   │   ├── tokens.css\
│   │   │   │   ├── globals.css\
│   │   │   ├── test/\
│   │   │   └── main.jsx\
│   │   ├── .env.example\
│   │   ├── package.json\
│   │   └── vite.config.js\
│   │\
│   └── api/\
│       ├── src/\
│       │   ├── app.js\
│       │   ├── server.js\
│       │   ├── config/\
│       │   │   ├── env.js\
│       │   │   ├── database.js\
│       │   │   └── cors.js\
│       │   ├── modules/\
│       │   │   ├── auth/\
│       │   │   ├── users/\
│       │   │   ├── organizations/\
│       │   │   ├── events/\
│       │   │   ├── exhibitors/\
│       │   │   ├── attendees/\
│       │   │   ├── venues/\
│       │   │   ├── booths/\
│       │   │   ├── schedules/\
│       │   │   ├── sessions/\
│       │   │   ├── registrations/\
│       │   │   ├── bookings/\
│       │   │   ├── payments/\
│       │   │   ├── notifications/\
│       │   │   ├── messaging/\
│       │   │   ├── analytics/\
│       │   │   ├── feedback/\
│       │   │   ├── uploads/\
│       │   │   └── audit/\
│       │   ├── middleware/\
│       │   │   ├── authenticate.js\
│       │   │   ├── authorize.js\
│       │   │   ├── validate.js\
│       │   │   ├── rate-limit.js\
│       │   │   ├── error-handler.js\
│       │   │   └── request-logger.js\
│       │   ├── services/\
│       │   ├── jobs/\
│       │   ├── sockets/\
│       │   ├── utils/\
│       │   └── tests/\
│       ├── .env.example\
│       └── package.json\
│\
├── packages/\
│   └── shared/\
│       ├── constants/\
│       ├── schemas/\
│       └── types/\
│\
├── docs/\
│   ├── 00-project-overview/\
│   ├── 01-requirements/\
│   ├── 02-product/\
│   ├── 03-architecture/\
│   ├── 04-design-system/\
│   ├── 05-database/\
│   ├── 06-api/\
│   ├── 07-security/\
│   ├── 08-features/\
│   ├── 09-testing/\
│   ├── 10-deployment/\
│   ├── 11-user-guides/\
│   ├── 12-development/\
│   ├── 13-decisions/\
│   └── 14-release/\
│\
├── scripts/\
├── tests/\
│   ├── e2e/\
│   ├── integration/\
│   └── fixtures/\
├── .github/\
│   └── workflows/\
├── .gitignore\
├── .editorconfig\
├── .env.example\
├── package.json\
├── package-lock.json\
├── README.md\
├── CONTRIBUTING.md\
├── CHANGELOG.md\
├── LICENSE\
└── SECURITY.md

Important:

- Do not create empty files just to match this tree.
- Add files only when their purpose is defined.
- Keep feature-specific code close to the feature.
- Avoid a separate microservice for every module. Start with a modular monolith.
- Share only genuinely common frontend/backend schemas and constants.
- Never import frontend-only modules into the backend or expose server secrets through shared packages.

---

# 5. Backend module pattern

Each substantial backend module should follow a consistent pattern:

modules/events/\
├── event.routes.js\
├── event.controller.js\
├── event.service.js\
├── event.model.js\
├── event.validation.js\
├── event.policy.js\
└── event.test.js

Not every module needs all these files. Use the minimum structure that keeps its responsibilities clear.

Responsibilities:

- Routes: HTTP endpoints and middleware composition.
- Controllers: request/response handling.
- Services: business rules and orchestration.
- Models: database schema, indexes and persistence constraints.
- Validation: request payload and parameter validation.
- Policies: resource ownership and permission decisions.
- Tests: module-specific behavior and edge cases.

Do not put complex booking, pricing, scheduling or permission logic inside controllers.

---

# 6. Frontend feature pattern

A substantial frontend feature should be organized by purpose:

features/events/\
├── api/\
│   └── events.api.js\
├── components/\
├── hooks/\
├── pages/\
├── schemas/\
├── utils/\
└── index.js

Adapt this pattern to the project's JavaScript or TypeScript setup.

Rules:

- Pages compose features and layouts.
- Components render reusable interface elements.
- Hooks coordinate client-side interaction.
- API modules call the configured API client.
- Schemas validate client input and share compatible rules where safe.
- Server-side validation remains authoritative.
- Avoid duplicate API calls and inconsistent loading/error handling.
- Do not create a global state store unless shared state genuinely requires one.

---

# 7. Complete feature and panel architecture

## 7.1 Public website

Pages:

- Home.
- Explore Events.
- Event Details.
- Event Schedule.
- Exhibitor Directory.
- Exhibitor Profile.
- Venue Preview.
- About ENCORE.
- Contact and Support.
- FAQ.
- Privacy Policy.
- Terms of Service.

Features:

- Search, category filters and date/location filters.
- Event cards and event detail pages.
- Public session and exhibitor information.
- Registration and login entry points.
- 3D venue preview where a published model exists.
- Responsive navigation and accessible content.

Public users must not access private attendee, exhibitor or organizer data.

## 7.2 Authentication

Pages:

- Register.
- Login.
- Forgot Password.
- Reset Password.
- Verify Email, if required.
- Unauthorized and session-expired states.

Features:

- Secure password hashing.
- Validated forms.
- Role assignment by trusted server rules.
- Secure logout.
- Password-reset tokens with expiry and single-use semantics.
- Rate limiting and safe error messages.
- Account status handling.
- Optional email verification.

Public registration must never allow a visitor to grant themselves Admin or Organizer privileges.

## 7.3 Admin panel

Pages:

- Overview.
- Users.
- Organizations.
- Organizers.
- Events.
- Exhibitor Applications.
- Venues and Layouts.
- Booth Allocations.
- Schedules.
- Registrations.
- Bookings.
- Reports and Analytics.
- Feedback and Support.
- Audit Logs.
- Platform Settings.

Features:

- Search, filtering, sorting and pagination.
- Role and account status management.
- Event oversight and moderation.
- Application review and escalation.
- Venue and booking oversight.
- Export permissions and audit records.
- Safe confirmation for destructive actions.

## 7.4 Organizer panel

Pages:

- Overview.
- My Events.
- Create/Edit Event.
- Event Details and Publication.
- Exhibitor Applications.
- Exhibitor Directory.
- Booth Management.
- Venue Layout Editor.
- Schedule Management.
- Sessions and Speakers.
- Attendees and Registrations.
- Announcements.
- Notifications.
- Event Analytics.
- Feedback.
- Organization Profile.

Schedule Management must be a dedicated page, not hidden inside a generic dashboard card.

Features:

- Create and edit sessions.
- Assign speakers, rooms and time slots.
- Detect overlapping sessions where prohibited.
- Detect speaker and room conflicts.
- Publish schedule updates.
- Notify affected users.
- Display the event's timezone consistently.

## 7.5 Exhibitor panel

Pages:

- Overview.
- Company Profile.
- Products and Services.
- Documents.
- Discover Events.
- Apply to Event.
- Application Status.
- Booth Selection.
- Booth Details.
- Staff Management.
- Organizer Messages.
- Notifications.
- Event Information.

Features:

- Company profile management.
- Application submissions and status tracking.
- Booth preference and allocation management.
- Approved document uploads.
- Staff details and exhibitor content.
- Organizer communication with appropriate access controls.

An exhibitor must not view or modify another exhibitor's private application or documents.

## 7.6 Attendee panel

Pages:

- Overview.
- Discover Events.
- My Events.
- Event Registration.
- My Agenda.
- Session Details.
- Exhibitor Directory.
- Exhibitor Profile.
- 3D Venue Explorer.
- My Bookings.
- Notifications.
- Messages or Contact Requests.
- Feedback.
- Account Settings.

Features:

- Event registration.
- Session booking and bookmarks.
- Venue and seat/booth discovery.
- Personal agenda.
- Reminders.
- Booking status and cancellation policy.
- Schedule-change notifications.
- Search and filtering.

## 7.7 Venue and booth management

Features:

- Venue creation and metadata.
- Versioned venue layouts.
- Hall, section, row, booth and seat definitions.
- Coordinates or transforms for 2D and 3D representations.
- Accessible 2D plan and list view.
- Booth/seat status and pricing categories.
- Layout publication and change validation.
- Preservation of booked item identity.

## 7.8 Booking engine

Features:

- Availability queries.
- Temporary reservation holds.
- Hold expiry.
- Booking confirmation.
- Cancellation according to policy.
- Conflict responses.
- Idempotent requests.
- Booking audit trail.
- Notifications after confirmed state changes.

The server and database must prevent conflicting reservations, even when multiple users make requests simultaneously.

## 7.9 Notifications and messaging

Features:

- In-app notifications.
- Schedule changes.
- Booking updates.
- Application status.
- Relevant event announcements.
- Read/unread status.
- Paginated history.
- Real-time updates where supported.

Use Socket.IO only where it adds genuine value. Store important notifications persistently and allow clients to recover missed updates.

## 7.10 Analytics

Features:

- Registration counts.
- Application status metrics.
- Booth allocation metrics.
- Session registration and attendance where recorded.
- Event-specific and date-range filters.
- CSV export where authorized.
- Clearly labelled charts and reporting definitions.

Never fabricate booth traffic or attendance data. Distinguish actual measurements from estimates.

---

# 8. PRD, TRD AND REQUIRED DOCUMENTATION

Create the following documents in the appropriate folders. Keep them synchronized with the implementation.

## docs/00-project-overview/

- PROJECT_CHARTER.md
- PROJECT_SCOPE.md
- GLOSSARY.md
- STAKEHOLDERS_AND_ROLES.md
- ASSUMPTIONS_AND_CONSTRAINTS.md

Document the product's purpose, boundaries, user roles, assumptions and out-of-scope functionality.

## docs/01-requirements/

- PRD.md
- SRS.md
- FUNCTIONAL_REQUIREMENTS.md
- NON_FUNCTIONAL_REQUIREMENTS.md
- USER_STORIES.md
- ACCEPTANCE_CRITERIA.md
- REQUIREMENTS_TRACEABILITY_MATRIX.md

### PRD must include

- Product vision and objectives.
- Problem statement.
- Target users and personas.
- User pain points.
- Core workflows.
- Feature requirements and priorities.
- MVP versus later releases.
- Success metrics and their measurement method.
- Risks, assumptions and dependencies.
- Acceptance criteria.

### SRS must include

- System scope.
- Functional requirements with unique IDs.
- External interface requirements.
- Performance and reliability targets.
- Security and privacy requirements.
- Compatibility and accessibility requirements.
- Error handling.
- Data integrity rules.
- Testing requirements.

Assign unique identifiers such as FR-AUTH-001, FR-BOOK-001 and NFR-SEC-001. Link requirements to the implementing modules and tests.

## docs/02-product/

- PRODUCT_ROADMAP.md
- FEATURE_MATRIX.md
- ROLE_PERMISSION_MATRIX.md
- USER_JOURNEYS.md
- BUSINESS_RULES.md
- MVP_RELEASE_PLAN.md

Document what each role can see, create, update, approve, cancel and delete.

## docs/03-architecture/

- TRD.md
- SYSTEM_ARCHITECTURE.md
- COMPONENT_ARCHITECTURE.md
- FRONTEND_ARCHITECTURE.md
- BACKEND_ARCHITECTURE.md
- DATA_FLOW\.md
- AUTHENTICATION_FLOW\.md
- BOOKING_SEQUENCE.md
- REALTIME_ARCHITECTURE.md
- DEPLOYMENT_ARCHITECTURE.md
- diagrams/

### TRD must include

- Technology stack and version assumptions.
- Architectural style and rationale.
- Module boundaries.
- Frontend/backend communication.
- Authentication and authorization design.
- Database strategy.
- Booking concurrency strategy.
- 3D rendering architecture.
- Real-time event strategy.
- Logging, monitoring and error handling.
- Performance and scalability plan.
- Testing strategy.
- Deployment and configuration.
- Known limitations and technical risks.

Use Mermaid diagrams for system context, module relationships, booking sequence, state transitions and deployment topology.

## docs/04-design-system/

- BRAND_GUIDELINES.md
- DESIGN_TOKENS.md
- TYPOGRAPHY.md
- COMPONENT_CATALOG.md
- MOTION_GUIDELINES.md
- RESPONSIVE_DESIGN.md
- ACCESSIBILITY.md
- WIREFRAMES.md
- DESIGN_DECISIONS.md

Use the approved ENCORE black and champagne-ivory identity, Space Grotesk display typography and Manrope interface typography. Document component states and motion behavior. Do not substitute the approved brand direction with generic gradients.

## docs/05-database/

- DATABASE_DESIGN.md
- ENTITY_RELATIONSHIPS.md
- COLLECTION_SCHEMAS.md
- INDEX_STRATEGY.md
- DATA_RETENTION.md
- BACKUP_AND_RESTORE.md
- SEED_DATA.md

Document collection fields, relationships, constraints, ownership, retention and indexes. Explain the uniqueness and concurrency rules that prevent duplicate bookings.

## docs/06-api/

- API_STANDARDS.md
- openapi.yaml
- AUTH_ENDPOINTS.md
- EVENT_ENDPOINTS.md
- VENUE_ENDPOINTS.md
- BOOKING_ENDPOINTS.md
- ERROR_CODES.md
- WEBSOCKET_EVENTS.md

Document endpoint methods, paths, request/response schemas, authentication, authorization, validation, pagination and error responses. Keep OpenAPI synchronized with actual endpoints.

## docs/07-security/

- SECURITY_POLICY.md
- THREAT_MODEL.md
- AUTH_SECURITY.md
- AUTHORIZATION_MATRIX.md
- INPUT_VALIDATION.md
- FILE_UPLOAD_SECURITY.md
- PRIVACY_AND_CONSENT.md
- SECURITY_TEST_PLAN.md
- INCIDENT_RESPONSE.md

Include threats, mitigations, access boundaries, data minimization, secret handling, rate limiting, audit logging and incident handling.

## docs/08-features/

- AUTHENTICATION.md
- EVENT_MANAGEMENT.md
- EXHIBITOR_MANAGEMENT.md
- SCHEDULE_MANAGEMENT.md
- VENUE_3D_VIEWER.md
- BOOKING_ENGINE.md
- NOTIFICATIONS.md
- ANALYTICS.md
- ADMINISTRATION.md

Each document must explain user workflows, backend behavior, permissions, edge cases and test expectations.

## docs/09-testing/

- TEST_STRATEGY.md
- TEST_PLAN.md
- TEST_CASES.md
- BOOKING_CONCURRENCY_TESTS.md
- ACCESSIBILITY_TESTS.md
- PERFORMANCE_TESTS.md
- SECURITY_TESTS.md
- RELEASE_CHECKLIST.md

## docs/10-deployment/

- LOCAL_SETUP.md
- ENVIRONMENT_VARIABLES.md
- PRODUCTION_DEPLOYMENT.md
- DATABASE_MIGRATION_AND_INDEXES.md
- MONITORING.md
- BACKUP_RESTORE.md
- ROLLBACK_PLAN.md

## docs/11-user-guides/

- ADMIN_GUIDE.md
- ORGANIZER_GUIDE.md
- EXHIBITOR_GUIDE.md
- ATTENDEE_GUIDE.md
- FAQ.md
- TROUBLESHOOTING.md

## docs/12-development/

- CODING_STANDARDS.md
- GIT_WORKFLOW\.md
- BRANCHING_STRATEGY.md
- CONTRIBUTION_GUIDE.md
- DEBUGGING_GUIDE.md
- LOCAL_DEVELOPMENT.md

## docs/13-decisions/

Store architectural decision records such as:

- ADR-001-ARCHITECTURE-STYLE.md
- ADR-002-AUTHENTICATION-STRATEGY.md
- ADR-003-BOOKING-INTEGRITY.md
- ADR-004-3D-RENDERING.md
- ADR-005-REALTIME-UPDATES.md

Each decision record must include context, considered alternatives, chosen approach, consequences and date.

## docs/14-release/

- RELEASE_NOTES.md
- KNOWN_ISSUES.md
- ACCEPTANCE_REPORT.md
- DEMO_SCRIPT.md
- VIDEO_DEMO_CHECKLIST.md

Do not create fabricated test reports or claim nonexistent features as complete.

---

# 9. Root configuration and operational files

Create or maintain these files when applicable:

- README.md: overview, prerequisites, setup, run commands and documentation links.
- CONTRIBUTING.md: contribution and code-quality rules.
- SECURITY.md: how to report vulnerabilities and supported versions.
- CHANGELOG.md: meaningful version history.
- .gitignore: exclude secrets, node_modules, build outputs and local-only files.
- .editorconfig: consistent formatting defaults.
- .env.example: variable names and safe placeholder values only.
- package.json: documented root-level scripts.
- package-lock.json: consistent lockfile when using npm.
- .github/workflows/: build, lint, test and security-check workflows.
- scripts/: safe setup, seed, maintenance and verification scripts.

Do not commit real .env files, passwords, API keys, database credentials, production exports or private uploaded documents.

Validate required environment variables at startup. Fail with a safe, actionable message when a required value is missing.

Add database index initialization or migration scripts where necessary. Do not rely on accidental production index creation without an operational plan.

---

# 10. Data model and relationships

Design the MongoDB collections according to real workflows. Consider these domain entities:

- User
- Organization
- Event
- EventRegistration
- Venue
- VenueLayoutVersion
- VenueSection
- Seat
- Booth
- ExhibitorProfile
- ExhibitorApplication
- BoothAllocation
- Session
- Speaker
- SessionRegistration
- Booking
- ReservationHold
- Notification
- Message or ContactRequest
- Feedback
- AuditLog
- ConsentRecord where applicable

Do not automatically create every entity as a separate collection. Evaluate access patterns, consistency requirements, document size and relationships first.

Define:

- Stable identifiers.
- Ownership and tenant boundaries.
- Required fields and validation.
- Uniqueness constraints.
- Indexes.
- Lifecycle states.
- Timestamps.
- Retention and deletion policies.
- References to event and venue layout versions.

Use transactions when a workflow requires multiple database writes to succeed or fail together and the MongoDB deployment supports them.

---

# 11. Security and booking integrity rules

Implement security as part of the architecture, not as a final cosmetic task.

Required controls:

- Server-side authentication and role authorization.
- Resource-level ownership checks.
- Secure password hashing.
- Secure session/token lifecycle.
- Request validation and safe error handling.
- Rate limits for sensitive endpoints.
- Protection against injection, XSS, CSRF where applicable and broken access control.
- Secure file upload controls.
- Restricted CORS and appropriate security headers.
- Secret management.
- Audit logging without sensitive credentials.
- Database backup and tested restore procedures.
- Privacy, consent and data minimization.
- Dependency vulnerability review.

For exclusive seat and booth reservations:

- Enforce uniqueness in the database.
- Make the reservation claim atomic.
- Use expiring holds.
- Validate hold ownership and expiry during confirmation.
- Make retries idempotent.
- Prevent expired holds from being confirmed.
- Handle simultaneous requests safely.
- Ensure cancelled or expired reservations cannot invalidate confirmed bookings.
- Test concurrency against the actual chosen database strategy.

Do not rely on a frontend availability check or an ordinary read-then-write sequence.

---

# 12. UI/UX and design implementation rules

The ENCORE visual identity is premium, minimal, editorial and architectural.

Primary brand:

- Deep black #080808.
- Soft black #111110.
- Champagne ivory #E8E0D2.
- Warm ivory #F5F2EA.
- Signal vermilion #FF5630 for selective action emphasis.
- Space Grotesk for display typography.
- Manrope for interface typography.

The public website can use cinematic photography, measured typography animation and immersive venue previews. Dashboards must prioritize information hierarchy, clear navigation, readable tables and functional controls.

Use 21st.dev selectively. Evaluate Framer Motion, GSAP and available design skills before adding them. Never assume a skill is installed or claim to have used it without verification.

Every major page must include appropriate:

- Loading states.
- Empty states.
- Error states.
- Success feedback.
- Form validation.
- Keyboard behavior.
- Mobile layouts.
- Accessible labels and focus states.

Avoid generic AI-generated UI patterns, random decorative animations, fake analytics, fake testimonials and nonfunctional buttons.

---

# 13. Performance and reliability

Treat performance targets as measurable objectives.

- Aim for 1–2 second responses for common operations under defined test conditions.
- Use pagination and suitable indexes.
- Lazy-load routes and 3D assets.
- Optimize images and 3D models.
- Avoid unnecessary rerenders and excessive scene complexity.
- Use request limits and caching where appropriate.
- Design for concurrent usage.
- Measure load time, API latency, errors and resource consumption.
- Test backup restoration and recovery.
- Document the limits of the deployment environment.

Do not promise 99% uptime or hundreds of concurrent users without a deployment plan and relevant load tests.

---

# 14. Required phased execution

## Phase 1: Audit

Inspect the repository, record baseline build/test results, map current features and identify risks.

## Phase 2: Requirements and architecture

Write the PRD, TRD, SRS, role matrix, business rules, data model and diagrams.

## Phase 3: Design system

Implement tokens, typography, layouts, component states and representative responsive screens.

## Phase 4: Security and foundation

Establish configuration, database access, authentication, authorization, validation, logging and test infrastructure.

## Phase 5: Core event workflows

Implement event management, registration, exhibitor applications, booth allocation and schedule management.

## Phase 6: Venue exploration and booking

Implement structured venue layouts, the 3D viewer, seat/booth selection, temporary holds and concurrency-safe booking.

## Phase 7: Panels and communication

Complete role-specific dashboards, notifications, exhibitor tools, attendee agendas and admin functions.

## Phase 8: Analytics and reporting

Build real-data reports, safe exports and documented metrics.

## Phase 9: QA and hardening

Run security, concurrency, accessibility, responsive, integration and end-to-end tests.

## Phase 10: Documentation and delivery

Update every affected document, setup instructions, release notes, demo script and acceptance report.

For each phase:

1. Inspect the relevant code.
2. List the files to create or change.
3. Explain the approach.
4. Implement a complete vertical slice.
5. Run relevant checks.
6. Fix failures.
7. Update documentation.
8. Report actual results and remaining issues.

Do not move to the next high-risk phase while critical integrity or security failures remain.

---

# 15. Final acceptance criteria

The project is ready for delivery only when:

- The documented architecture matches the real source code.
- All required role panels and core routes exist.
- Role and resource permissions are enforced by the backend.
- Event, exhibitor, booth and schedule workflows persist correctly.
- The 3D venue supports real interaction and has a usable 2D/list fallback.
- Concurrent booking tests demonstrate that conflicting reservations cannot both succeed.
- Loading, empty, success and failure states work.
- Mobile, keyboard and reduced-motion behavior have been reviewed.
- API specifications match implemented endpoints.
- PRD, TRD, SRS and user guides are complete enough for the delivered scope.
- Build, lint and tests have been run and their results documented.
- Setup, environment configuration, backup and deployment instructions are provided.
- Known limitations are disclosed.

Provide a final delivery report containing:

1. Implemented modules.
2. Final project tree.
3. Documentation created or updated.
4. Commands to install, configure, run and test.
5. Database setup instructions.
6. Test results with evidence.
7. Security controls implemented.
8. Known limitations and next steps.

Build a maintainable, secure and premium ENCORE product. Never substitute working engineering for a convincing screenshot.

## Recommended execution order

## Implementation checklist

7 of 7

1\. Repository audit

Inspect existing folders, dependencies, routes and errors.

2\. PRD, TRD and diagrams

Finalize requirements, role permissions, data model and workflows.

3\. Design system

Lock the ENCORE brand tokens, typography, layouts and component states.

4\. Core backend and authentication

Implement authorization, validation, logging and database foundations.

5\. Events, exhibitors and schedules

Build the real management workflows and panels.

6\. 3D venue and booking integrity

Build the viewer, temporary holds and concurrency-safe reservations.

7\. QA and delivery

Run tests, finish documentation and prepare the demo.

One important architectural decision: start with a modular monolith, not microservices. It keeps ENCORE easier to build and debug for your MERN eProject while still separating the frontend, API, booking rules, database models and documentation. The 3D venue and double-booking protection should be treated as core product modules, not optional visual add-ons.




﻿
:4000/favicon.ico:1 
 Failed to load resource: the server responded with a status of 404 (Not Found)
(index):1 
 Failed to load resource: the server responded with a status of 404 (Not Found)
 
﻿
react-dom_client.js?v=0c3b1504:15805 Download the React DevTools for a better development experience: https://react.dev/link/react-devtools
login:1 

 Failed to load resource: the server responded with a status of 500 (Internal Server Error)

also add toggle for passords field and and icon on login register forms field also animation is misning allover aur theme 


use graphify ponytail and other skills other skills mention in phase 1 and mcps for efficient code 


﻿
PublicFooter.jsx:3 Uncaught SyntaxError: The requested module '/node_modules/.vite/deps/lucide-react.js?v=a46a1845' does not provide an export named 'Facebook' (at PublicFooter.jsx:3:10)

what is this



aur ye sirf react nhi bulk full mern project ha tu treat it like that not only react

react-dom_client.js?v=12efaba5:15805 Download the React DevTools for a better development experience: https://react.dev/link/react-devtools
:4000/api/notifications:1  Failed to load resource: the server responded with a status of 401 (Unauthorized) ye login ke bawajod show ho rah ha fixed all error first audit full project then fixed it  

also used framer aur 21st dev for premium animations and effects which is misng in project
also add google continue option on login regsiter page for secure account login 

react-dom_client.js?v=12efaba5:15805 Download the React DevTools for a better development experience: https://react.dev/link/react-devtools
:4000/api/auth/me:1  Failed to load resource: the server responded with a status of 400 (Bad Request)
:4000/api/auth/me:1  Failed to load resource: the server responded with a status of 400 (Bad Request)
:4000/api/auth/me:1  Failed to load resource: the server responded with a status of 400 (Bad Request)
:4000/api/auth/me:1  Failed to load resource: the server responded with a status of 400 (Bad Request)
:4000/api/auth/me:1  Failed to load resource: the server responded with a status of 400 (Bad Request)
:4000/api/auth/me:1  Failed to load resource: the server responded with a status of 400 (Bad Request)
:4000/api/venues:1  Failed to load resource: the server responded with a status of 404 (Not Found)
:4000/api/venues:1  Failed to load resource: the server responded with a status of 404 (Not Found)

Download the React DevTools for a better development experience: https://react.dev/link/react-devtools
:4000/api/auth/me:1  Failed to load resource: the server responded with a status of 400 (Bad Request)
also fixed the all issues

 view krna ke liye  events seats aur if not booked a reserved item it released after 15 minutes being available again for anyone 3d map seating arrangemnet showcase  like building prototype model for demo 

 # ENCORE — Pixel-Accurate Animated 404 Page

## Objective

Build a production-quality, fully responsive **404 Not Found page** that recreates the attached reference screenshot as closely as possible. Do not redesign the concept or replace it with a generic 404 template. Preserve the same composition, illustration, animation idea, typography hierarchy, and visual storytelling, with polished professional finishing.

**Project:** ENCORE — premium event and exhibition platform
**Stack:** React + Vite, JavaScript, existing project styling and installed packages.
**Important:** Inspect the existing project structure and reuse its current theme tokens, routing, dependencies, and component conventions. Do not replace working code or introduce unnecessary packages.

## 1. Exact visual composition

Recreate the reference's main 404 illustration area:

- A large, clean white/off-white illustration canvas centered inside a dark surrounding page.
- A large black/dark `404` heading positioned above the character.
- A cartoon-style, bearded character wearing a warm-toned patterned outfit, suspended in the air while gripping a thin electrical wire.
- The character looks visibly shocked and surprised, with wide eyes, raised eyebrows, an open mouth, lifted shoulders, and arms reacting to the electric shock.
- The character's hands grip the wire; legs and feet kick and swing in the air.
- Include simple stylized grey rocks, small green bushes, and ground details on both sides of the character, matching the reference's minimalist illustration style.
- Under the illustration, display:
  **“Looks like you're lost”**
  followed by a smaller line:
  **“The page you are looking for is not available!”**
- Add a compact green-style reference button, but recolor it using the existing ENCORE design tokens. Its label should read **“Go to Home”**.
- Keep the artwork, heading, message, and button aligned and proportioned like the supplied screenshot.

Do not copy the Instagram/Reels interface, status bar, likes, comments, profile, or surrounding social-media UI. Recreate only the website design shown inside the reference.

## 2. ENCORE theme — strict color-token lock

First inspect the existing project's CSS variables, Tailwind theme, and design tokens. Use the existing ENCORE theme values wherever they already match the following approved palette. If the theme needs updating, use ONLY these colors:

- Soft Ivory: `#EFEBEA`
- Mist Grey: `#DCD6D6`
- Warm Stone: `#C2B8B4`
- Charcoal: `#3F3F41`
- Graphite: `#262626`
- Taupe: `#C8B1A3`
- Blush Beige: `#DFD1CA`
- Pearl White: `#F5EFEE`
- Night Slate: `#1C1F24`
- Black: `#080808`
- White: `#FFFFFF`

### Color rules

- Main page background: use the existing ENCORE dark background token, preferably `#080808` or `#1C1F24` where consistent with the established theme.
- Illustration canvas: `#FFFFFF` or `#F5EFEE`.
- Main 404 text: `#080808` on the light canvas.
- Supporting text: `#3F3F41`.
- Rocks and secondary illustration details: `#DCD6D6` and `#C2B8B4`.
- Clothing: use `#C8B1A3` and `#DFD1CA`, with existing approved neutral shades for details.
- CTA: use an existing approved ENCORE token. Do not introduce a new green.
- Decorative borders and shadows: use approved neutral tones only.

**Absolutely forbidden:** adding blue, green, yellow, gold, purple, pink, orange, brown, or any unlisted accent colors. Do not use a new gradient palette. No random neon, rainbow, or futuristic cyberpunk effects. Keep the existing ENCORE theme consistent throughout.

## 3. Character animation — core requirement

The person must look like they are actually hanging in the air while gripping a wire, not like a static image.

Implement the character as a custom SVG illustration or a collection of editable SVG parts. Prefer SVG so the arms, hands, head, torso, and legs can move independently.

Create the following animation sequence:

1. **Suspension:** The character hangs in the air with both hands gripping the wire.
2. **Shock reaction:** Brief, controlled body tremors and small electric-shock movements travel through the arms and torso.
3. **Leg movement:** Both legs kick independently, with slightly different timing and angles.
4. **Body swing:** The torso swings gently from the wire-grip point like a pendulum.
5. **Facial reaction:** Maintain a visibly shocked facial expression, with subtle eye, eyebrow, and mouth movement.
6. **Wire response:** The wire bends slightly under the character's weight and vibrates gently during shock moments.
7. **Recovery loop:** The character settles briefly, then performs another smaller shock reaction.

Use staggered animation timing, natural easing, transform origins, and subtle motion variation. The loop should feel smooth, playful, and intentionally art-directed—not chaotic.

Suggested implementation:

- SVG groups for head, arms, torso, legs, and wire.
- CSS keyframes or Framer Motion if already installed.
- Motion paths or controlled transforms for swinging and kicking.
- A short initial entrance animation followed by a seamless idle loop.
- Reduced-motion support using `prefers-reduced-motion: reduce`.

Do not use flashing lights, rapid strobing, intense screen shaking, or aggressive electric effects.

## 4. Visual finishing

- Use a refined, custom illustrated character, not an emoji, generic icon, or unrelated stock illustration.
- Keep the artwork crisp at all screen sizes.
- Add only subtle neutral shadows and controlled depth where needed.
- Preserve generous whitespace and clear visual hierarchy.
- Keep the 404 heading large, centered, and readable.
- Ensure the message and CTA have balanced spacing.
- Use the existing ENCORE typography. If a dedicated display font is already installed, use it for the heading; otherwise retain the project's current font system.
- Make hover and keyboard-focus states feel premium without introducing new colors.
- Add a very subtle wire sway and secondary movement, without distracting from the character.

## 5. Responsive behaviour

Desktop:

- Center the illustration canvas in a comfortable max-width container.
- Keep the character, 404 heading, message, and CTA visible together whenever practical.

Tablet:

- Scale the illustration proportionally.
- Preserve the character's pose and text spacing.

Mobile:

- Use the available viewport width without horizontal scrolling.
- Scale the SVG using a responsive viewBox.
- Keep the character and wire recognizable.
- Prevent the heading or CTA from overlapping the illustration.
- Respect mobile safe areas and smaller viewport heights.

## 6. Navigation and accessibility

- Make the “Go to Home” CTA navigate to the actual ENCORE home route using the project's existing React Router setup.
- If the application has no explicit home route, inspect the route configuration and choose the correct existing landing page. Do not invent a broken destination.
- Use semantic main, heading, paragraph, and link/button elements.
- Provide accessible text for the illustration.
- Ensure keyboard navigation and visible focus states.
- Honor `prefers-reduced-motion`.

## 7. Implementation rules

Before coding:

1. Inspect the existing folder structure and route configuration.
2. Locate the existing global theme tokens and typography.
3. Check the current animation libraries and reuse installed dependencies.
4. Identify the correct 404 route and existing home destination.

Then implement the finished page with clean, maintainable React components and scoped CSS. Keep the character SVG reusable and easy to adjust. Avoid unnecessary packages, duplicate global styles, hardcoded external assets, and unrelated file changes.

## 8. Acceptance checklist

The work is complete only when:

- [ ] The page clearly resembles the supplied 404 reference.
- [ ] The character is visibly gripping a wire and hanging in mid-air.
- [ ] The character's shocked expression is obvious.
- [ ] Arms, legs, torso, and wire animate independently and smoothly.
- [ ] The animation loops without visible jumps.
- [ ] The approved ENCORE color palette is followed strictly.
- [ ] No unapproved accent colors have been introduced.
- [ ] The “Go to Home” action reaches the correct application route.
- [ ] Desktop, tablet, and mobile layouts work correctly.
- [ ] Reduced-motion preferences are respected.
- [ ] The page has no console errors, broken assets, or horizontal overflow.
- [ ] Existing application routes and features remain unaffected.

**Final instruction:** Deliver the actual working Mern implementation—not a mockup, screenshot, static HTML preview, or explanation. Finish the illustration and animation to production quality while preserving the reference design and the existing ENCORE theme.
tranform my 404 in this with my theme with animations and effects

also explore tasks .md make proper docs folder aand thier files also  matched the folder structure add misng only also proper docs folder and their files also match folder structure add mising pages and skills for used in project

remove all audits files when purpose is finished also verify fisrt then do the remain if has if not the do other tasks

react-dom_client.js?v=d81ffbc4:15558 Download the React DevTools for a better development experience: https://react.dev/link/react-devtools
:4000/api/venues:1  Failed to load resource: the server responded with a status of 404 (Not Found)
:4000/api/venues:1  Failed to load resource: the server responded with a status of 404 (Not Found) fix it venue not found

react-dom_client.js?v=d81ffbc4:15558 Download the React DevTools for a better development experience: https://react.dev/link/react-devtools
:4000/api/venues:1  Failed to load resource: the server responded with a status of 404 (Not Found)
:4000/api/venues:1  Failed to load resource: the server responded with a status of 404 (Not Found)
:4000/api/venues:1  Failed to load resource: the server responded with a status of 404 (Not Found)
:4000/api/venues:1  Failed to load resource: the server responded with a status of 404 (Not Found)
:4000/api/venue/6ad269c9373ba8127b22c426/layout:1  Failed to load resource: the server responded with a status of 404 (Not Found)
:4000/api/venue/6ad269c9373ba8127b22c426/layout:1  Failed to load resource: the server responded with a status of 404 (Not Found)

also 2d view aur 3d view isnt working fixed it aur venue page isnt load

what is thsi fixed it 3d 2d button doesnt work fix it

aur one more thing both booked kesa hoga aur payment system setup kro for booth and new role  user with normal user account for public user site aur event ke liye user regsiter kre tu apyemnt bhi kro their seats 
venue page user site load hi nhi ho rah aur 2d 3d button isnt working


newsleeter and contact form pe and venue booking inquiry sab per email setup chaiye proper custom email according to topic aur used real social icons not dummy and also aur user login register email and payment confirmation email  aur dasboard se website redirect hona pe new tab ma na khola ussi tab ma open ho aur notifictaions realtime show ho proper  and continue with google button ma uska icon bhi fixed kro C:\Users\asp\Downloads\Encore\ENCORE Event Management Dashboard.png ye image ha exact same ui chaiye m8ujhe aur color bhi same  

admin  se category add ki ha category drop down am fetch and update ho  aur exhibitor aur oragnizer  images update and add kr sake
Implementation Plan
Tasks to complete:
Server-side:
emailService.js — add rich HTML email templates (welcome, password reset, booking confirmation, event reminder)
auth.controller.js — send welcome email on register
registration.controller.js — send booking confirmation email after registration + payment
eventReminders.js (cron job) — query events 3 days from now, send reminder emails
app.js — start cron job
Review.js model + review.controller.js + review.routes.js — testimonials/reviews
Add bookmark routes to event routes
Client-side:
BackToTop.jsx component — floating bronze button
PaymentModal.jsx — full payment modal with tier selection
EventDetailPublic.jsx — fix ticket tier selection, add payment modal, fix bookmark persistence
Home.jsx — add testimonials/reviews section
Inject BackToTop into public pages
Status: Starting...
user role nahi balki attende i mean attende hi user ha bas uska panel remove krdo usko website se redirect after login uskai panel  ke sare important pages user site ma add krdo aur user role hatado extra wala attende chaiye bas aur baki roles ma admin  , oraganizer aur exihibitor and attende  kafi ha 
also make sure proepr login aur contact email and enquiry venue based and also ticket email bhi send ho jis se suer ticket pdf form am downlaod krsake react-dom_client.js?v=8a957799:5220 ReferenceError: Mouse2 is not defined
    at BackToTop (BackToTop.jsx:69:14)


The above error occurred in the <BackToTop> component.

React will try to recreate this component tree from scratch using the error boundary you provided, RenderErrorBoundary.

react-router-dom.js?v=8a957799:4159 React Router caught the following error during render ReferenceError: Mouse2 is not defined
    at BackToTop (BackToTop.jsx:69:14)
﻿

[FloatingWidget] pendingDiffSession: null
react-dom_client.js?v=8a957799:5220 ReferenceError: Mouse2 is not defined
    at BackToTop (BackToTop.jsx:69:14)
    at Object.react_stack_bottom_frame (react-dom_client.js?v=8a957799:13895:12)
    at renderWithHooks (react-dom_client.js?v=8a957799:4153:19)
    at updateFunctionComponent (react-dom_client.js?v=8a957799:5528:16)
    at beginWork (react-dom_client.js?v=8a957799:6144:20)
    at runWithFiberInDEV (react-dom_client.js?v=8a957799:697:66)
    at performUnitOfWork (react-dom_client.js?v=8a957799:8901:92)
    at workLoopSync (react-dom_client.js?v=8a957799:8797:37)
    at renderRootSync (react-dom_client.js?v=8a957799:8781:6)
    at performWorkOnRoot (react-dom_client.js?v=8a957799:8468:27)

The above error occurred in the <BackToTop> component.

React will try to recreate this component tree from scratch using the error boundary you provided, RenderErrorBoundary.

defaultOnCaughtError @ react-dom_client.js?v=8a957799:5220
react-router-dom.js?v=8a957799:4159 React Router caught the following error during render ReferenceError: Mouse2 is not defined
    at BackToTop (BackToTop.jsx:69:14)
    at Object.react_stack_bottom_frame (react-dom_client.js?v=8a957799:13895:12)
    at renderWithHooks (react-dom_client.js?v=8a957799:4153:19)
    at updateFunctionComponent (react-dom_client.js?v=8a957799:5528:16)
    at beginWork (react-dom_client.js?v=8a957799:6144:20)
    at runWithFiberInDEV (react-dom_client.js?v=8a957799:697:66)
    at performUnitOfWork (react-dom_client.js?v=8a957799:8901:92)
    at workLoopSync (react-dom_client.js?v=8a957799:8797:37)
    at renderRootSync (react-dom_client.js?v=8a957799:8781:6)
    at performWorkOnRoot (react-dom_client.js?v=8a957799:8468:27)
    client:1015 [vite] SyntaxError: The requested module '/node_modules/.vite/deps/react-router-dom.js?v=8a957799' does not provide an export named 'lazy' (at App.jsx:1:59)

client:1015 [vite] Failed to reload /src/App.jsx. This could be due to syntax errors or importing non-existent modules. (see errors above)
client:1015 [vite] SyntaxError: The requested module '/node_modules/.vite/deps/react-router-dom.js?v=8a957799' does not provide an export named 'lazy' (at App.jsx:1:59)
client:1015 [vite] Failed to reload /src/App.jsx. This could be due to syntax errors or importing non-existent modules. (see errors above)

    also add a feature futuristic scanner for gathering events info like pic aur image and screenshot when it scans show the exact event related details imediately and also ye like a forensic scaanner like professional documant scanner scan animations and validation implement proper security also suer can gave name , image aur city , venue and date event it show exactly etc .

    also check all project delete all unneccessary files like audit and logs and make sure proepr clean folder structure ho also audit and fixed full project functionality

    also google login setup kro aur add skeleton loading premium screens when dat is being loaded show this screens aur premium ui ux krdo allover 
# 7. Notifications & Authentication

## 7.1 Toast Notification System
- Integrate `react-hot-toast` for user feedback on all user actions
- Add success toast notifications for: login, register, logout, account creation
- Add error toast notifications for: failed login, failed registration, auth errors
- Implement toast provider at app root level (`src/App.jsx`)
- Ensure toast notifications are accessible with proper ARIA labels
- Test toast behavior across all role-based routes (admin/organizer/exhibitor/attendee)

## 7.2 Google OAuth Login
- Configure Google Cloud Console credentials (`GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`)
- Add `VITE_GOOGLE_CLIENT_ID` to client environment variables
- Implement Google "Continue with Google" button component (`GoogleContinueButton.jsx`)
- Create Google OAuth callback handler (`GoogleCallback.jsx`)
- Add toast notifications for Google auth: success on login, error on failure
- Ensure callback redirects properly to role dashboard after authentication
- Test Google login flow across all five role groups (admin, organizer, exhibitor, attendee, public)
- Verify tokens are properly stored in httpOnly cookies and session is refreshed

### Google Cloud Console Setup URI
- Go to: https://console.cloud.google.com/apis/credentials
- Create OAuth 2.0 Client IDs for:
  - Authorized redirect URI: `http://localhost:4000/api/auth/google`
  - Authorized redirect URI: `http://localhost:5173/auth/google/callback`
- Enable Google+ API/Identity Services in Google Cloud Console
- Add environment variables to `.env` files:
  - Server: `GOOGLE_CLIENT_ID=your-client-id`
  - Server: `GOOGLE_CLIENT_SECRET=your-client-secret`
  - Client: `VITE_GOOGLE_CLIENT_ID=your-client-id`

  [plugin:vite:import-analysis] Failed to resolve import "react-hot-toast" from "src/App.jsx". Does the file exist?
C:/Users/AKE/Downloads/Encore/Encore/client/src/App.jsx:6:22
4  |  import { AuthProvider } from "@/context/AuthContext";
5  |  import { useToast } from "@/hooks/useToast";
6  |  import { toast } from "react-hot-toast";
   |                         ^
7  |  import ErrorBoundary from "@/components/ErrorBoundary";
8  |  import ProtectedRoute from "@/components/auth/ProtectedRoute";
    at TransformPluginContext._formatLog (file:///C:/Users/AKE/Downloads/Encore/Encore/client/node_modules/vite/dist/node/chunks/node.js:8766:39)
    at TransformPluginContext.error (file:///C:/Users/AKE/Downloads/Encore/Encore/client/node_modules/vite/dist/node/chunks/node.js:8763:14)
    at normalizeUrl (file:///C:/Users/AKE/Downloads/Encore/Encore/client/node_modules/vite/dist/node/chunks/node.js:26632:18)
    at async file:///C:/Users/AKE/Downloads/Encore/Encore/client/node_modules/vite/dist/node/chunks/node.js:26702:30
    at async Promise.all (index 5)
    at async TransformPluginContext.transform (file:///C:/Users/AKE/Downloads/Encore/Encore/client/node_modules/vite/dist/node/chunks/node.js:26668:4)
    at async EnvironmentPluginContainer.transform (file:///C:/Users/AKE/Downloads/Encore/Encore/client/node_modules/vite/dist/node/chunks/node.js:8545:14)
    at async loadAndTransform (file:///C:/Users/AKE/Downloads/Encore/Encore/client/node_modules/vite/dist/node/chunks/node.js:20184:26)
    at async viteTransformMiddleware (file:///C:/Users/AKE/Downloads/Encore/Encore/client/node_modules/vite/dist/node/chunks/node.js:20404:20)
Click outside, press Esc key, or fix the code to dismiss.
You can also disable this overlay by setting server.hmr.overlay to false in vite.config.js.

You are an expert front-end engineer. Below are 15 usability issues (Usability heuristics) found on a live web page. For each one, identify the root cause and propose a concrete, minimal code fix — HTML, CSS, ARIA or copy as appropriate — that stays consistent with the existing markup and keeps the page accessible. Work through them issue by issue, keeping the same numbering.

Page: Encore — Events, Exhibitions, Beyond
URL: http://localhost:5173/
Audit: Usability · Usability heuristics · 15 issues

---

## 1. The primary navigation bar (containing the logo, search, and main links) is positioned in the middle of the page (y=1610) rather than at the top. This violates fundamental web standards and forces users to hunt for global navigation.
- **Selector:** `#root > div > div > div:nth-of-type(2) > header > nav`
The primary navigation bar (containing the logo, search, and main links) is positioned in the middle of the page (y=1610) rather than at the top. This violates fundamental web standards and forces users to hunt for global navigation.

- **Severity:** Critical
- **Category:** Navigation

> EventsVenueExhibitorsAboutOur StoryHelp…

**Suggested rewrite:** Move the navigation bar to the top of the page and consider making it sticky for persistent access.

**Element:**
```html
<nav class="hidden items-center gap-1 md:flex"><a class="rounded-lg px-3.5 py-2 text-[13px] font-semibold text-white/75 transition-colors hover:bg-white/[0.06] hover:text-white" href="/events" data-d…
```

---
- [View on page ↗](http://localhost:5173/)

## 2. Body text is very small
- **Selector:** `section:nth-of-type(2) > div:nth-of-type(2) > div:nth-of-type(1) > div:nth-of-type(2) > div > span:nth-of-type(1)`
Text here is 9px. Body copy below ~12px is hard to read, especially on mobile.

- **Severity:** Major
- **Category:** Typography
- **Metric:** Font size 9px (min ~12px)

**Element:**
```html
<span class="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[9px] font-medium text-white/60">360° Panoramic Projections</span>
```

---
- [View on page ↗](http://localhost:5173/)

## 3. The "Your Next Experience Awaits" section is duplicated twice at the bottom of the page (starting at y=3655 and y=4148), which appears sloppy and redundant.
- **Selector:** `div:nth-of-type(1) > div:nth-of-type(3) > div > div:nth-of-type(4) > div:nth-of-type(1) > h3`
The "Your Next Experience Awaits" section is duplicated twice at the bottom of the page (starting at y=3655 and y=4148), which appears sloppy and redundant.

- **Severity:** Major
- **Category:** Consistency

> Your NextExperience Awaits

**Suggested rewrite:** Remove the second instance of this section.

**Element:**
```html
<h3 class="mt-3 font-display text-[18px] font-bold leading-tight text-white sm:text-[20px]">Your Next<br><span class="text-[#E5DAC8]">Experience</span> Awaits</h3>
```

---
- [View on page ↗](http://localhost:5173/)

## 4. No consistent type scale
Found 14 distinct font sizes (a tidy interface usually stays under 10). Too many suggests no shared system and a less cohesive feel.

- **Severity:** Minor
- **Category:** Consistency
- **Metric:** 14 distinct font sizes (aim 10 or fewer)

---
- [View on page ↗](http://localhost:5173/)

## 5. Too many text colours
Found 15 distinct text colours (a tidy interface usually stays under 12). Too many suggests no shared system and a less cohesive feel.

- **Severity:** Minor
- **Category:** Consistency
- **Metric:** 15 distinct text colours (aim 12 or fewer)

---
- [View on page ↗](http://localhost:5173/)

## 6. Body text is very small
- **Selector:** `div:nth-of-type(4) > div:nth-of-type(2) > div > div:nth-of-type(3) > div > span:nth-of-type(2)`
Text here is 10px. Body copy below ~12px is hard to read, especially on mobile.

- **Severity:** Minor
- **Category:** Typography
- **Metric:** Font size 10px (min ~12px)

**Element:**
```html
<span class="text-[10px] font-semibold text-white/60">Registration confirmed</span>
```

---
- [View on page ↗](http://localhost:5173/)

## 7. Long all-caps text
- **Selector:** `div:nth-of-type(2) > a > div > div:nth-of-type(1) > div:nth-of-type(3) > span`
Long runs of uppercase text are harder and slower to read than sentence case. Reserve all-caps for short labels.

- **Severity:** Minor
- **Category:** Typography
- **Metric:** 16 chars in all-caps

**Element:**
```html
<span class="text-[10px] font-semibold text-white/60">17 – 29 OCT 2026</span>
```

---
- [View on page ↗](http://localhost:5173/)

## 8. Body text is very small
- **Selector:** `div:nth-of-type(1) > section:nth-of-type(2) > div:nth-of-type(2) > div:nth-of-type(1) > div:nth-of-type(2) > p`
Text here is 11px. Body copy below ~12px is hard to read, especially on mobile.

- **Severity:** Minor
- **Category:** Typography
- **Metric:** Font size 11px (min ~12px)

**Element:**
```html
<p class="mt-1 flex items-center gap-1.5 text-[11px] text-white/50"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="…
```

---
- [View on page ↗](http://localhost:5173/)

## 9. Body text is very small
- **Selector:** `section:nth-of-type(2) > div:nth-of-type(2) > div:nth-of-type(1) > div:nth-of-type(2) > a > span`
Text here is 11px. Body copy below ~12px is hard to read, especially on mobile.

- **Severity:** Minor
- **Category:** Typography
- **Metric:** Font size 11px (min ~12px)

**Element:**
```html
<span>Take 3D Virtual Walkthrough</span>
```

---
- [View on page ↗](http://localhost:5173/)

## 10. Body text is very small
- **Selector:** `section:nth-of-type(4) > div:nth-of-type(2) > div:nth-of-type(1) > div > ul > li:nth-of-type(3)`
Text here is 10px. Body copy below ~12px is hard to read, especially on mobile.

- **Severity:** Minor
- **Category:** Typography
- **Metric:** Font size 10px (min ~12px)

**Element:**
```html
<li class="flex items-center gap-1.5 text-[10px] text-white/70"><span class="h-1 w-1 rounded-full bg-[#E5DAC8]"></span>Live Broadcast Feeds</li>
```

---
- [View on page ↗](http://localhost:5173/)

## 11. Body text is very small
- **Selector:** `main > div:nth-of-type(1) > section:nth-of-type(5) > div > div:nth-of-type(1) > p:nth-of-type(3)`
Text here is 10px. Body copy below ~12px is hard to read, especially on mobile.

- **Severity:** Minor
- **Category:** Typography
- **Metric:** Font size 10px (min ~12px)

**Element:**
```html
<p class="mt-0.5 text-[10px] text-white/40">Across 24 countries worldwide</p>
```

---
- [View on page ↗](http://localhost:5173/)

## 12. The "Upcoming Events" section features a single large card aligned to the left, leaving nearly half the horizontal viewport as empty dead space.
- **Selector:** `div:nth-of-type(2) > div > main > div:nth-of-type(1) > div:nth-of-type(2) > a`
The "Upcoming Events" section features a single large card aligned to the left, leaving nearly half the horizontal viewport as empty dead space.

- **Severity:** Minor
- **Category:** Spacing & alignment

> UpcomingTrade ShowENC#22C42617 – 29 OCT…

**Suggested rewrite:** Center the card within the section or use a layout that better accommodates a single item.

**Element:**
```html
<a class="group block" href="/events/6ad269c9373ba8127b22c426" data-discover="true"><div class="overflow-hidden rounded-2xl border border-white/[0.06] bg-[var(--color-deep-teal)] transition-all hover…
```

---
- [View on page ↗](http://localhost:5173/)

## 13. The speaker grid has an excessively wide horizontal gap between the two columns, which weakens the visual relationship between the items in the section.
- **Selector:** `main > div:nth-of-type(1) > section:nth-of-type(3) > div:nth-of-type(1) > div > h2`
The speaker grid has an excessively wide horizontal gap between the two columns, which weakens the visual relationship between the items in the section.

- **Severity:** Minor
- **Category:** Spacing & alignment

> Featured Keynote Speakers

**Suggested rewrite:** Reduce the column gap or the overall container width for this section to improve grouping.

**Element:**
```html
<h2 class="font-display text-[18px] font-bold text-white">Featured Keynote Speakers</h2>
```

---
- [View on page ↗](http://localhost:5173/)

## 14. The search input and utility icons are pushed to the far right of the navigation bar, creating a disjointed layout with a large gap between them and the primary navigation links.
- **Selector:** `div > div:nth-of-type(2) > header > div:nth-of-type(2) > div > input`
The search input and utility icons are pushed to the far right of the navigation bar, creating a disjointed layout with a large gap between them and the primary navigation links.

- **Severity:** Minor
- **Category:** Spacing & alignment

> 

**Suggested rewrite:** Adjust the spacing or alignment within the navigation bar to create a more balanced and cohesive layout.

**Element:**
```html
<input placeholder="Search events, venues, exhibitors..." class="w-40 bg-transparent text-xs text-white/80 placeholder:text-white/30 focus:outline-none lg:w-56" type="text">
```

---
- [View on page ↗](http://localhost:5173/)

## 15. The primary actions in the "Workspaces" section (e.g., "Create an event", "Apply for booth") are styled as simple text links with icons, which lacks sufficient prominence compared to the large section heading.
- **Selector:** `main > div:nth-of-type(1) > section:nth-of-type(4) > div:nth-of-type(2) > div:nth-of-type(1) > a`
The primary actions in the "Workspaces" section (e.g., "Create an event", "Apply for booth") are styled as simple text links with icons, which lacks sufficient prominence compared to the large section heading.

- **Severity:** Suggestion
- **Category:** Hierarchy

> Create an event

**Suggested rewrite:** Style these primary calls-to-action as buttons to increase their visibility and perceived importance.

**Element:**
```html
<a class="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 text-[11px] font-semibold text-[#E5DAC8] hover:text-white" href="/register" data-discover="true"><span>Create an eve…
```

---
- [View on page ↗](http://localhost:5173/)

why empty screen show on loading and scrolling

You are an expert front-end engineer. Below are 15 usability issues (Usability heuristics) found on a live web page. For each one, identify the root cause and propose a concrete, minimal code fix — HTML, CSS, ARIA or copy as appropriate — that stays consistent with the existing markup and keeps the page accessible. Work through them issue by issue, keeping the same numbering.

Page: Encore — Events, Exhibitions, Beyond
URL: http://localhost:5173/
Audit: Usability · Usability heuristics · 15 issues

---

## 1. The primary navigation bar (containing the logo, search, and main links) is positioned in the middle of the page (y=1610) rather than at the top. This violates fundamental web standards and forces users to hunt for global navigation.
- **Selector:** `#root > div > div > div:nth-of-type(2) > header > nav`
The primary navigation bar (containing the logo, search, and main links) is positioned in the middle of the page (y=1610) rather than at the top. This violates fundamental web standards and forces users to hunt for global navigation.

- **Severity:** Critical
- **Category:** Navigation

> EventsVenueExhibitorsAboutOur StoryHelp…

**Suggested rewrite:** Move the navigation bar to the top of the page and consider making it sticky for persistent access.

**Element:**
```html
<nav class="hidden items-center gap-1 md:flex"><a class="rounded-lg px-3.5 py-2 text-[13px] font-semibold text-white/75 transition-colors hover:bg-white/[0.06] hover:text-white" href="/events" data-d…
```

---
- [View on page ↗](http://localhost:5173/)

## 2. Body text is very small
- **Selector:** `section:nth-of-type(2) > div:nth-of-type(2) > div:nth-of-type(1) > div:nth-of-type(2) > div > span:nth-of-type(1)`
Text here is 9px. Body copy below ~12px is hard to read, especially on mobile.

- **Severity:** Major
- **Category:** Typography
- **Metric:** Font size 9px (min ~12px)

**Element:**
```html
<span class="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[9px] font-medium text-white/60">360° Panoramic Projections</span>
```

---
- [View on page ↗](http://localhost:5173/)

## 3. The "Your Next Experience Awaits" section is duplicated twice at the bottom of the page (starting at y=3655 and y=4148), which appears sloppy and redundant.
- **Selector:** `div:nth-of-type(1) > div:nth-of-type(3) > div > div:nth-of-type(4) > div:nth-of-type(1) > h3`
The "Your Next Experience Awaits" section is duplicated twice at the bottom of the page (starting at y=3655 and y=4148), which appears sloppy and redundant.

- **Severity:** Major
- **Category:** Consistency

> Your NextExperience Awaits

**Suggested rewrite:** Remove the second instance of this section.

**Element:**
```html
<h3 class="mt-3 font-display text-[18px] font-bold leading-tight text-white sm:text-[20px]">Your Next<br><span class="text-[#E5DAC8]">Experience</span> Awaits</h3>
```

---
- [View on page ↗](http://localhost:5173/)

## 4. No consistent type scale
Found 14 distinct font sizes (a tidy interface usually stays under 10). Too many suggests no shared system and a less cohesive feel.

- **Severity:** Minor
- **Category:** Consistency
- **Metric:** 14 distinct font sizes (aim 10 or fewer)

---
- [View on page ↗](http://localhost:5173/)

## 5. Too many text colours
Found 15 distinct text colours (a tidy interface usually stays under 12). Too many suggests no shared system and a less cohesive feel.

- **Severity:** Minor
- **Category:** Consistency
- **Metric:** 15 distinct text colours (aim 12 or fewer)

---
- [View on page ↗](http://localhost:5173/)

## 6. Body text is very small
- **Selector:** `div:nth-of-type(4) > div:nth-of-type(2) > div > div:nth-of-type(3) > div > span:nth-of-type(2)`
Text here is 10px. Body copy below ~12px is hard to read, especially on mobile.

- **Severity:** Minor
- **Category:** Typography
- **Metric:** Font size 10px (min ~12px)

**Element:**
```html
<span class="text-[10px] font-semibold text-white/60">Registration confirmed</span>
```

---
- [View on page ↗](http://localhost:5173/)

## 7. Long all-caps text
- **Selector:** `div:nth-of-type(2) > a > div > div:nth-of-type(1) > div:nth-of-type(3) > span`
Long runs of uppercase text are harder and slower to read than sentence case. Reserve all-caps for short labels.

- **Severity:** Minor
- **Category:** Typography
- **Metric:** 16 chars in all-caps

**Element:**
```html
<span class="text-[10px] font-semibold text-white/60">17 – 29 OCT 2026</span>
```

---
- [View on page ↗](http://localhost:5173/)

## 8. Body text is very small
- **Selector:** `div:nth-of-type(1) > section:nth-of-type(2) > div:nth-of-type(2) > div:nth-of-type(1) > div:nth-of-type(2) > p`
Text here is 11px. Body copy below ~12px is hard to read, especially on mobile.

- **Severity:** Minor
- **Category:** Typography
- **Metric:** Font size 11px (min ~12px)

**Element:**
```html
<p class="mt-1 flex items-center gap-1.5 text-[11px] text-white/50"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="…
```

---
- [View on page ↗](http://localhost:5173/)

## 9. Body text is very small
- **Selector:** `section:nth-of-type(2) > div:nth-of-type(2) > div:nth-of-type(1) > div:nth-of-type(2) > a > span`
Text here is 11px. Body copy below ~12px is hard to read, especially on mobile.

- **Severity:** Minor
- **Category:** Typography
- **Metric:** Font size 11px (min ~12px)

**Element:**
```html
<span>Take 3D Virtual Walkthrough</span>
```

---
- [View on page ↗](http://localhost:5173/)

## 10. Body text is very small
- **Selector:** `section:nth-of-type(4) > div:nth-of-type(2) > div:nth-of-type(1) > div > ul > li:nth-of-type(3)`
Text here is 10px. Body copy below ~12px is hard to read, especially on mobile.

- **Severity:** Minor
- **Category:** Typography
- **Metric:** Font size 10px (min ~12px)

**Element:**
```html
<li class="flex items-center gap-1.5 text-[10px] text-white/70"><span class="h-1 w-1 rounded-full bg-[#E5DAC8]"></span>Live Broadcast Feeds</li>
```

---
- [View on page ↗](http://localhost:5173/)

## 11. Body text is very small
- **Selector:** `main > div:nth-of-type(1) > section:nth-of-type(5) > div > div:nth-of-type(1) > p:nth-of-type(3)`
Text here is 10px. Body copy below ~12px is hard to read, especially on mobile.

- **Severity:** Minor
- **Category:** Typography
- **Metric:** Font size 10px (min ~12px)

**Element:**
```html
<p class="mt-0.5 text-[10px] text-white/40">Across 24 countries worldwide</p>
```

---
- [View on page ↗](http://localhost:5173/)

## 12. The "Upcoming Events" section features a single large card aligned to the left, leaving nearly half the horizontal viewport as empty dead space.
- **Selector:** `div:nth-of-type(2) > div > main > div:nth-of-type(1) > div:nth-of-type(2) > a`
The "Upcoming Events" section features a single large card aligned to the left, leaving nearly half the horizontal viewport as empty dead space.

- **Severity:** Minor
- **Category:** Spacing & alignment

> UpcomingTrade ShowENC#22C42617 – 29 OCT…

**Suggested rewrite:** Center the card within the section or use a layout that better accommodates a single item.

**Element:**
```html
<a class="group block" href="/events/6ad269c9373ba8127b22c426" data-discover="true"><div class="overflow-hidden rounded-2xl border border-white/[0.06] bg-[var(--color-deep-teal)] transition-all hover…
```

---
- [View on page ↗](http://localhost:5173/)

## 13. The speaker grid has an excessively wide horizontal gap between the two columns, which weakens the visual relationship between the items in the section.
- **Selector:** `main > div:nth-of-type(1) > section:nth-of-type(3) > div:nth-of-type(1) > div > h2`
The speaker grid has an excessively wide horizontal gap between the two columns, which weakens the visual relationship between the items in the section.

- **Severity:** Minor
- **Category:** Spacing & alignment

> Featured Keynote Speakers

**Suggested rewrite:** Reduce the column gap or the overall container width for this section to improve grouping.

**Element:**
```html
<h2 class="font-display text-[18px] font-bold text-white">Featured Keynote Speakers</h2>
```

---
- [View on page ↗](http://localhost:5173/)

## 14. The search input and utility icons are pushed to the far right of the navigation bar, creating a disjointed layout with a large gap between them and the primary navigation links.
- **Selector:** `div > div:nth-of-type(2) > header > div:nth-of-type(2) > div > input`
The search input and utility icons are pushed to the far right of the navigation bar, creating a disjointed layout with a large gap between them and the primary navigation links.

- **Severity:** Minor
- **Category:** Spacing & alignment

> 

**Suggested rewrite:** Adjust the spacing or alignment within the navigation bar to create a more balanced and cohesive layout.

**Element:**
```html
<input placeholder="Search events, venues, exhibitors..." class="w-40 bg-transparent text-xs text-white/80 placeholder:text-white/30 focus:outline-none lg:w-56" type="text">
```

---
- [View on page ↗](http://localhost:5173/)

## 15. The primary actions in the "Workspaces" section (e.g., "Create an event", "Apply for booth") are styled as simple text links with icons, which lacks sufficient prominence compared to the large section heading.
- **Selector:** `main > div:nth-of-type(1) > section:nth-of-type(4) > div:nth-of-type(2) > div:nth-of-type(1) > a`
The primary actions in the "Workspaces" section (e.g., "Create an event", "Apply for booth") are styled as simple text links with icons, which lacks sufficient prominence compared to the large section heading.

- **Severity:** Suggestion
- **Category:** Hierarchy

> Create an event

**Suggested rewrite:** Style these primary calls-to-action as buttons to increase their visibility and perceived importance.

**Element:**
```html
<a class="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 text-[11px] font-semibold text-[#E5DAC8] hover:text-white" href="/register" data-discover="true"><span>Create an eve…
```

---
- [View on page ↗](http://localhost:5173/)



implement rate limiting in login attempt bhi 3 hi ho and otp  aur also add otp for login verification and 6 digits otp will sends to emails address directly register and also if 3 attemept fails temporary 15 locked account and only 3 attempts are valid in minute only if attempt is 2 in 1 min and  other 1 in another minute still counts 3 attempts and add validations and animation proper and validate code of otp through backend and shake and sucess animation for otp and login register form shake and sucess animations add to it

do gthe remain and verify all features working and funxtionality of complete project  exhibitor payemnt flow same as attende it also redirect to public ticket page for PYEMNT also it works for booth payemnt abki amount aur dusri chizen panels e fetch ho is page pe aur baki proepr working ho full project end ma unit test conduct of whole project also ye modal hide ho rah aur print animationa ur tear animation not working shwo with animations No booths assigned yet

Once an organizer approves your application with a booth, it will show up here. booth cancel option bhi ho like pass cancel and also booth doesnt fetch their fix it and also http://localhost:5173/organizer/schedule   validation failed ho raha ur jab satrt date ma today select kia tu past date error fix it aur image url overflow  fix it and also fix the calender ui premium kro for every form where needs aur their calender icon overflow fix it also in input forms of date related fix it calender ui refernce bas isse meri them ma update kro in my forms where needed look the ui mark available button fix it alsoa dd category to category dropdown of booths and validate booth craete and edit page also add shake animation and sucess animations as well do the remaining also reminder email of cart isnt arrives
text flip animation isnt working in this para 