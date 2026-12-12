const canvas = document.getElementById("space");
const ctx = canvas.getContext("2d");

const intro = document.getElementById("intro");
const start = document.getElementById("start");
const message = document.getElementById("message");
const title = document.getElementById("title");
const submessage = document.getElementById("submessage");
const finalScreen = document.getElementById("final");
const again = document.getElementById("again");
const hint = document.getElementById("hint");

let W = 0;
let H = 0;
let DPR = 1;
let running = false;
let sceneStart = 0;
let stage = 0;
let textTransition = false;
let pointer = { x: -9999, y: -9999, active: false };

const stars = [];
const planets = [];
const textParticles = [];
const sparkleBursts = [];

function random(min, max) {
    return Math.random() * (max - min) + min;
}

function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth;
    H = innerHeight;

    canvas.width = W * DPR;
    canvas.height = H * DPR;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    createStars();
    createPlanets();
    createTextParticles();
}

function createStars() {
    stars.length = 0;

    const amount = Math.min(1050, Math.max(450, Math.floor(W * H / 1150)));

    for (let i = 0; i < amount; i++) {
        stars.push({
            x: Math.random() * W,
            y: Math.random() * H,
            baseX: 0,
            baseY: 0,
            r: random(.35, 1.35),
            alpha: random(.25, .9),
            phase: random(0, Math.PI * 2),
            speed: random(.5, 2.4),
            touched: 0,
            vx: random(-.012, .012),
            vy: random(-.012, .012)
        });
    }
}

function createPlanets() {
    planets.length = 0;

    planets.push(
        {
            orbit: .20,
            angle: .4,
            speed: .00017,
            size: .055,
            color: "#dba99d",
            ring: true,
            orbitTilt: .48
        },
        {
            orbit: .34,
            angle: 2.3,
            speed: -.00009,
            size: .018,
            color: "#d9c48c",
            ring: false,
            orbitTilt: -.18
        },
        {
            orbit: .43,
            angle: 4.7,
            speed: .000065,
            size: .012,
            color: "#a9c9e9",
            ring: false,
            orbitTilt: .32
        },
        {
            orbit: .29,
            angle: 5.2,
            speed: -.00012,
            size: .009,
            color: "#caa6f1",
            ring: false,
            orbitTilt: -.42
        }
    );
}

function createTextParticles() {
    textParticles.length = 0;

    const amount = Math.min(1900, Math.max(800, Math.floor(W * H / 450)));

    for (let i = 0; i < amount; i++) {
        textParticles.push({
            x: Math.random() * W,
            y: Math.random() * H,
            startX: 0,
            startY: 0,
            tx: W / 2,
            ty: H / 2,
            size: random(.45, 1.8),
            alpha: random(.35, .95),
            delay: Math.random(),
            phase: random(0, Math.PI * 2)
        });
    }
}

function drawBackground(time) {
    ctx.fillStyle = "#03030d";
    ctx.fillRect(0, 0, W, H);

    const nebula1 = ctx.createRadialGradient(
        W * (.5 + Math.sin(time * .000035) * .06),
        H * (.45 + Math.cos(time * .00004) * .05),
        0,
        W * .5,
        H * .5,
        Math.max(W, H) * .75
    );

    nebula1.addColorStop(0, "rgba(88,65,150,.20)");
    nebula1.addColorStop(.38, "rgba(40,42,105,.11)");
    nebula1.addColorStop(1, "rgba(0,0,0,0)");

    ctx.fillStyle = nebula1;
    ctx.fillRect(0, 0, W, H);
}

