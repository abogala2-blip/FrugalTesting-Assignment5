
const express = require("express");
const crypto = require("crypto");

const app = express();

app.use(express.json({
    verify: (req, res, buffer) => {
        req.rawBody = buffer.toString("utf8");
    }
}));

const SECRET = "local-test-secret";
const transactions = new Map();

function timestamp() {
    return (BigInt(Date.now()) * 1000n +
        process.hrtime.bigint() % 1000n).toString();
}

function hash(value) {
    return crypto.createHash("sha256")
        .update(value)
        .digest("hex");
}

app.post("/transactions", (req, res) => {
    const id = crypto.randomUUID();
    const nonce = crypto.randomBytes(32).toString("hex");
    const salt = crypto.randomBytes(16).toString("hex");
    const serverTimestamp = timestamp();

    const chainHash = hash(`${id}:${nonce}:${serverTimestamp}`);

    transactions.set(id, {
        nonce,
        salt,
        serverTimestamp,
        chainHash,
        used: false,
        balance: 5000
    });

    res.set("X-Transaction-Id", id);

    res.status(201).json({
        nonce,
        salt,
        serverTimestamp,
        chainHash
    });
});

app.put("/transactions/:id", (req, res) => {
    const transaction = transactions.get(req.params.id);

    if (!transaction) {
        return res.status(404).json({
            error: "TRANSACTION_NOT_FOUND"
        });
    }

    const time = req.get("X-Timestamp") || "";
    const mac = req.get("X-Frugal-Mac") || "";

    if (!/^\d{16}$/.test(time) ||
        !/^[a-f0-9]{128}$/.test(mac)) {
        return res.status(400).json({
            error: "INVALID_AUTH_HEADERS"
        });
    }

    const message = [
        req.rawBody,
        time,
        transaction.salt,
        transaction.nonce,
        transaction.chainHash
    ].join("|");

    const expectedMac = crypto
        .createHmac("sha512", SECRET)
        .update(message)
        .digest("hex");

    if (!crypto.timingSafeEqual(
        Buffer.from(mac, "hex"),
        Buffer.from(expectedMac, "hex")
    )) {
        return res.status(401).json({
            error: "INVALID_MAC"
        });
    }

    if (transaction.used) {
        console.log("[SECURITY] Replay rejected");

        return res.status(409).json({
            error: "REPLAY_DETECTED"
        });
    }

    const age = BigInt(timestamp()) - BigInt(time);

    if (age > 30000000n || age < -1000000n) {
        return res.status(401).json({
            error: "EXPIRED_TIMESTAMP"
        });
    }

    if (req.body.nonce !== transaction.nonce ||
        req.body.previousHash !== transaction.chainHash) {
        return res.status(422).json({
            error: "INVALID_CHAIN"
        });
    }

    if (!Number.isSafeInteger(req.body.amount) ||
        req.body.amount <= 0 ||
        req.body.amount > transaction.balance) {
        return res.status(422).json({
            error: "INVALID_AMOUNT"
        });
    }

    transaction.used = true;
    transaction.balance -= req.body.amount;

    transaction.resultHash = hash(
        transaction.chainHash + "|" + req.rawBody
    );

    console.log("[SUCCESS] Transaction updated");

    res.status(200).json({
        status: "UPDATED",
        balance: transaction.balance,
        chainHash: transaction.resultHash
    });
});

app.get("/transactions/:id", (req, res) => {
    const transaction = transactions.get(req.params.id);

    if (!transaction) {
        return res.sendStatus(404);
    }

    res.json({
        balance: transaction.balance,
        used: transaction.used
    });
});

app.listen(3001, "127.0.0.1", () => {
    console.log("Secure API running on http://127.0.0.1:3001");
});
