# Database Setup Guide

## Current Status

**PostgreSQL 16** is installed and running on your system at `localhost:5432`.

However, the Knowledge-Board database and user need to be created before running Prisma migrations.

---

## Setup Required (Manual Step - Requires Sudo)

### Option 1: Use Local PostgreSQL (Recommended - Faster)

Since PostgreSQL is already running locally, create the database and user manually:

```bash
# Connect to PostgreSQL as superuser
# You may need to provide your system password
sudo -u postgres psql

# Inside psql, run these commands:
CREATE USER kb_user WITH PASSWORD 'kb_password_dev';
CREATE DATABASE knowledge_board OWNER kb_user;
GRANT ALL PRIVILEGES ON DATABASE knowledge_board TO kb_user;

# Grant schema privileges (PostgreSQL 15+)
\c knowledge_board
GRANT ALL ON SCHEMA public TO kb_user;

# Exit psql
\q
```

### Option 2: Use Docker PostgreSQL (Alternative)

If you prefer isolated containers, stop the local PostgreSQL and use Docker:

```bash
# Stop local PostgreSQL
sudo systemctl stop postgresql

# Stop local Redis (port conflict)
sudo systemctl stop redis

# Start Docker services
docker compose up -d postgres redis
```

**Note**: Docker Compose shows port conflicts because PostgreSQL (5432) and Redis (6379) are already running locally.

---

## After Database Creation

Once the database is created (using either option), continue with:

```bash
# 1. Run Prisma migrations
cd backend
npx prisma migrate dev --name init

# 2. Verify database connection
npx prisma studio  # Opens GUI at http://localhost:5555

# 3. Run health check test (TDD)
npm test

# Expected output:
# ✓ backend/src/tests/unit/health.test.ts (3)
#   ✓ Health Check Endpoints (3)
#     ✓ GET /api/health returns 200 with database connected
#     ✓ GET / returns service info
#     ✓ returns 404 for unknown endpoints
```

---

## Verification Checklist

After setup, verify:

- [ ] Database `knowledge_board` exists
- [ ] User `kb_user` exists with correct password
- [ ] Can connect: `psql -h localhost -U kb_user -d knowledge_board` (password: `kb_password_dev`)
- [ ] Prisma migrations completed successfully
- [ ] Health check test passes: `npm test`
- [ ] Prisma Studio can connect: `npx prisma studio`

---

## Troubleshooting

### "password authentication failed for user kb_user"

- **Cause**: User doesn't exist or password is wrong
- **Fix**: Run the `CREATE USER` command in Option 1

### "database knowledge_board does not exist"

- **Cause**: Database not created
- **Fix**: Run the `CREATE DATABASE` command in Option 1

### "permission denied for schema public"

- **Cause**: PostgreSQL 15+ requires explicit schema grants
- **Fix**: Run the `GRANT ALL ON SCHEMA public TO kb_user;` command

### Docker port conflicts

- **Cause**: Local PostgreSQL/Redis already running
- **Fix**: Use Option 1 (local setup) OR stop local services and use Docker (Option 2)

---

## Current Environment

- **PostgreSQL**: 16 (running at localhost:5432)
- **Redis**: 7 (running at localhost:6379)
- **Backend**: Dependencies installed (371 packages)
- **Prisma Schema**: v3.0 complete (14 models including Memory Agent)
- **Test**: Health check written, waiting for database

---

## Next Steps After Database Setup

1. ✅ Database created (Option 1 or 2)
2. ✅ Prisma migrations applied
3. ✅ Health check test passes
4. ⏩ Initialize frontend (TanStack Start)
5. ⏩ Move to Week 1 Days 3-4 (Tool Registry + Professor Agent)

---

## Contact

If you encounter issues, check:
- PostgreSQL logs: `sudo journalctl -u postgresql -n 50`
- Prisma connection: Verify `DATABASE_URL` in `.env` matches your setup
- Port availability: `ss -tulpn | grep -E ':(5432|6379)'`
