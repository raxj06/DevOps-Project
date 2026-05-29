# AI Context for ibl-demo-app

## Project Overview
- **Purpose**: Minimal, production-grade Node.js backend using Express and PostgreSQL. Configuration is strictly read from system environment variables to support a zero-trust DevOps architecture.
- **Tech Stack**: Node.js, Express, pg (node-postgres), dotenv (development mode only).
- **Architecture**: A simple MVC-like Express application separating database configurations and API routes.

## Current State
- **Version**: 0.1.0
- **Status**: In Development
- **Last Updated**: 2026-05-29

## File Structure
```
d:/DevOps/Projects/ibl-demo-app/
├── src/
│   ├── config/
│   │   └── db.js
│   └── app.js
├── AI_CONTEXT.md
├── CHANGELOG.md
└── package.json
```

## Key Components
### Database Pool & Initialization
- **Location**: [db.js](file:///d:/DevOps/Projects/ibl-demo-app/src/config/db.js)
- **Purpose**: Manages the PostgreSQL connection pool using environment variables. Gracefully tests connection at startup and configures the `loans` table.
- **Dependencies**: `pg`

### Express App & Routes
- **Location**: [app.js](file:///d:/DevOps/Projects/ibl-demo-app/src/app.js)
- **Purpose**: Configures Express, declares API endpoints (`GET /api/v1/health`, `POST /api/v1/loans`, `GET /api/v1/loans`), and registers global error handlers.
- **Dependencies**: `express`

## Configuration
- **Environment Variables**:
  - `PORT`: Port for Express server to listen on (defaults to `3000`).
  - `NODE_ENV`: Execution environment (e.g., `development`, `production`).
  - `DB_HOST`: Host address of the PostgreSQL database.
  - `DB_USER`: Database username.
  - `DB_PASSWORD`: Database password.
  - `DB_NAME`: Database name.
  - `DB_PORT`: Database connection port (defaults to `5432`).

## Known Issues
- Graceful degradation: If the database is unreachable on server startup, the thread will not crash, but database endpoints will return a `503 Service Unavailable` status and health checks will report a degraded status.

## Future Improvements
- Integrate database migration tool (e.g., `db-migrate` or `knex`).
- Add comprehensive logging framework (e.g., `winston` or `pino`).
