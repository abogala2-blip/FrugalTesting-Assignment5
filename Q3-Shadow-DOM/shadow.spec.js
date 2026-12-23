
const { test, expect } = require("@playwright/test");
const path = require("path");
const { pathToFileURL } = require("url");

const url = pathToFileURL(
    path.join(__dirname, "index.html")
).href;

test("Closed Shadow DOM reference capture", async ({ page }) => {

    await page.addInitScript(() => {
        const original = Element.prototype.attachShadow;
        const roots = new WeakMap();

        Element.prototype.attachShadow = function(options) {
            const root = original.call(this, options);
            roots.set(this, root);
            return root;
        };

        window.getTestShadowRoot = host =>
            host.shadowRoot || roots.get(host);
    });

    await page.goto(url);

    const result = await page.evaluate(() => {
        function search(root) {
            for (const element of root.querySelectorAll("*")) {

                if (
                    element.getAttribute("data-qa-state")
                    === "unlocked-token"
                ) {
                    return element;
                }

                const shadow = window.getTestShadowRoot(element);

                if (shadow) {
                    const found = search(shadow);
                    if (found) return found;
                }
            }

            return null;
        }

        const target = search(document);

        if (!target) return false;

        target.click();
        return true;
    });

    expect(result).toBe(true);

    await expect(page.getByRole("status"))
        .toHaveText("Authorization successful");

    console.log("[PASS] Nested shadow roots traversed");
    console.log("[PASS] Closed boundary accessed through test hook");
    console.log("[PASS] Random class names ignored");
});

test("Accessibility tree based interaction", async ({ page }) => {

    await page.goto(url);

    const cdp = await page.context().newCDPSession(page);

    await cdp.send("Accessibility.enable");
    await cdp.send("DOM.enable");

    const tree = await cdp.send(
        "Accessibility.getFullAXTree"
    );

    const candidates = tree.nodes.filter(node =>
        !node.ignored &&
        node.role?.value === "button" &&
        node.backendDOMNodeId &&
        !node.properties?.some(property =>
            property.name === "disabled" &&
            property.value?.value === true
        )
    );

    expect(candidates.length).toBe(1);

    const target = candidates[0];

    console.log("[AX] Target role:", target.role.value);
    console.log("[AX] Unique enabled button identified");

    const { model } = await cdp.send(
        "DOM.getBoxModel",
        { backendNodeId: target.backendDOMNodeId }
    );

    const quad = model.content;

    const x = (quad[0] + quad[2] +
               quad[4] + quad[6]) / 4;

    const y = (quad[1] + quad[3] +
               quad[5] + quad[7]) / 4;

    await page.mouse.click(x, y);

    await expect(page.getByRole("status"))
        .toHaveText("Authorization successful");

    console.log("[PASS] Accessibility-based target resolved");
    console.log("[PASS] Coordinate interaction successful");
    console.log("[PASS] No static class or XPath required");

    await cdp.detach();
});
