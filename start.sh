#!/usr/bin/env bash
set -e

echo "[DARK ZONE] one-shot setup..."
echo "[1/3] dependencies..."
npm install --no-audit --no-fund

echo "[2/3] deploying slash commands..."
node deploy-commands.js || echo "[warn] deploy failed - continuing..."

echo "[3/3] starting bot..."
node index.js