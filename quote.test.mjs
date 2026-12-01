import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeSwapQuote } from './quote.mjs';

const pool = { reserveA: 1000, reserveB: 1000, feeBps: 30 };

describe('Token swap quote calculations', () => {
  it('Normal case: 10 A -> B with 1% slippage tolerance', () => {
    const res = computeSwapQuote({
      ...pool,
      direction: 'A_TO_B',
      amountIn: 10,
      tolerancePercent: 1
    });
    assert.equal(res.fee, 0.03);
    assert.ok(Math.abs(res.quoteOut - 9.8716) < 0.0001);
    assert.ok(Math.abs(res.minimumOut - 9.7729) < 0.0001);
  });

  it('Boundary case: 0% slippage sets minimum equal to quote', () => {
    const res = computeSwapQuote({
      ...pool,
      direction: 'A_TO_B',
      amountIn: 10,
      tolerancePercent: 0
    });
    assert.equal(res.fee, 0.03);
    assert.equal(res.minimumOut, res.quoteOut);
  });

  it('Reverse direction: B -> A uses symmetric reserves', () => {
    const res = computeSwapQuote({
      ...pool,
      direction: 'B_TO_A',
      amountIn: 10,
      tolerancePercent: 1
    });
    assert.equal(res.inputToken, 'B');
    assert.equal(res.outputToken, 'A');
    assert.ok(Math.abs(res.quoteOut - 9.8716) < 0.0001);
  });

  it('Invalid case: rejects tolerance above 100% (101%)', () => {
    assert.throws(
      () => computeSwapQuote({
        ...pool,
        direction: 'A_TO_B',
        amountIn: 10,
        tolerancePercent: 101
      }),
      /between 0% and 100%/
    );
  });

  it('Invalid case: rejects zero or negative amount', () => {
    assert.throws(
      () => computeSwapQuote({
        ...pool,
        direction: 'A_TO_B',
        amountIn: 0,
        tolerancePercent: 1
      }),
      /positive number/
    );
  });
});