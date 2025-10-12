#!/bin/bash

# Build the contract
soroban contract build

# Deploy to testnet (replace <your-secret-key> with actual key)
soroban contract deploy \
  --wasm target/wasm32-unknown-unknown/release/nusapay_soroban.wasm \
  --source <your-secret-key> \
  --network testnet

# Note: After deployment, note the contract ID and use it to initialize
# soroban contract invoke \
#   --id <contract-id> \
#   --source <your-secret-key> \
#   --network testnet \
#   -- \
#   initialize \
#   --admin <admin-address>
