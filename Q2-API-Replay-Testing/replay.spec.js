
const { test, expect } = require("@playwright/test");
const axios = require("axios");
const crypto = require("crypto");
const { performance } = require("perf_hooks");

const BASE = "http://127.0.0.1:3001";
const SECRET = "local-test-secret";

const api = axios.create({
    baseURL: BASE,
    validateStatus: () => true,
    timeout: 5000
});

test("Cryptographic transaction and replay protection", async () => {

    const created = await api.post("/transactions", {});

    expect(created.status).toBe(201);

    const id = created.headers["x-transaction-id"];

    expect(id).toBeTruthy();

    const {
        nonce,
        salt,
        serverTimestamp,
        chainHash
    } = created.data;

    console.log("[PASS] Transaction ID:", id);
    console.log("[PASS] Dynamic nonce received");
    console.log("[PASS] Server timestamp:", serverTimestamp);

    const timestamp = (
        BigInt(Date.now()) * 1000n +
        process.hrtime.bigint() % 1000n
    ).toString();

    const body = JSON.stringify({
        amount: 500,
        nonce,
        previousHash: chainHash
    });

    const message = [
        body,
        timestamp,
        salt,
        nonce,
        chainHash
    ].join("|");

    const mac = crypto
        .createHmac("sha512", SECRET)
        .update(message)
        .digest("hex");

    console.log("[PASS] HMAC-SHA512 generated");

    const headers = {
        "Content-Type": "application/json",
        "X-Timestamp": timestamp,
        "X-Frugal-Mac": mac
    };

    const url = `/transactions/${id}`;

    const update = await api.put(url, body, { headers });

    const completedAt = performance.now();

    // High-resolution replay scheduling.
    const deadline = completedAt + 150;

    // Allow the event loop to remain free initially.
    await new Promise(resolve => setTimeout(resolve, 120));

    // Precisely approach the replay deadline.
    while (performance.now() < deadline) {
        // Short bounded busy wait.
    }

    const replayAt = performance.now();

    const replay = await api.put(url, body, { headers });

    const elapsed = replayAt - completedAt;

    console.log("[PUT] Original status:", update.status);
    console.log("[REPLAY] Dispatch interval:", elapsed.toFixed(3), "ms");
    console.log("[REPLAY] HTTP status:", replay.status);

    if (replay.status >= 200 && replay.status < 300) {
        throw new Error(
            "HIGH-RISK DATA MUTATION VULNERABILITY: Replay accepted"
        );
    }

    expect(update.status).toBe(200);
    expect(update.data.balance).toBe(4500);

    expect(replay.status).toBe(409);
    expect(replay.data.error).toBe("REPLAY_DETECTED");

    const state = await api.get(url);

    expect(state.status).toBe(200);
    expect(state.data.balance).toBe(4500);
    expect(state.data.used).toBe(true);

    const expectedHash = crypto
        .createHash("sha256")
        .update(chainHash + "|" + body)
        .digest("hex");

    expect(update.data.chainHash).toBe(expectedHash);

    console.log("[PASS] Hash chain verified");
    console.log("[PASS] Replay rejected");
    console.log("[PASS] No duplicate balance mutation");

    expect(elapsed).toBeGreaterThanOrEqual(150);
    expect(elapsed).toBeLessThanOrEqual(155);

    console.log("[PASS] Replay timing validated");
    console.log("[COMPLETE] API security validation passed");
});
