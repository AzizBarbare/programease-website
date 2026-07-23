#!/usr/bin/env bash
set -euo pipefail

# ──────────────────────────────────────────────
# CONFIGURATION — edit these for your environment
# ──────────────────────────────────────────────
AWS_REGION="ca-central-1"
ACCOUNT_ID="492285189803"
REPO_NAME="programease/website"
IMAGE_TAG="latest"
DOCKERFILE="Dockerfile"
PLATFORM="linux/amd64"
# ──────────────────────────────────────────────

IMAGE_URI="${ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${REPO_NAME}"

echo "==> Logging in to ECR…"
aws ecr get-login-password --region "$AWS_REGION" \
| docker login --username AWS --password-stdin "$IMAGE_URI"

echo "==> Building image for ${PLATFORM}…"
docker build \
--platform "$PLATFORM" \
-f "$DOCKERFILE" \
-t "${REPO_NAME}:${IMAGE_TAG}" \
.

echo "==> Tagging image…"
docker tag "${REPO_NAME}:${IMAGE_TAG}" "${IMAGE_URI}:${IMAGE_TAG}"

echo "==> Pushing image…"
docker push "${IMAGE_URI}:${IMAGE_TAG}"

echo "==> Done! Image pushed to:"
echo "    ${IMAGE_URI}:${IMAGE_TAG}"
