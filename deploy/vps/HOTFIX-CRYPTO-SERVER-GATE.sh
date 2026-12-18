#!/usr/bin/env bash
# Alias → HOTFIX-FORGE-SHELLS-AUTH.sh (crypto + shells Premium).
#   curl -fsSL https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/HOTFIX-CRYPTO-SERVER-GATE.sh | bash

set -euo pipefail
SHA="${SHA:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
bash <(curl -fsSL "${RAW}/deploy/vps/HOTFIX-FORGE-SHELLS-AUTH.sh")

