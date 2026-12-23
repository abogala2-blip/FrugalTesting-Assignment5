
const canvas = document.getElementById("market");
const ctx = canvas.getContext("2d");

const socket = new WebSocket(`ws://${location.host}`);

let target = null;
let lastSequence = 0;
let dragging = false;
let startX = 0;
let dragValid = false;

function draw() {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#334155";

    for (let x = 0; x < canvas.width; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    for (let y = 0; y < canvas.height; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }

    if (target) {
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(target.x, target.y, 50, 35);
    } else {
        ctx.fillStyle = "#808080";
        ctx.fillRect(275, 150, 50, 35);
    }

    requestAnimationFrame(draw);
}

socket.onopen = () => {
    document.getElementById("status").textContent =
        "WebSocket connected";
};

socket.onmessage = (event) => {
    try {
        const data = JSON.parse(event.data);

        if (!/^\d+$/.test(data.balance)) {
            throw new Error("Invalid balance format");
        }

        if (data.sequence <= lastSequence) return;

        lastSequence = data.sequence;

        target = {
            x: data.x,
            y: data.y
        };

        document.getElementById("balance").textContent =
            `Balance: ${data.balance}`;

        document.getElementById("status").textContent =
            `Active stream | Frame ${data.sequence}`;

    } catch (error) {
        target = null;

        document.getElementById("error").textContent =
            `STATE_VALIDATION_ERROR: ${error.message}`;
    }
};

function coordinates(event) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: (event.clientX - rect.left) *
            canvas.width / rect.width,
        y: (event.clientY - rect.top) *
            canvas.height / rect.height
    };
}

function inside(point) {
    return target &&
        point.x >= target.x &&
        point.x <= target.x + 50 &&
        point.y >= target.y &&
        point.y <= target.y + 35;
}

canvas.addEventListener("mousedown", (event) => {
    const point = coordinates(event);

    dragging = inside(point);
    startX = point.x;
    dragValid = false;
});

canvas.addEventListener("mouseup", (event) => {
    const point = coordinates(event);

    dragValid = dragging &&
        Math.abs(point.x - startX - 15) <= 2;

    dragging = false;
});

canvas.addEventListener("click", (event) => {
    if (dragValid && inside(coordinates(event))) {
        document.getElementById("result").textContent =
            "SUCCESS: Target interaction completed";
    }
});

draw();
