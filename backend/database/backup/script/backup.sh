#!/bin/bash

set -euo pipefail

# Lokasi root backend
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"

BACKUP_DIR="$PROJECT_DIR/database/backup"

DATE=$(date +"%Y%m%d_%H%M%S")

mkdir -p "$BACKUP_DIR/full"
mkdir -p "$BACKUP_DIR/logs"

FILE="$BACKUP_DIR/full/renthouse_$DATE.sql"
LOG="$BACKUP_DIR/logs/backup.log"

START=$(date +%s)

echo "Memulai backup: $DATE" | tee -a "$LOG"

# Full backup
mysqldump \
    --login-path=renthouse-backup \
    --single-transaction \
    --source-data=2 \
    --routines \
    --triggers \
    --events \
    renthouse_db > "$FILE"

END=$(date +%s)
DURATION=$((END - START))

SIZE=$(du -h "$FILE" | cut -f1)

echo "Backup berhasil" | tee -a "$LOG"
echo "File: $FILE" | tee -a "$LOG"
echo "Ukuran: $SIZE" | tee -a "$LOG"
echo "Durasi: $DURATION detik" | tee -a "$LOG"

# Hapus backup lebih dari 7 hari
find "$BACKUP_DIR/full" \
    -type f -name "*.sql" -mtime +7 -delete

echo "Backup selesai: $DATE"
echo "Ukuran: $SIZE"
echo "Durasi: $DURATION detik"