function drawStars(time) {
    for (const s of stars) {
        s.x += s.vx;
        s.y += s.vy;

        if (s.x < -3) s.x = W + 3;
        if (s.x > W + 3) s.x = -3;
        if (s.y < -3) s.y = H + 3;
        if (s.y > H + 3) s.y = -3;

        const dx = pointer.x - s.x;
        const dy = pointer.y - s.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const influence = pointer.active ? Math.max(0, 1 - distance / 105) : 0;

        s.touched *= .91;

        if (influence > .02) {
            s.touched = Math.max(s.touched, influence);
        }

        const pulse = .72 + Math.sin(time * .001 * s.speed + s.phase) * .28;
        const brightness = Math.min(1, pulse + s.touched * 2.2);
        const radius = s.r + s.touched * 3.2;

        if (s.touched > .08) {
            ctx.beginPath();
            ctx.arc(s.x, s.y, radius * 4.5, 0, Math.PI * 2);
            const glow = ctx.createRadialGradient(
                s.x, s.y, 0,
                s.x, s.y, radius * 4.5
            );
            glow.addColorStop(0, `rgba(255,255,255,${.34 * s.touched})`);
            glow.addColorStop(1, "rgba(255,255,255,0)");
            ctx.fillStyle = glow;
            ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(s.x, s.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${s.alpha * brightness})`;
        ctx.fill();
    }
}

function drawPlanets(time) {
    const cx = W * .5;
    const cy = H * .5;
    const base = Math.min(W, H);

    for (const p of planets) {
        // Órbita continua para evitar que los planetas parezcan estáticos.
        p.angle += p.speed * 16;

        const orbitX = base * p.orbit;
        const orbitY = orbitX * (.52 + p.orbitTilt * .12);

        const x = cx + Math.cos(p.angle) * orbitX;
        const y = cy + Math.sin(p.angle) * orbitY;
        const r = Math.max(4, base * p.size);

        ctx.save();

    
        if (p.ring) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(-0.24);

            ctx.beginPath();
            ctx.ellipse(0, 0, r * 2.45, r * .68, 0, 0, Math.PI * 2);
            ctx.strokeStyle = "rgba(108,91,73,.55)";
            ctx.lineWidth = Math.max(2, r * .24);
            ctx.stroke();

            // Anillos exteriores.
            const rings = [
                [2.55, .68, "rgba(214,196,163,.62)", .09],
                [2.20, .59, "rgba(238,221,190,.82)", .08],
                [1.90, .51, "rgba(154,135,108,.75)", .07],
                [1.66, .44, "rgba(238,220,184,.72)", .055]
            ];

            for (const [rx, ry, color, width] of rings) {
                ctx.beginPath();
                ctx.ellipse(0, 0, r * rx, r * ry, 0, 0, Math.PI * 2);
                ctx.strokeStyle = color;
                ctx.lineWidth = Math.max(1, r * width);
                ctx.stroke();
            }

            ctx.restore();
        }

        // Halo suave.
        const halo = ctx.createRadialGradient(
            x - r * .35, y - r * .4, r * .08,
            x, y, r * 2.15
        );
        halo.addColorStop(0, "rgba(255,245,225,.34)");
        halo.addColorStop(.45, "rgba(218,190,145,.12)");
        halo.addColorStop(1, "rgba(0,0,0,0)");

        ctx.beginPath();
        ctx.arc(x, y, r * 2.15, 0, Math.PI * 2);
        ctx.fillStyle = halo;
        ctx.fill();

        // Cuerpo esférico con iluminación.
        const planet = ctx.createRadialGradient(
            x - r * .42,
            y - r * .48,
            r * .05,
            x + r * .35,
            y + r * .25,
            r * 1.15
        );

        if (p.ring) {
            planet.addColorStop(0, "#fff3d4");
            planet.addColorStop(.20, "#d8c09a");
            planet.addColorStop(.36, "#a98f6b");
            planet.addColorStop(.49, "#d8c29d");
            planet.addColorStop(.60, "#92785b");
            planet.addColorStop(.72, "#c6aa7d");
            planet.addColorStop(.84, "#665443");
            planet.addColorStop(1, "#17131a");
        } else {
            planet.addColorStop(0, "#ffffff");
            planet.addColorStop(.28, p.color);
            planet.addColorStop(.75, p.color);
            planet.addColorStop(1, "#101018");
        }

        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = planet;
        ctx.fill();

        
        if (p.ring) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(x, y, r * .995, 0, Math.PI * 2);
            ctx.clip();

            for (let band = -0.72; band <= 0.72; band += .16) {
                const bandY = y + band * r;
                const bandHeight = Math.max(1.2, r * .045);
                ctx.fillStyle =
                    Math.abs(band) > .45
                        ? "rgba(89,68,50,.20)"
                        : "rgba(255,239,203,.17)";
                ctx.fillRect(x - r, bandY, r * 2, bandHeight);
            }

            // Mancha atmosférica sutil.
            ctx.beginPath();
            ctx.ellipse(
                x + r * .18,
                y - r * .22,
                r * .20,
                r * .055,
                -.08,
                0,
                Math.PI * 2
            );
            ctx.fillStyle = "rgba(91,67,48,.20)";
            ctx.fill();

            ctx.restore();
        }

        const shadow = ctx.createRadialGradient(
            x - r * .5, y - r * .5, r * .1,
            x + r * .4, y + r * .4, r * 1.15
        );
        shadow.addColorStop(0, "rgba(255,255,255,0)");
        shadow.addColorStop(.62, "rgba(0,0,0,0)");
        shadow.addColorStop(1, "rgba(0,0,0,.72)");

        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = shadow;
        ctx.fill();

        if (p.ring) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(-0.24);
            ctx.beginPath();
            ctx.ellipse(0, 0, r * 2.3, r * .61, 0, 0, Math.PI);
            ctx.strokeStyle = "rgba(224,205,170,.72)";
            ctx.lineWidth = Math.max(1.5, r * .075);
            ctx.stroke();
            ctx.restore();
        }

        ctx.restore();
    }
}

function textPoints(text, fontSize) {
    const off = document.createElement("canvas");
    const oc = off.getContext("2d");

    off.width = Math.min(1100, Math.max(W, 700));
    off.height = 360;

    oc.clearRect(0, 0, off.width, off.height);
    oc.font = `700 ${fontSize}px Georgia, serif`;
    oc.textAlign = "center";
    oc.textBaseline = "middle";
    oc.fillStyle = "#fff";
    oc.fillText(text, off.width / 2, off.height / 2);

    const data = oc.getImageData(0, 0, off.width, off.height).data;
    const points = [];
    const step = Math.max(3, Math.floor(fontSize / 25));

    for (let y = 0; y < off.height; y += step) {
        for (let x = 0; x < off.width; x += step) {
            if (data[(y * off.width + x) * 4 + 3] > 100 && Math.random() > .08) {
                points.push({
                    x: x + (W - off.width) / 2,
                    y: y + (H - off.height) / 2
                });
            }
        }
    }

    return points;
}

function prepareText(text) {
    const fontSize = Math.min(W * (text.length > 7 ? .16 : .20), 112);
    const points = textPoints(text, fontSize);

    for (let i = 0; i < textParticles.length; i++) {
        const p = textParticles[i];
        const target = points[i % points.length];

        p.startX = p.x = random(-W * .1, W * 1.1);
        p.startY = p.y = random(-H * .1, H * 1.1);

        p.tx = target.x;
        p.ty = target.y;
        p.delay = Math.random() * .48;
    }
}

function animateText(elapsed) {
    const gatherStart = 2200;
    const gatherDuration = 12500;

    let progress = Math.max(0, Math.min(1, (elapsed - gatherStart) / gatherDuration));

    const eased = progress < .5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;

    for (const p of textParticles) {
        const local = Math.max(0, Math.min(1, (progress - p.delay) / (1 - p.delay)));
        const e = local * local * (3 - 2 * local);

        const x = p.startX + (p.tx - p.startX) * e;
        const y = p.startY + (p.ty - p.startY) * e;

        const twinkle = .65 + Math.sin(elapsed * .004 + p.phase) * .35;

        ctx.beginPath();
        ctx.arc(x, y, p.size + e * .25, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${p.alpha * twinkle})`;
        ctx.fill();

        if (progress > .18 && local > .1 && local < .96 && Math.random() < .0035) {
            ctx.beginPath();
            ctx.arc(x, y, 4.5, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(255,255,255,.28)";
            ctx.fill();
        }
    }

    return progress;
}

function showText(text, sub = "") {
    message.classList.remove("visible", "fade-out");

    setTimeout(() => {
        title.textContent = text;
        submessage.textContent = sub;
        message.classList.add("visible");
    }, 400);
}

function clearText() {
    message.classList.add("fade-out");
    setTimeout(() => {
        message.classList.remove("visible", "fade-out");
    }, 1200);
}

function startScene() {
    running = true;
    stage = 0;
    textTransition = false;
    sceneStart = performance.now();

    intro.classList.add("hidden");
    finalScreen.classList.remove("visible");
    hint.classList.remove("visible");

    message.classList.remove("visible", "fade-out");
    title.textContent = "";
    submessage.textContent = "";

    for (const p of textParticles) {
        p.x = Math.random() * W;
        p.y = Math.random() * H;
    }

    prepareText("Jemi");
    // El texto será creado únicamente por las estrellas.
}

function nextStage() {
    if (!running || textTransition) return;

    if (stage === 0) {
        textTransition = true;
        stage = 1;
        clearText();

        setTimeout(() => {
            prepareText("Mucho");
            showText(
                "Mucho",
                "Y si pudiera elegir un lugar entre todos los universos, elegiría aquel donde pueda coincidir contigo."
            );
            finalScreen.classList.add("visible");
            hint.classList.add("visible");
            textTransition = false;
        }, 1800);
    }
}

function burst(x, y) {
    for (let i = 0; i < 22; i++) {
        sparkleBursts.push({
            x,
            y,
            vx: random(-1.8, 1.8),
            vy: random(-1.8, 1.8),
            life: 1,
            size: random(.7, 2.5)
        });
    }
}

function drawBursts() {
    for (let i = sparkleBursts.length - 1; i >= 0; i--) {
        const b = sparkleBursts[i];

        b.x += b.vx;
        b.y += b.vy;
        b.vx *= .97;
        b.vy *= .97;
        b.life -= .025;

        if (b.life <= 0) {
            sparkleBursts.splice(i, 1);
            continue;
        }

        ctx.beginPath();
        ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${b.life})`;
        ctx.fill();
    }
}

function loop(time) {
    drawBackground(time);
    drawStars(time);
    drawPlanets(time);

    if (running) {
        const elapsed = time - sceneStart;

        if (stage === 0) {
            animateText(elapsed);

            if (elapsed > 18000) {
                nextStage();
            }
        } else if (stage === 1) {
            animateText(3500 + Math.min(8500, elapsed - 13000));
        }
    }

    drawBursts();
    requestAnimationFrame(loop);
}

function updatePointer(x, y) {
    pointer.x = x;
    pointer.y = y;
    pointer.active = true;

    let nearest = null;
    let nearestDistance = 999;

    for (const s of stars) {
        const dx = x - s.x;
        const dy = y - s.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < nearestDistance) {
            nearestDistance = distance;
            nearest = s;
        }
    }

    if (nearest && nearestDistance < 45) {
        nearest.touched = 1;
        burst(nearest.x, nearest.y);
    }
}

let activeTouches = 0;
pointer.wasPinching = false;

canvas.addEventListener("pointerdown", () => {
    activeTouches++;
    if (activeTouches > 1) {
        pointer.wasPinching = true;
    }
});

canvas.addEventListener("pointerup", () => {
    activeTouches = Math.max(0, activeTouches - 1);
    if (activeTouches === 0) {
        setTimeout(() => {
            pointer.wasPinching = false;
        }, 120);
    }
});

canvas.addEventListener("pointercancel", () => {
    activeTouches = 0;
    pointer.wasPinching = false;
});

canvas.addEventListener("pointermove", e => {
    updatePointer(e.clientX, e.clientY);
});

canvas.addEventListener("pointerdown", e => {
    updatePointer(e.clientX, e.clientY);
});

canvas.addEventListener("pointerleave", () => {
    pointer.active = false;
});

canvas.addEventListener("pointercancel", () => {
    pointer.active = false;
});

start.addEventListener("click", startScene);

again.addEventListener("click", () => {
    finalScreen.classList.remove("visible");
    hint.classList.remove("visible");
    startScene();
});

canvas.addEventListener("click", e => {
    if (running && !pointer.wasPinching) {
        const hitStar = stars.some(s => {
            const dx = e.clientX - s.x;
            const dy = e.clientY - s.y;
            return Math.sqrt(dx * dx + dy * dy) < 35;
        });

        if (hitStar) return;

        nextStage();
    }
});

window.addEventListener("resize", resize);

resize();
requestAnimationFrame(loop);
