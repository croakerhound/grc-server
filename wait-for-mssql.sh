#!/bin/bash

echo "Waiting for MSSQL to be ready..."

# Try connecting until successful
until /opt/mssql-tools/bin/sqlcmd -S mssql -U sa -P $DB_PWD -Q "SELECT 1" > /dev/null 2>&1; do
  sleep 2
done

echo "MSSQL is up. Checking if database exists..."

# Wait until database is created by init scripts
until /opt/mssql-tools/bin/sqlcmd -S mssql -U sa -P $DB_PWD -Q "SELECT name FROM sys.databases WHERE name='bdogrc'" | grep -q bdogrc; do
  echo "Waiting for database bdogrc to be created..."
  sleep 2
done

echo "Database ready. Starting Node app..."
npm run dev
