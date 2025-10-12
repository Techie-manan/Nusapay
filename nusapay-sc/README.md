## Soroban

**Soroban is a smart contracts platform built on Stellar.**

Soroban consists of:

-   **soroban-cli**: Command-line interface for building, testing, and deploying Soroban contracts.
-   **soroban-sdk**: Rust SDK for writing Soroban contracts.
-   **soroban-env**: Runtime environment for Soroban contracts.

## Documentation

https://soroban.stellar.org/

## Usage

### Build

```shell
$ soroban contract build
```

### Test

```shell
$ cargo test
```

### Deploy to Testnet

```shell
$ soroban contract deploy \
  --wasm target/wasm32-unknown-unknown/release/nusapay_soroban.wasm \
  --source <your-secret-key> \
  --network testnet
```

### Invoke Contract

```shell
$ soroban contract invoke \
  --id <contract-id> \
  --source <your-secret-key> \
  --network testnet \
  -- \
  initialize \
  --admin <admin-address>
```

### Help

```shell
$ soroban --help
```
