export function calculateFee(amountIn, feeBps) {
  return (amountIn * feeBps) / 10_000;
}

export function calculateQuoteOut(amountIn, reserveIn, reserveOut, feeBps) {
  const effectiveIn = amountIn * (1 - feeBps / 10_000);
  return (reserveOut * effectiveIn) / (reserveIn + effectiveIn);
}

export function calculateMinimumOut(quoteOut, tolerancePercent) {
  return quoteOut * (1 - tolerancePercent / 100);
}

export function computeSwapQuote({
  direction,
  amountIn,
  tolerancePercent,
  reserveA,
  reserveB,
  feeBps
}) {
  if (direction !== 'A_TO_B' && direction !== 'B_TO_A') {
    throw new Error('Direction must be A_TO_B or B_TO_A');
  }
  if (!Number.isFinite(amountIn) || amountIn <= 0) {
    throw new Error('Amount must be a positive number');
  }
  if (!Number.isFinite(tolerancePercent) || tolerancePercent < 0 || tolerancePercent > 100) {
    throw new Error('Slippage tolerance must be between 0% and 100%');
  }
  if (reserveA <= 0 || reserveB <= 0) {
    throw new Error('Pool has empty reserves');
  }

  const isAtoB = direction === 'A_TO_B';
  const reserveIn = isAtoB ? reserveA : reserveB;
  const reserveOut = isAtoB ? reserveB : reserveA;
  const inputToken = isAtoB ? 'A' : 'B';
  const outputToken = isAtoB ? 'B' : 'A';

  const fee = calculateFee(amountIn, feeBps);
  const quoteOut = calculateQuoteOut(amountIn, reserveIn, reserveOut, feeBps);
  const minimumOut = calculateMinimumOut(quoteOut, tolerancePercent);

  return {
    direction,
    inputToken,
    outputToken,
    amountIn,
    tolerancePercent,
    feeBps,
    fee,
    quoteOut,
    minimumOut
  };
}