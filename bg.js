/**
 * bg.js — Psychedelic particle starfield background
 * Renders a deep-space particle field with colour cycling,
 * drift, and subtle warp lines that react to time.
 */

(function () {
  const canvas = document.getElementById("bg");
  const ctx    = canvas.getContext("2d");

  let W, H;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    initParticles();
  }

  /* ── PARTICLES ── */
  const COUNT = 200;
  let particles = [];
  let t = 0;

  function rand(min, max) { return Math.random() * (max - min) + min; }

  function initParticles() {
    particles = Array.from({ length: COUNT }, () => ({
      x:     rand(0, W),
      y:     rand(0, H),
      r:     rand(0.4, 2.2),
      speed: rand(0.05, 0.35),
      angle: rand(0, Math.PI * 2),
      hue:   rand(0, 360),
      drift: rand(-0.002, 0.002),
      twinkle: rand(0, Math.PI * 2),
    }));
  }

  function draw() {
    /* Dark translucent wipe for trail */
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.fillRect(0, 0, W, H);

    /* ── WARP LINES ── radiate from centre */
    const warpCount = 12;
    for (let i = 0; i < warpCount; i++) {
      const angle = (i / warpCount) * Math.PI * 2 + t * 0.05;
      const len   = 200 + Math.sin(t * 0.8 + i) * 80;
      const cx    = W / 2;
      const cy    = H / 2;
      const hue   = ((t * 20 + i * 30) % 360 + 360) % 360;
      const lg    = ctx.createLinearGradient(cx, cy, cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
      lg.addColorStop(0,   `hsla(${hue}, 100%, 65%, 0.18)`);
      lg.addColorStop(0.6, `hsla(${(hue + 60) % 360}, 100%, 60%, 0.06)`);
      lg.addColorStop(1,   `hsla(${(hue + 120) % 360}, 100%, 55%, 0)`);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
      ctx.strokeStyle = lg;
      ctx.lineWidth   = 1.2;
      ctx.stroke();
    }

    /* ── PARTICLES ── */
    particles.forEach((p) => {
      /* drift angle slowly */
      p.angle   += p.drift;
      p.x       += Math.cos(p.angle) * p.speed;
      p.y       += Math.sin(p.angle) * p.speed;
      p.twinkle += 0.04;
      p.hue      = (p.hue + 0.15) % 360;

      /* wrap */
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;

      const alpha = 0.45 + Math.sin(p.twinkle) * 0.45;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle   = `hsla(${p.hue.toFixed(0)}, 100%, 75%, ${alpha.toFixed(2)})`;
      ctx.shadowColor = `hsla(${p.hue.toFixed(0)}, 100%, 65%, 0.6)`;
      ctx.shadowBlur  = 6;
      ctx.fill();
      ctx.shadowBlur  = 0;
    });

    /* ── VIGNETTE ── */
    const vig = ctx.createRadialGradient(W/2, H/2, H * 0.28, W/2, H/2, H * 0.78);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(0,0,0,0.72)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    t += 1;
    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  resize();
  draw();
})();
