#!/bin/bash

set -Eeuo pipefail

BACKUP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/files"
LOG_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/logs"

mkdir -p "$BACKUP_DIR" "$LOG_DIR"

TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
FILE_NAME="renthouse_${TIMESTAMP}.sql"
BACKUP_FILE="$BACKUP_DIR/$FILE_NAME"
LOG_FILE="$LOG_DIR/backup.log"

log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

if [[ -z "${DB_HOST:-}" || -z "${DB_USER:-}" || -z "${DB_NAME:-}" ]]; then
    log "ERROR: Database environment variables are incomplete."
    exit 1
fi

: "${DB_PORT:=3306}"
: "${DB_PASSWORD:?DB_PASSWORD is required}"

log "Starting backup: $FILE_NAME"

if mysqldump \
    --host="$DB_HOST" \
    --port="$DB_PORT" \
    --user="$DB_USER" \
    --password="$DB_PASSWORD" \
    --single-transaction \
    --routines \
    --triggers \
    --no-tablespaces \
    "$DB_NAME" > "$BACKUP_FILE"; then
	
    FILE_SIZE=$(stat -c%s "$BACKUP_FILE")

    if [[ "$FILE_SIZE" -gt 0 ]]; then
        log "SUCCESS: $FILE_NAME ($FILE_SIZE bytes)"
    else
        rm -f "$BACKUP_FILE"
        log "ERROR: Backup file is empty."
        exit 1
    fi
else
    rm -f "$BACKUP_FILE"
    log "ERROR: Backup failed."
    exit 1
fi