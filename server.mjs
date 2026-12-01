import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createPublicClient, http, isAddress, parseAbi } from 'viem';
import { computeSwapQuote } from './quote.mjs';

const { RPC_URL, CHAIN_ID, POOL_ADDRESS: address } = process.env;
if (!RPC_URL || !CHAIN_ID || !isAddress(address ?? '')) {
  throw Error('Set RPC_URL, CHAIN_ID and POOL_ADDRESS in .env');
}

const client = createPublicClient({ transport: http(RPC_URL) });
const abi = parseAbi([
  'function snapshot() view returns (uint256, uint256, uint256)'
]);

async function readPoolSnapshot() {
  const chainId = await client.getChainId();
  if (chainId !== Number(CHAIN_ID)) throw Error('Wrong network');
  const blockNumber = await client.getBlockNumber({ cacheTime: 0 });
  const [a, b, fee] = await client.readContract({
    address,
    abi,
    functionName: 'snapshot',
    blockNumber
  });
  return {
    chainId,
    address,
    block: String(blockNumber),
    reserveA: String(a),
    reserveB: String(b),
    feeBps: String(fee)
  };
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1:3001');

  if (req.method === 'GET' && url.pathname === '/') {
    try {
      const page = await readFile(new URL('./index.html', import.meta.url));
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(page);
    } catch {
      res.writeHead(404).end('Create index.html next to server.mjs');
    }
    return;
  }

  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'GET' && url.pathname === '/api/pool') {
    try {
      const pool = await readPoolSnapshot();
      res.end(JSON.stringify(pool));
    } catch {
      res.writeHead(503).end(JSON.stringify({ error: 'Pool unavailable' }));
    }
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/quote') {
    const direction = url.searchParams.get('direction') ?? 'A_TO_B';
    const amountIn = Number(url.searchParams.get('amount'));
    const tolerancePercent = Number(url.searchParams.get('tolerance'));

    if (direction !== 'A_TO_B' && direction !== 'B_TO_A') {
      res.writeHead(400).end(JSON.stringify({ error: 'Direction must be A_TO_B or B_TO_A' }));
      return;
    }
    if (!Number.isFinite(amountIn) || amountIn <= 0) {
      res.writeHead(400).end(JSON.stringify({ error: 'Amount must be a positive number' }));
      return;
    }
    if (!Number.isFinite(tolerancePercent) || tolerancePercent < 0 || tolerancePercent > 100) {
      res.writeHead(400).end(JSON.stringify({ error: 'Slippage tolerance must be between 0% and 100%' }));
      return;
    }

    try {
      const pool = await readPoolSnapshot();
      const quote = computeSwapQuote({
        direction,
        amountIn,
        tolerancePercent,
        reserveA: Number(pool.reserveA),
        reserveB: Number(pool.reserveB),
        feeBps: Number(pool.feeBps)
      });
      res.end(JSON.stringify({ ...pool, ...quote }));
    } catch {
      res.writeHead(503).end(JSON.stringify({ error: 'Pool unavailable' }));
    }
    return;
  }

  res.writeHead(404).end(JSON.stringify({ error: 'Unknown route' }));
}).listen(3001, '127.0.0.1');