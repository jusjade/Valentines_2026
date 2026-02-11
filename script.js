const screen = document.getElementById("screen");
    const measurer = document.getElementById("measurer");

    // -------------------------
    // MODE CONTROL
    // -------------------------
    let mode = "main"; // "main" | "yes"
    let rafId = 0;

    function stopLoop() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    }

    // -------------------------
    // MAIN MODE (spinning shaded heart)
    // -------------------------
    const W = 100, H = 40;

    const bannerTop = [
"    /$$$$$           /$$ /$$                 /$$      /$$ /$$ /$$ /$$       /$$     /$$                        ",
"   |__  $$          | $$|__/                | $$  /$ | $$|__/| $$| $$      |  $$   /$$/                       ",
"      | $$ /$$   /$$| $$ /$$  /$$$$$$       | $$ /$$$| $$ /$$| $$| $$       \\  $$ /$$//$$$$$$  /$$   /$$      ",
"      | $$| $$  | $$| $$| $$ /$$__  $$      | $$/$$ $$ $$| $$| $$| $$        \\  $$$$//$$__  $$| $$  | $$      ",
" /$$  | $$| $$  | $$| $$| $$| $$$$$$$$      | $$$$_  $$$$| $$| $$| $$         \\  $$/| $$  \\ $$| $$  | $$      ",
"| $$  | $$| $$  | $$| $$| $$| $$_____/      | $$$/ \\  $$$| $$| $$| $$          | $$ | $$  | $$| $$  | $$      ",
"|  $$$$$$/|  $$$$$$/| $$| $$|  $$$$$$$      | $$/   \\  $$| $$| $$| $$          | $$ |  $$$$$$/|  $$$$$$/      ",
" \\______/  \\______/ |__/|__/ \\_______/      |__/     \\__/|__/|__/|__/          |__/  \\______/  \\______/       ",
"                                                                                                                ",
"                                                                                                                ",
"                                                                                                                "
    ];

    const bannerBottom = [
"/$$$$$$$                  /$$      /$$                 /$$    /$$          /$$                       /$$     /$$                     /$$$$ ",
"| $$__  $$                | $$$    /$$$                | $$   | $$         | $$                      | $$    |__/                    /$$  $$",
"| $$  \\ $$  /$$$$$$       | $$$$  /$$$$ /$$   /$$      | $$   | $$ /$$$$$$ | $$  /$$$$$$  /$$$$$$$  /$$$$$$   /$$ /$$$$$$$   /$$$$$$|__/\\ $$",
"| $$$$$$$  /$$__  $$      | $$ $$/$$ $$| $$  | $$      |  $$ / $$/|____  $$| $$ /$$__  $$| $$__  $$|_  $$_/  | $$| $$__  $$ /$$__  $$   /$$/",
"| $$__  $$| $$$$$$$$      | $$  $$$| $$| $$  | $$       \\  $$ $$/  /$$$$$$$| $$| $$$$$$$$| $$  \\ $$  | $$    | $$| $$  \\ $$| $$$$$$$$  /$$/ ",
"| $$  \\ $$| $$_____/      | $$\\  $ | $$| $$  | $$        \\  $$$/  /$$__  $$| $$| $$_____/| $$  | $$  | $$ /$$| $$| $$  | $$| $$_____/ |__/  ",
"| $$$$$$$/|  $$$$$$$      | $$ \\/  | $$|  $$$$$$$         \\  $/  |  $$$$$$$| $$|  $$$$$$$| $$  | $$  |  $$$$/| $$| $$  | $$|  $$$$$$$  /$$  ",
"|_______/  \\_______/      |__/     |__/ \\____  $$          \\_/    \\_______/|__/ \\_______/|__/  |__/   \\___/  |__/|__/  |__/ \\_______/ |__/  ",
"                                       /$$   | $$                                                                                            ",
"                                       |  $$$$$$/                                                                                            ",
"                                        \\______/                                                                                             "
    ];

    const SHADES = " .,-~:;=!*#$@@";
    const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
    const lround = (x)=>Math.round(x);

    const maxLen = (arr)=>arr.reduce((m,s)=>Math.max(m,s.length),0);
    const topW = maxLen(bannerTop);
    const botW = maxLen(bannerBottom);
    const CW_main = Math.max(W, topW, botW);
    const heartLeftPad = Math.floor((CW_main - W) / 2);
    const leftPadStr_main = " ".repeat(heartLeftPad);
    const centerLine = (line, blockW) => {
      const left = Math.max(0, Math.floor((CW_main - blockW) / 2));
      return " ".repeat(left) + line;
    };

    const zb = new Float32Array(W * H);
    const X = [], Y = [];
    for (let xi = -50; xi <= 50; xi++) X.push(xi / 100);
    for (let yi = -50; yi <= 50; yi++) Y.push(yi / 100);
    const TZK = [];
    for (let k = -6; k <= 6; k++) TZK.push(k / 6);

    let t = 0, last = performance.now(), acc = 0;
    const spinSpeed = 1;
    const targetFPS = 30;
    const frameStep = 1 / targetFPS;

    function mainLoop(now) {
      if (mode !== "main") return;

      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      acc += dt;

      while (acc >= frameStep) {
        acc -= frameStep;
        t = (t + spinSpeed * frameStep) % (Math.PI * 2);
      }

      zb.fill(-Infinity);
      let maxz = 0;
      const c = Math.cos(t);
      const s = Math.sin(t);

      for (let yi = 0; yi < Y.length; yi++) {
        const y = Y[yi];
        const r = 0.4 + 0.05 * Math.pow(0.5 + 0.5 * Math.sin(t * 6 + y * 2), 8);

        for (let xi = 0; xi < X.length; xi++) {
          const x = X[xi];
          let z = -x * x - Math.pow(1.2 * y - Math.abs(x) * 2.0 / 3.0, 2) + r * r;
          if (z < 0) continue;

          z = Math.sqrt(z) / (2 - y);

          for (let kk = 0; kk < TZK.length; kk++) {
            const tz = TZK[kk] * z;
            const nx = x * c - tz * s;
            const nz = x * s + tz * c;
            const p  = 1 + nz / 2;

            const vx = lround((nx * p + 0.5) * (W - 1));
            const vy = lround((-y * p + 0.5) * (H - 1));
            if (vx < 0 || vx >= W || vy < 0 || vy >= H) continue;

            const idx = vx + vy * W;
            if (zb[idx] <= nz) {
              zb[idx] = nz;
              if (maxz < nz) maxz = nz;
            }
          }
        }
      }

      const lines = [];
      for (const line of bannerTop) lines.push(centerLine(line, topW));
      lines.push("");
      for (const line of bannerBottom) lines.push(centerLine(line, botW));
      lines.push("");

      for (let r = 0; r < H; r++) {
        let row = "";
        const base = r * W;
        for (let col = 0; col < W; col++) {
          const v = zb[base + col];
          const shade = (maxz > 0 && v !== -Infinity) ? (v / maxz) : 0;
          let si = lround(shade * 13);
          si = clamp(si, 0, 13);
          row += SHADES[si];
        }
        lines.push(leftPadStr_main + row);
      }

      screen.textContent = lines.join("\n");
      rafId = requestAnimationFrame(mainLoop);
    }

    // -------------------------
    // YES MODE: hearts radiating outward
    // -------------------------
    let cellW = 8, cellH = 16;

    function measureCell() {
      const cs = getComputedStyle(screen);
      measurer.style.fontFamily = cs.fontFamily;
      measurer.style.fontSize = cs.fontSize;
      measurer.style.lineHeight = cs.lineHeight;

      const r = measurer.getBoundingClientRect();
      cellW = Math.max(4, r.width);
      cellH = Math.max(6, r.height);
    }

    const HEART_STAMP = [
      " **  ** ",
      "********",
      " ****** ",
      "  ****  ",
      "   **   "
    ];

    const particles = [];
    let yesLast = performance.now();
    let spawnAcc = 0;

    function spawnHeart(cols, rows) {
      const cx = cols / 2;
      const cy = rows / 2;

      const a = Math.random() * Math.PI * 2;
      const speed = 10 + Math.random() * 22;
      const drift = (Math.random() - 0.5) * 1.5;

      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * speed + drift,
        vy: Math.sin(a) * speed * 0.75,
        life: 0,
        maxLife: 2.8 + Math.random() * 1.6
      });
    }

    function yesLoop(now) {
      if (mode !== "yes") return;

      const dt = Math.min(0.05, (now - yesLast) / 1000);
      yesLast = now;

      if ((now | 0) % 250 < 16) measureCell();

      const cols = Math.max(40, Math.floor(window.innerWidth / cellW));
      const rows = Math.max(20, Math.floor(window.innerHeight / cellH));

      const spawnPerSecond = 18;
      spawnAcc += dt * spawnPerSecond;
      while (spawnAcc >= 1) {
        spawnAcc -= 1;
        spawnHeart(cols, rows);
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life += dt;

        p.vx *= (1 + 0.02 * dt);
        p.vy *= (1 + 0.02 * dt);

        if (
          p.life > p.maxLife ||
          p.x < -20 || p.x > cols + 20 ||
          p.y < -20 || p.y > rows + 20
        ) {
          particles.splice(i, 1);
        }
      }

      const grid = Array.from({ length: rows }, () => Array(cols).fill(" "));

      const stampH = HEART_STAMP.length;
      const stampW = HEART_STAMP[0].length;

      for (const p of particles) {
        const ix = Math.round(p.x - stampW / 2);
        const iy = Math.round(p.y - stampH / 2);

        for (let sy = 0; sy < stampH; sy++) {
          const gy = iy + sy;
          if (gy < 0 || gy >= rows) continue;
          const line = HEART_STAMP[sy];
          for (let sx = 0; sx < stampW; sx++) {
            const gx = ix + sx;
            if (gx < 0 || gx >= cols) continue;
            const ch = line[sx];
            if (ch !== " ") grid[gy][gx] = ch;
          }
        }
      }

      screen.textContent = grid.map(r => r.join("")).join("\n");
      rafId = requestAnimationFrame(yesLoop);
    }

    // -------------------------
    // Interaction: Yes / No
    // -------------------------
    const yesBtn = document.getElementById("yesBtn");
    const noBtn  = document.getElementById("noBtn");
    const toast  = document.getElementById("toast");

    const noTexts = [
      "are you sure babe?",
      "stop playin",
      "your bf of 4 years btw",
      "but i love u",
      "ill give you 10 bucks to say yes"
    ];

    let noHideTimer = null;

    function pickRandomNoText() {
      return noTexts[Math.floor(Math.random() * noTexts.length)];
    }

    function showNoPopup() {
      if (mode === "yes") return; // ignore in yes mode

      toast.textContent = pickRandomNoText();
      toast.classList.add("show");

      if (noHideTimer) clearTimeout(noHideTimer);
      noHideTimer = setTimeout(() => {
        toast.classList.remove("show");
        noHideTimer = null;
      }, 3000);
    }

    noBtn.addEventListener("click", showNoPopup);

    function enterYesMode() {
      toast.classList.remove("show");
      if (noHideTimer) { clearTimeout(noHideTimer); noHideTimer = null; }

      mode = "yes";
      document.body.classList.add("yes-mode");

      particles.length = 0;
      spawnAcc = 0;

      yesLast = performance.now();
      measureCell();

      stopLoop();
      rafId = requestAnimationFrame(yesLoop);
    }

    yesBtn.addEventListener("click", enterYesMode);

    window.addEventListener("keydown", (e) => {
      if (e.key === "n" || e.key === "N") noBtn.click();
      if (e.key === "y" || e.key === "Y") yesBtn.click();
      if (e.key === "Escape") {
        toast.classList.remove("show");
        if (noHideTimer) { clearTimeout(noHideTimer); noHideTimer = null; }
      }
    });

    window.addEventListener("resize", () => {
      measureCell();
    });

    // start main loop
    measureCell();
    rafId = requestAnimationFrame(mainLoop);