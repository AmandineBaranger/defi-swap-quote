// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

contract PoolState {
    uint256 private immutable reserveA;
    uint256 private immutable reserveB;
    uint256 private immutable feeBps;

    constructor(uint256 a, uint256 b, uint256 fee) {
        require(a > 0 && b > 0, "Empty reserve");
        require(fee < 10_000, "Invalid fee");
        reserveA = a;
        reserveB = b;
        feeBps = fee;
    }

    function snapshot() external view returns (uint256, uint256, uint256) {
        return (reserveA, reserveB, feeBps);
    }
}