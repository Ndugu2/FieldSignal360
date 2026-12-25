# Docker Configurations

- **PostgreSQL 16 (Recommended for new dev):**
  ```bash
  docker compose -f docker/docker-compose.postgres.yml up -d
  ```
  Automatically loads `database/schema.postgres.sql` and `database/seed.postgres.sql` on first boot.
  Default `DATABASE_URL`:
  ```env
  DATABASE_URL=postgresql://fieldsignal:fieldsignal123@localhost:5432/fieldsignal360
  ```

- **Full Web + MySQL 8.4 Stack (root `docker-compose.yml`):**
  ```bash
  docker compose up --build
  ```
  Uses the root `Dockerfile` and `database/schema.sql`.
