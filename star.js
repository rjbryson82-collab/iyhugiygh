/**
 * star.js — Psychedelic spinning star
 * Renders a multi-layered, colour-cycling, morphing star
 * on a 2D canvas with trail-glow, inner geometry, and
 * real-time hue rotation.
 */

(function () {
  const canvas = document.getElementById("star");
  const ctx    = canvas.getContext("2d");

  /* ── SIZE ── */
  const SIZE = 380;
  canvas.width  = SIZE;
  canvas.height = SIZE;
  const cx = SIZE / 2;
  const cy = SIZE / 2;

  /* ── STATE ── */
  let t = 0; // master clock (radians)

  /* ── HELPERS ── */

  /**
   * Build a star polygon path.
   * @param {number} cx
   * @param {number} cy
   * @param {number} outerR
   * @param {number} innerR
   * @param {number} points   number of star tips
   * @param {number} rotation offset in radians
   * @param {number} wobble   amount of tip-radius oscillation
   */
  function starPath(cx, cy, outerR, innerR, points, rotation, wobble) {
    ctx.beginPath();
    const step = Math.PI / points;
    for (let i = 0; i < points * 2; i++) {
      const angle = i * step + rotation;
      // Alternate tip / valley, add wobble to tips
      const isTip = i % 2 === 0;
      const r = isTip
        ? outerR + Math.sin(t * 2.3 + i * 0.8) * wobble
        : innerR + Math.sin(t * 1.7 + i * 1.2) * wobble * 0.4;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  /**
   * HSL string that cycles through hues over time.
   * @param {number} hueOffset   0–360 extra hue shift
   * @param {number} s           saturation %
   * @param {number} l           lightness %
   * @param {number} a           alpha 0–1
   */
  function cyc(hueOffset, s, l, a = 1) {
    const h = ((t * 40 + hueOffset) % 360 + 360) % 360;
    return `hsla(${h.toFixed(1)}, ${s}%, ${l}%, ${a})`;
  }

  /* ── DRAW FRAME ── */
  function draw() {
    /* Clear with slight trail fade for motion blur feel */
    ctx.clearRect(0, 0, SIZE, SIZE);

    const speed = t;

    /* ════ LAYER 1 — outer 12-pt star, slow rotation ════ */
    starPath(cx, cy, 155, 68, 12, speed * 0.4, 12);
    const grad1 = ctx.createRadialGradient(cx, cy, 20, cx, cy, 160);
    grad1.addColorStop(0,   cyc(0,   100, 72, 0.95));
    grad1.addColorStop(0.5, cyc(120, 100, 55, 0.85));
    grad1.addColorStop(1,   cyc(240, 100, 40, 0.7));
    ctx.fillStyle   = grad1;
    ctx.shadowColor = cyc(0, 100, 65);
    ctx.shadowBlur  = 40;
    ctx.fill();
    ctx.shadowBlur  = 0;

    /* Stroke outline */
    ctx.strokeStyle = cyc(30, 100, 80, 0.6);
    ctx.lineWidth   = 1.5;
    ctx.stroke();

    /* ════ LAYER 2 — 8-pt star, counter-rotate ════ */
    starPath(cx, cy, 120, 52, 8, -speed * 0.75, 8);
    const grad2 = ctx.createRadialGradient(cx, cy, 10, cx, cy, 125);
    grad2.addColorStop(0,   cyc(60,  100, 80, 0.9));
    grad2.addColorStop(0.6, cyc(180, 100, 60, 0.8));
    grad2.addColorStop(1,   cyc(300, 100, 45, 0.65));
    ctx.fillStyle   = grad2;
    ctx.shadowColor = cyc(60, 100, 70);
    ctx.shadowBlur  = 30;
    ctx.fill();
    ctx.shadowBlur  = 0;

    /* ════ LAYER 3 — 6-pt star, wobble ════ */
    starPath(cx, cy, 86, 38, 6, speed * 1.2, 10);
    const grad3 = ctx.createRadialGradient(cx, cy, 5, cx, cy, 90);
    grad3.addColorStop(0,   cyc(200, 100, 90, 0.95));
    grad3.addColorStop(0.5, cyc(320, 100, 70, 0.85));
    grad3.addColorStop(1,   cyc(80,  100, 55, 0.7));
    ctx.fillStyle   = grad3;
    ctx.shadowColor = cyc(200, 100, 75);
    ctx.shadowBlur  = 25;
    ctx.fill();
    ctx.shadowBlur  = 0;

    /* ════ LAYER 4 — tight 5-pt star, fast spin ════ */
    starPath(cx, cy, 54, 22, 5, -speed * 2.1, 5);
    const grad4 = ctx.createRadialGradient(cx, cy, 2, cx, cy, 56);
    grad4.addColorStop(0, cyc(0,   0,   100, 1));   // white hot centre
    grad4.addColorStop(0.4, cyc(40, 100, 80, 0.95));
    grad4.addColorStop(1,   cyc(160, 100, 60, 0.8));
    ctx.fillStyle   = grad4;
    ctx.shadowColor = "#fff";
    ctx.shadowBlur  = 20;
    ctx.fill();
    ctx.shadowBlur  = 0;

    /* ════ INNER MANDALA LINES ════ */
    const spokes = 24;
    for (let i = 0; i < spokes; i++) {
      const angle = (i / spokes) * Math.PI * 2 + speed * 0.6;
      const pulse = 30 + Math.sin(t * 3 + i * 0.5) * 12;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(
        cx + Math.cos(angle) * (pulse + 36),
        cy + Math.sin(angle) * (pulse + 36)
      );
      ctx.strokeStyle = cyc(i * 15, 100, 75, 0.35);
      ctx.lineWidth   = 0.8;
      ctx.stroke();
    }

    /* ════ CENTRE CORE — blazing white dot ════ */
    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, 22);
    core.addColorStop(0,   "rgba(255,255,255,1)");
    core.addColorStop(0.4, cyc(0, 100, 85, 0.9));
    core.addColorStop(1,   "rgba(255,255,255,0)");
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fillStyle   = core;
    ctx.shadowColor = "#fff";
    ctx.shadowBlur  = 30;
    ctx.fill();
    ctx.shadowBlur  = 0;

    /* ════ ORBITING SPARKLE DOTS ════ */
    const sparkCount = 16;
    for (let i = 0; i < sparkCount; i++) {
      const angle = (i / sparkCount) * Math.PI * 2 + speed * 1.5;
      const orbit = 135 + Math.sin(t * 2 + i * 0.9) * 20;
      const size  = 2 + Math.sin(t * 3 + i * 1.3) * 1.5;
      const sx = cx + Math.cos(angle) * orbit;
      const sy = cy + Math.sin(angle) * orbit;
      ctx.beginPath();
      ctx.arc(sx, sy, size, 0, Math.PI * 2);
      ctx.fillStyle   = cyc(i * 22, 100, 85, 0.9);
      ctx.shadowColor = cyc(i * 22, 100, 70);
      ctx.shadowBlur  = 12;
      ctx.fill();
      ctx.shadowBlur  = 0;
    }

    /* ════ OUTER SPARKLE RING — slower, larger ════ */
    const outerCount = 8;
    for (let i = 0; i < outerCount; i++) {
      const angle = (i / outerCount) * Math.PI * 2 - speed * 0.8;
      const orbit = 168 + Math.sin(t * 1.4 + i) * 14;
      const size  = 3.5 + Math.sin(t * 2.5 + i * 2) * 2;
      const sx = cx + Math.cos(angle) * orbit;
      const sy = cy + Math.sin(angle) * orbit;
      ctx.beginPath();
      ctx.arc(sx, sy, size, 0, Math.PI * 2);
      ctx.fillStyle   = cyc(i * 45 + 180, 100, 90, 0.85);
      ctx.shadowColor = cyc(i * 45 + 180, 100, 75);
      ctx.shadowBlur  = 16;
      ctx.fill();
      ctx.shadowBlur  = 0;
    }

    /* ════ CROSS LENS FLARE STREAKS ════ */
    const flareDirs = [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4];
    const flareLen  = 90 + Math.sin(t * 2) * 20;
    flareDirs.forEach((dir, i) => {
      for (let sign = -1; sign <= 1; sign += 2) {
        const ex = cx + Math.cos(dir + speed * 0.3) * flareLen * sign;
        const ey = cy + Math.sin(dir + speed * 0.3) * flareLen * sign;
        const lg = ctx.createLinearGradient(cx, cy, ex, ey);
        lg.addColorStop(0, cyc(i * 90, 100, 90, 0.7));
        lg.addColorStop(1, cyc(i * 90, 100, 70, 0));
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(ex, ey);
        ctx.strokeStyle = lg;
        ctx.lineWidth   = 2;
        ctx.stroke();
      }
    });

    /* ── advance clock ── */
    t += 0.018;
    requestAnimationFrame(draw);
  }

  draw();
})();
