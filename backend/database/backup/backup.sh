#!/bin/bash
set -euo pipefail

BASE=/home/junaexe/backup-renthouse
FULL=$BASE/full
BINLOG=$BASE/binlog
LOG=$BASE/backup.log
KEEP_DAYS=14
TS=$(date +%F_%H%M%S)

mkdir -p "$FULL" "$BINLOG"

case "${1:-}" in
  full)
    START=$(date +%s)
    mysqldump --single-transaction --routines --triggers \
      --flush-logs --source-data=2 --databases renthouse_db \
      | gzip > "$FULL/renthouse_full_$TS.sql.gz"
    find "$FULL" -name '*.sql.gz' -mtime +$KEEP_DAYS -delete
    echo "$TS full OK $(( $(date +%s) - START ))s" >> "$LOG"
    ;;
  binlog)
    mysql -e "FLUSH BINARY LOGS;"
    cp -u /var/lib/mysql/binlog.0* "$BINLOG"/
    echo "$TS binlog OK" >> "$LOG"
    ;;
  *)
    echo "Pemakaian: $0 full|binlog"; exit 1 ;;
esac