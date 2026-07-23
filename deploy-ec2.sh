#!/usr/bin/env bash
set -euo pipefail

# ──────────────────────────────────────────────
# CONFIGURATION — edit these for your environment
# ──────────────────────────────────────────────
AWS_REGION="eu-west-3"
ACCOUNT_ID="123456789012"
REPO_NAME="programease/website"
IMAGE_TAG="latest"
CONTAINER_NAME="programease"
HOST_PORT="80"
CONTAINER_PORT="80"
# ──────────────────────────────────────────────

IMAGE_URI="${ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${REPO_NAME}:${IMAGE_TAG}"

echo "==> Logging in to ECR…"
aws ecr get-login-password --region "$AWS_REGION" \
  | docker login --username AWS --password-stdin "${ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"

echo "==> Pulling ${IMAGE_URI} …"
docker pull "$IMAGE_URI"

echo "==> Stopping & removing old container…"
docker stop "$CONTAINER_NAME" 2>/dev/null || true
docker rm "$CONTAINER_NAME" 2>/dev/null || true

echo "==> Starting container…"
docker run -d \
  --name "$CONTAINER_NAME" \
  --restart on-failure \
  -p "${HOST_PORT}:${CONTAINER_PORT}" \
  "$IMAGE_URI"

echo "==> Done."
docker ps --filter name="$CONTAINER_NAME"
