# Token Swap Quote (DeFi Prototype — Subject 1)

Small DeFi web application that reads reserves and fee parameters from a local `PoolState` smart contract on Anvil, calculates swap quotes (`A -> B` and `B -> A`), applies slippage tolerance, and handles invalid inputs or node outages cleanly.

## Prerequisites
- Node.js 24+ LTS (`npm`)
- Foundry (`anvil` and `cast`)
- Remix IDE (browser)

## 1. Start the local blockchain
In a first terminal, start Anvil:
```bash
anvil --chain-id 31337
```

## 2. Deploy the smart contract
1. Open `contracts/PoolState.sol` in Remix IDE.
2. Compile with Solidity `0.8.24`.
3. In **Deploy & Run Transactions**, select **Custom - External Http Provider** (`[http://127.0.0.1:8545](http://127.0.0.1:8545)`, Chain ID `31337`).
4. Deploy `PoolState` with constructor arguments: `a = 1000`, `b = 1000`, `fee = 30` (Value = `0`).
5. Copy the deployed contract address.

## 3. Install and configure
In a second terminal, from the project root:
```bash
npm install
cp .env.example .env
```
Edit `.env` and set `POOL_ADDRESS` to your deployed contract address.

## 4. Run the application
```bash
node --env-file=.env server.mjs
```
Open `[http://127.0.0.1:3001/](http://127.0.0.1:3001/)` in your browser.

## 5. Run automated tests
```bash
node --test
```