
const { test, expect } = require("@playwright/test");

test("Canvas WebSocket Fault Injection and Race Recovery", async ({ page }) => {
    test.setTimeout(120000);

    const fibonacci = [1, 1, 2, 3, 5, 8, 13];
    let packet = 0;
    let corruptNext = false;
    let corrupted = false;
    let lastDelivered = 0;

    await page.routeWebSocket("ws://127.0.0.1:3000/**", (ws) => {
        const server = ws.connectToServer();

        server.onMessage((message) => {
            const data = JSON.parse(message.toString());

            const delay = Math.min(
                fibonacci[packet % fibonacci.length] * 1000,
                8000
            );

            packet++;

            console.log(
                `[NETWORK] Frame ${data.sequence} | Delay ${delay}ms`
            );

            setTimeout(() => {
                if (corruptNext && !corrupted) {
                    data.balance = "1e+7";
                    corrupted = true;

                    console.log("[INJECTION] Invalid balance: 1e+7");
                    ws.send(JSON.stringify(data));
                    return;
                }

                if (corrupted) return;

                if (data.sequence <= lastDelivered) {
                    console.log("[STALE] Out-of-order frame discarded");
                    return;
                }

                lastDelivered = data.sequence;
                ws.send(JSON.stringify(data));

            }, delay);
        });

        ws.onMessage(message => server.send(message));
    });

    await page.goto("http://127.0.0.1:3000");

    console.log("[START] Canvas automation initialized");

    async function detectPixels() {
        return page.evaluate(() => {
            return new Promise((resolve, reject) => {
                const canvas = document.querySelector("canvas");
                const ctx = canvas.getContext("2d");
                const started = performance.now();

                function scan() {
                    const pixels = ctx.getImageData(
                        0, 0, canvas.width, canvas.height
                    ).data;

                    let minX = Infinity;
                    let minY = Infinity;
                    let maxX = -1;
                    let maxY = -1;

                    for (let y = 0; y < canvas.height; y += 2) {
                        for (let x = 0; x < canvas.width; x += 2) {
                            const i = (y * canvas.width + x) * 4;

                            if (
                                pixels[i] < 60 &&
                                pixels[i + 1] > 170 &&
                                pixels[i + 2] < 130
                            ) {
                                minX = Math.min(minX, x);
                                minY = Math.min(minY, y);
                                maxX = Math.max(maxX, x);
                                maxY = Math.max(maxY, y);
                            }
                        }
                    }

                    if (maxX >= 0) {
                        const rect = canvas.getBoundingClientRect();
                        const sx = canvas.clientWidth / canvas.width;
                        const sy = canvas.clientHeight / canvas.height;

                        resolve({
                            x: rect.left + canvas.clientLeft +
                                (minX + 10) * sx,
                            y: rect.top + canvas.clientTop +
                                ((minY + maxY) / 2) * sy,
                            drag: 15 * sx,
                            detectedAt: performance.now()
                        });

                        return;
                    }

                    if (performance.now() - started > 15000) {
                        reject(new Error("Pixel detection timeout"));
                        return;
                    }

                    requestAnimationFrame(scan);
                }

                requestAnimationFrame(scan);
            });
        });
    }

    let success = false;

    for (let attempt = 1; attempt <= 5; attempt++) {
        console.log(`[CIRCUIT BREAKER] Attempt ${attempt}`);

        const point = await detectPixels();

        console.log(
            `[PIXEL] Target detected at ${point.x}, ${point.y}`
        );

        await page.mouse.move(point.x, point.y);
        await page.mouse.down();

        await page.mouse.move(
            point.x + point.drag,
            point.y
        );

        await page.mouse.up();

        // Synchronize with rendering frames rather than static sleeps.
        await page.evaluate((detectedAt) => {
            return new Promise(resolve => {
                function frame() {
                    if (performance.now() - detectedAt >= 30) {
                        resolve();
                    } else {
                        requestAnimationFrame(frame);
                    }
                }
                requestAnimationFrame(frame);
            });
        }, point.detectedAt);

        await page.mouse.click(
            point.x + point.drag,
            point.y
        );

        const elapsed = await page.evaluate(
            start => performance.now() - start,
            point.detectedAt
        );

        console.log(`[RACE] Interaction completed in ${elapsed.toFixed(2)}ms`);

        const result = await page.locator("#result").textContent();

        if (
            result.includes("SUCCESS") &&
            elapsed >= 30 &&
            elapsed <= 100
        ) {
            success = true;
            console.log("[PASS] Target interaction successful");
            break;
        }

        console.log("[RECOVERY] Recalculating target coordinates");

        await page.locator("#result").evaluate(
            el => el.textContent = "Retrying interaction"
        );
    }

    expect(success, "Interaction must succeed within timing budget").toBe(true);

    corruptNext = true;

    await expect(page.locator("#error")).toContainText(
        "STATE_VALIDATION_ERROR",
        { timeout: 20000 }
    );

    await expect(page.locator("#balance")).toHaveText(
        "Balance: 5000"
    );

    console.log("[PASS] Corrupted balance rejected");
    console.log("[PASS] Previous valid balance preserved");
    console.log("[COMPLETE] Canvas automation checks passed");
});
