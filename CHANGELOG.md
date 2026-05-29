# Changelog

All notable changes to this project will be documented in this file.

Format: [Date] - [Version] - [Type]

---

## [0.1.0] - 2026-05-29

### Added
- Project initialization and zero-trust configuration setup.
- Implemented database client pooling in [db.js](file:///d:/DevOps/Projects/ibl-demo-app/src/config/db.js) with startup connection validation and automatic `loans` table creation.
- Implemented Express bootstrapping in [app.js](file:///d:/DevOps/Projects/ibl-demo-app/src/app.js) with input validations and robust exception handling.
- Implemented `GET /api/v1/health` (supporting load balancers with DB health checks).
- Implemented `POST /api/v1/loans` (record insertion and validation).
- Implemented `GET /api/v1/loans` (sorting records newest first).
- Setup development utilities: `.gitignore`, `.env.example`, and package scripts.
- Documented project architecture and testing results in `AI_CONTEXT.md` and `walkthrough.md`.
