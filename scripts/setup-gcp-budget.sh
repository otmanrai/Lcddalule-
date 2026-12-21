#!/usr/bin/env bash
# Creates a monthly Google Cloud Budget alert for the LCD DALULE project.
# Budget alerts notify you by email (to Billing Account Admins/Users by default)
# at 50%, 90% and 100% of the budget.
#
# A GCP budget is an ALERT, not a hard cap. Combine it with the guardrails in
# BUDGET_ALERTS.md.
#
# Usage:
#   export BILLING_ACCOUNT="012345-6789AB-CDEF01"   # gcloud billing accounts list
#   bash scripts/setup-gcp-budget.sh
#
# Optional env vars:
#   BUDGET_AMOUNT   default: 10USD
#   PROJECT_ID      default: gen-lang-client-0330270789
#   BUDGET_NAME     default: LCD DALULE monthly budget
#
# Requires: gcloud CLI + permissions to create budgets on the billing account
# (roles/billing.admin or roles/billing.costsManager).
set -euo pipefail

BILLING_ACCOUNT="${1:-${BILLING_ACCOUNT:-}}"
BUDGET_AMOUNT="${2:-${BUDGET_AMOUNT:-10USD}}"
PROJECT_ID="${PROJECT_ID:-gen-lang-client-0330270789}"
BUDGET_NAME="${BUDGET_NAME:-LCD DALULE monthly budget}"

if [ -z "${BILLING_ACCOUNT}" ]; then
  echo "Error: BILLING_ACCOUNT is required."
  echo "Find it with: gcloud billing accounts list"
  echo "Then run:     BILLING_ACCOUNT=XXXXXX-XXXXXX-XXXXXX bash scripts/setup-gcp-budget.sh"
  exit 1
fi

if ! command -v gcloud >/dev/null 2>&1; then
  echo "Error: gcloud is not installed. Run this script in Cloud Shell or install the Google Cloud CLI."
  exit 1
fi

echo "Creating budget: ${BUDGET_AMOUNT} / month for project ${PROJECT_ID}"
echo "Alert thresholds: 50%, 90%, 100% (actual spend)"

gcloud billing budgets create \
  --billing-account="${BILLING_ACCOUNT}" \
  --display-name="${BUDGET_NAME}" \
  --budget-amount="${BUDGET_AMOUNT}" \
  --calendar-period=month \
  --filter-projects="projects/${PROJECT_ID}" \
  --threshold-rule=percent=0.5 \
  --threshold-rule=percent=0.9 \
  --threshold-rule=percent=1.0

echo
echo "Budget created. List budgets with:"
echo "  gcloud billing budgets list --billing-account=${BILLING_ACCOUNT}"
echo
echo "IMPORTANT:"
echo "- By default alerts go to Billing Account Admins/Users. Verify recipients in Billing > Budgets & alerts."
echo "- Budgets are alerts, not a hard cap. See BUDGET_ALERTS.md for real spend guardrails."
echo "- DeepSeek API usage is billed separately (not in Google Cloud). Monitor it in platform.deepseek.com."
