# Example Entries

Real-world examples for each memory file.

---

## Bug Entry (bugs.md)

```markdown
### 2025-01-21 - API timeout on first request
- **Problem**: Cold start requests timing out after 30s
- **Cause**: Database connection pool not initialized on startup
- **Fix**: Added warmup call in application startup hook
- **Commit**: a1b2c3d

### 2025-01-18 - Tests failing in CI but passing locally
- **Problem**: Integration tests pass locally, fail in GitHub Actions
- **Cause**: Tests assumed timezone was Europe/Berlin, CI uses UTC
- **Fix**: Explicitly set TZ=UTC in test setup and fixed date comparisons
- **Commit**: e4f5g6h
```

---

## Decision Entry (decisions.md)

```markdown
### DEC-004: PostgreSQL over MongoDB (2025-01-21)
**Why**: Need relational queries for reporting features, current NoSQL struggles with joins

**Choice**: PostgreSQL 15 via managed cloud service

**Rejected**:
- MongoDB (no native joins, would need application-level aggregation)
- MySQL (team has no experience, PostgreSQL has better JSON support)
- SQLite (not suitable for production multi-instance deployment)

**Impact**:
- Can leverage existing SQLAlchemy knowledge
- Need to set up migrations with Alembic
- Reporting queries will be much simpler

### DEC-005: Monorepo structure (2025-01-15)
**Why**: Three services share common code, separate repos causing sync issues

**Choice**: pnpm workspaces monorepo

**Rejected**:
- npm workspaces (slower, less disk efficient)
- Lerna (deprecated maintenance mode)
- Keep separate repos (root cause of current problems)

**Impact**:
- Shared packages in packages/ directory
- Single PR for cross-cutting changes
- CI needs update for selective builds
```

---

## Key Facts Entry (key_facts.md)

```markdown
## Project

- **Name**: order-service
- **Description**: Handles order processing and inventory management
- **Main Branch**: main
- **Language/Framework**: TypeScript / NestJS

## Build & Test

- **Install**: `pnpm install`
- **Build**: `pnpm build`
- **Test**: `pnpm test`
- **Lint**: `pnpm lint`

## Local Development

- **Server Port**: 3000
- **Database Port**: 5432
- **Start Command**: `pnpm dev`

## Key Paths

- **Entry Point**: src/main.ts
- **Config Files**: src/config/, .env.example
- **Tests**: src/**/*.spec.ts

## Links

- **Repository**: https://github.com/org/order-service
- **Documentation**: https://wiki.org/order-service
- **CI/CD**: https://github.com/org/order-service/actions
```

---

## Work History Entry (issues.md)

```markdown
### 2025-01-21 - PROJ-892: User export feature
- **Status**: Done
- **Link**: https://jira.example.com/PROJ-892
- **Commit**: b2c3d4e
- **Notes**: Added CSV download endpoint, paginated for datasets >10k rows

### 2025-01-19 - PROJ-887: Fix authentication redirect loop
- **Status**: Done
- **Link**: https://jira.example.com/PROJ-887
- **Commit**: f5g6h7i
- **Notes**: Root cause was missing SameSite cookie attribute for cross-origin requests
```

---

## Context Entry (context.md)

```markdown
## Current Focus

Implementing rate limiting for public API endpoints (PROJ-901)

## Pending Tasks

- [x] Research rate limiting libraries
- [x] Add Redis for distributed counting
- [ ] Implement sliding window algorithm
- [ ] Add rate limit headers to responses
- [ ] Write integration tests

## Blockers

- Redis connection pooling needs review - seeing occasional timeouts under load
- Need to decide on rate limit values with product team

## Recent Changes

- Added `@nestjs/throttler` package
- Created RateLimitGuard in src/guards/
- Updated docker-compose with Redis service

## Next Steps

1. Finish implementing sliding window in `RateLimitService`
2. Add `X-RateLimit-*` headers to responses
3. Run load test to verify Redis connection stability
4. Update API docs with rate limit information

## Notes

- Product wants 100 req/min for free tier, 1000 for paid
- Consider using Redis Cluster for production (single instance for now)
```
