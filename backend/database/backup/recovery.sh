#!/bin/bash

set -Eeuo pipefail

BACKUP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/files"
LOG_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/logs"

mkdir -p "$LOG_DIR"

LOG_FILE="$LOG_DIR/recovery.log"

BACKUP_FILE="${1:-}"

if [[ -z "$BACKUP_FILE" ]]; then
    echo "Usage: ./recovery.sh <backup_filename>"
    exit 1
fi

if [[ "$BACKUP_FILE" == */* || "$BACKUP_FILE" != *.sql ]]; then
    echo "Invalid backup filename."
    exit 1
fi

BACKUP_PATH="$BACKUP_DIR/$BACKUP_FILE"

if [[ ! -f "$BACKUP_PATH" || ! -s "$BACKUP_PATH" ]]; then
    echo "Backup file not found or empty."
    exit 1
fi

: "${DB_HOST:?DB_HOST is required}"
: "${DB_USER:?DB_USER is required}"
: "${DB_PASSWORD:?DB_PASSWORD is required}"
: "${DB_NAME:?DB_NAME is required}"

: "${DB_PORT:=3306}"

echo "WARNING: This will restore data into database: $DB_NAME"
read -r -p "Continue? Type RESTORE to confirm: " CONFIRM

if [[ "$CONFIRM" != "RESTORE" ]]; then
    echo "Recovery cancelled."
    exit 0
fi

echo "[$(date '+%Y-%m-%d %H:%M:%S')] Starting recovery: $BACKUP_FILE" >> "$LOG_FILE"

if mysql 
    --host="$DB_HOST" 
    --port="$DB_PORT" 
    --user="$DB_USER" 
    --password="$DB_PASSWORD" 
    "$DB_NAME" < "$BACKUP_PATH"; then

    echo "[$(date '+%Y-%m-%d %H:%M:%S')] SUCCESS: $BACKUP_FILE" >> "$LOG_FILE"
    echo "Recovery completed."
else
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] FAILED: $BACKUP_FILE" >> "$LOG_FILE"
    echo "Recovery failed."
    exit 1
fi