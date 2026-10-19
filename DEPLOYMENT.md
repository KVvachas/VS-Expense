# VS Expense Manager — Production Deployment Guide

> © 2026 VSFreedomSolutions. All rights reserved.  
> Support: [vsfreedomsolution@gmail.com](mailto:vsfreedomsolution@gmail.com)

---

## Overview

VS Expense Manager is a universal shared-living & room expense management platform.  
The system consists of three main components:

| Component | Technology | Port |
|-----------|-----------|------|
| **Frontend** | React + Vite → Nginx | 80 / 443 |
| **Backend API** | Spring Boot 3 + Java 25 | 8080 (internal) |
| **Database** | PostgreSQL 16 | 5432 (internal) |

---

## Pre-Deployment Checklist

- [ ] PostgreSQL database provisioned (Supabase / Railway / self-hosted)
- [ ] Strong passwords generated for all secrets
- [ ] Domain / subdomain DNS pointing to your server
- [ ] SSL certificate ready (Let's Encrypt / Cloudflare)
- [ ] `.env` file created from `.env.example` and **never** committed to git

---

## Step 1 — Prepare Environment Variables

```bash
# Copy the template
cp .env.example .env

# Open and fill in EVERY value
nano .env
```

### Generating a Secure JWT Secret

```bash
# Requires OpenSSL (available on Linux/Mac/WSL)
openssl rand -hex 32
# Paste the 64-char output as JWT_SECRET in your .env
```

### Required Variables (no production defaults)

| Variable | Description |
|----------|-------------|
| `POSTGRES_PASSWORD` | PostgreSQL password |
| `SPRING_DATASOURCE_PASSWORD` | Same password for JDBC |
| `JWT_SECRET` | 64-char hex string (min 256-bit) |
| `ADMIN_USERNAME` | First-login admin username |
| `ADMIN_PASSWORD` | Strong first-login admin password |
| `CORS_ALLOWED_ORIGINS` | Your domain(s), e.g. `https://expense.yourdomain.com` |

---

## Step 2 — Deploy with Docker Compose

```bash
# Build & start all containers
docker compose --env-file .env up -d --build

# View logs
docker compose logs -f backend
docker compose logs -f frontend

# Check status
docker compose ps
```

The frontend is accessible at `http://your-server-ip` (port 80).

---

## Step 3 — Connect to External PostgreSQL (Supabase / Railway)

If using a managed database, skip the local Postgres service and set:

```env
SPRING_DATASOURCE_URL=jdbc:postgresql://YOUR_DB_HOST:5432/vs_expense_db?sslmode=require
SPRING_DATASOURCE_USERNAME=your_db_user
SPRING_DATASOURCE_PASSWORD=your_db_password
```

Then comment out the `postgres:` service block in `docker-compose.yml`.

---

## Step 4 — SSL / HTTPS (Recommended)

Use a reverse proxy (Caddy, Nginx, Cloudflare Tunnel) in front of the frontend.

### Option A — Cloudflare Tunnel (Easiest, free)

1. Install `cloudflared` on your server.
2. Point a tunnel to `http://localhost:80`.
3. Enable "Full (strict)" SSL in Cloudflare dashboard.

### Option B — Caddy Reverse Proxy

```caddyfile
expense.yourdomain.com {
    reverse_proxy localhost:80
}
```

---

## Step 5 — After First Startup

1. Login with `ADMIN_USERNAME` / `ADMIN_PASSWORD` from your `.env`.
2. **Change the admin password immediately** via Settings → Account.
3. Add your properties: Houses → Add House.
4. Add rooms and members.

---

## Security Status

| What | Status |
|------|--------|
| H2 Console | Disabled in prod profile |
| Swagger UI | Disabled in prod profile |
| Seed / Reset API (`/api/seed/**`) | Not registered (dev profile only) |
| Stack traces in API errors | Suppressed |
| Default credentials | None — env vars required |
| PostgreSQL port | Localhost-only (127.0.0.1:5432) |
| X-Frame-Options | DENY |
| X-Content-Type-Options | nosniff |

---

## Updating the Application

```bash
git pull origin main
docker compose --env-file .env up -d --build
# Flyway runs database migrations automatically on startup
```

---

## Backup & Restore

### Export via Admin UI
Settings → Backup & Export → **Export JSON**

### Database dump
```bash
docker exec vs-expense-postgres \
  pg_dump -U vsexpense vs_expense_db > backup_$(date +%Y%m%d).sql
```

### Restore
```bash
cat backup_20260101.sql | \
  docker exec -i vs-expense-postgres \
  psql -U vsexpense vs_expense_db
```

---

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Backend won't start — "JWT_SECRET is required" | Set `JWT_SECRET` in `.env` |
| Backend won't start — "ADMIN_USERNAME is required" | Set `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `.env` |
| Database connection refused | Check `SPRING_DATASOURCE_URL` and Postgres status |
| CORS errors in browser | Add your domain to `CORS_ALLOWED_ORIGINS` |
| 403 on login page | Check nginx.conf / reverse proxy config |

---

## Support

**VSFreedomSolutions** — vsfreedomsolution@gmail.com
