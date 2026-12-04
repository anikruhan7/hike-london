#!/usr/bin/env bash
set -euo pipefail

# Hike London — PostgreSQL Database Backup Utility
# Saves a timestamped full SQL dump of hike_london_db inside ./backups/

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKUP_DIR="${ROOT_DIR}/backups"
TIMESTAMP="$(date +"%Y%m%d_%H%M%S")"
OUT_FILE="${BACKUP_DIR}/hike_london_db_${TIMESTAMP}.sql"

mkdir -p "$BACKUP_DIR"

echo "Backing up PostgreSQL database 'hike_london_db'..."
pg_dump -h localhost -p 5432 -U postgres -d hike_london_db --clean --if-exists --no-owner --no-privileges -f "$OUT_FILE"
cp "$OUT_FILE" "${BACKUP_DIR}/hike_london_db_latest.sql"

echo "✓ Backup saved to:"
echo "  - ${OUT_FILE}"
echo "  - ${BACKUP_DIR}/hike_london_db_latest.sql"
