// Browser-side pattern simulator for PixelBoard demo (16x16)
(function (global) {
  const N = 16;
  const NUM = 256;

  function idx(x, y) {
    return y * N + x;
  }

  function hsv(h, s, v) {
    h = ((h % 256) + 256) % 256;
    const hf = h / 43;
    const i = Math.floor(hf);
    const f = hf - i;
    const p = Math.floor(v * (1 - s / 255));
    const q = Math.floor(v * (1 - (s / 255) * f));
    const t = Math.floor(v * (1 - (s / 255) * (1 - f)));
    switch (i) {
      case 0: return [v, t, p];
      case 1: return [q, v, p];
      case 2: return [p, v, t];
      case 3: return [p, q, v];
      case 4: return [t, p, v];
      default: return [v, p, q];
    }
  }

  function fill(pixels, r, g, b) {
    for (let i = 0; i < NUM; i++) {
      pixels[i * 3] = r;
      pixels[i * 3 + 1] = g;
      pixels[i * 3 + 2] = b;
    }
  }

  function set(pixels, x, y, r, g, b, brightness) {
    if (x < 0 || x >= N || y < 0 || y >= N) return;
    const i = idx(x, y) * 3;
    const scale = (brightness ?? 255) / 255;
    pixels[i] = Math.min(255, Math.floor(r * scale));
    pixels[i + 1] = Math.min(255, Math.floor(g * scale));
    pixels[i + 2] = Math.min(255, Math.floor(b * scale));
  }

  const patterns = [
    { name: "Fire", icon: "🔥", key: "fire" },
    { name: "The Matrix", icon: "🧮", key: "matrix" },
    { name: "Pac Man Ghost", icon: "👻", key: "ghost" },
    { name: "Qbert", icon: "🎲", key: "qbert" },
    { name: "DVD Bounce", icon: "📀", key: "dvd" },
    { name: "Ms Pac-Man", icon: "🎮", key: "pac" },
    { name: "Jelly Fish", icon: "🪼", key: "jelly" },
    { name: "Super Mario", icon: "🍄", key: "mario" },
    { name: "Rainbow Drift", icon: "🌈", key: "rainbow" },
    { name: "Pixel Swaps", icon: "🔀", key: "swaps" },
    { name: "Rainbow Glitter", icon: "✨", key: "glitter" },
    { name: "Confetti", icon: "🎊", key: "confetti" },
    { name: "Up Down Rainbow", icon: "📶", key: "sinelon" },
    { name: "Juggle", icon: "🤹", key: "juggle" },
    { name: "Twinkle", icon: "⭐", key: "twinkle" },
    { name: "Sleep Device", icon: "💤", key: "sleep" },
    { name: "Swirl", icon: "🌀", key: "swirl" },
    { name: "Game of Life", icon: "🦠", key: "life" },
    { name: "Color Wipe", icon: "🧹", key: "wipe" },
    { name: "Beach Ball", icon: "🏐", key: "beach" },
    { name: "Clock Countdown", icon: "⏳", key: "clock" },
    { name: "Draw", icon: "🖌️", key: "draw", special: "draw" },
    { name: "Video", icon: "🎬", key: "video", special: "video" },
    { name: "Type", icon: "⌨️", key: "type", special: "type" },
    { name: "Random", icon: "🎲", key: "random" },
    { name: "Snake Game", icon: "🐍", key: "snake", special: "snake" },
    { name: "Tetris Game", icon: "🧩", key: "tetris", special: "tetris" },
    { name: "Sparkler", icon: "💫", key: "sparkler" },
  ];

  const state = {
    heat: new Float32Array(NUM),
    dvd: { x: 2, y: 3, dx: 1, dy: 1, hue: 0 },
    life: null,
    wipe: 0,
    hue: 0,
    twinkle: new Uint8Array(NUM),
  };

  function render(key, t, brightness, speed) {
    const pixels = new Uint8Array(NUM * 3);
    const b = brightness;
    const sp = Math.max(1, speed) / 128;
    state.hue = (state.hue + sp * 2) % 256;

    switch (key) {
      case "fire": {
        for (let i = 0; i < NUM; i++) {
          state.heat[i] = Math.max(0, state.heat[i] - Math.random() * 3 * sp - 0.5);
        }
        for (let y = N - 1; y > 0; y--) {
          for (let x = 0; x < N; x++) {
            const from = state.heat[idx(x, y - 1)];
            state.heat[idx(x, y)] = from * (0.85 + Math.random() * 0.15);
          }
        }
        for (let x = 0; x < N; x++) {
          if (Math.random() < 0.35 * sp) state.heat[idx(x, 0)] = 160 + Math.random() * 95;
        }
        for (let y = 0; y < N; y++) {
          for (let x = 0; x < N; x++) {
            const h = state.heat[idx(x, y)];
            const coolY = N - 1 - y;
            const heat = Math.min(255, h + coolY * 2);
            let r = 0, g = 0, bl = 0;
            if (heat > 200) { r = 255; g = 255; bl = heat - 200; }
            else if (heat > 100) { r = 255; g = (heat - 100) * 2.5; }
            else { r = heat * 2.5; }
            set(pixels, x, coolY, r, g, bl, b);
          }
        }
        break;
      }
      case "matrix": {
        fill(pixels, 0, 0, 0);
        for (let x = 0; x < N; x++) {
          const head = Math.floor((t * 0.05 * sp + x * 3.7) % (N + 6)) - 3;
          for (let k = 0; k < 5; k++) {
            const y = head - k;
            if (y >= 0 && y < N) {
              const g = Math.max(20, 255 - k * 50);
              set(pixels, x, y, 0, g, 20, b);
            }
          }
        }
        break;
      }
      case "rainbow": {
        for (let y = 0; y < N; y++) {
          for (let x = 0; x < N; x++) {
            const [r, g, bl] = hsv(state.hue + x * 8 + y * 4, 255, 255);
            set(pixels, x, y, r, g, bl, b);
          }
        }
        break;
      }
      case "glitter": {
        for (let y = 0; y < N; y++) {
          for (let x = 0; x < N; x++) {
            const [r, g, bl] = hsv(state.hue + x * 8, 200, 200);
            set(pixels, x, y, r, g, bl, b);
          }
        }
        for (let i = 0; i < 8; i++) {
          if (Math.random() < 0.4) {
            const p = Math.floor(Math.random() * NUM);
            pixels[p * 3] = 255;
            pixels[p * 3 + 1] = 255;
            pixels[p * 3 + 2] = 255;
          }
        }
        break;
      }
      case "confetti": {
        for (let i = 0; i < NUM * 3; i++) pixels[i] = Math.floor(pixels[i] * 0.92);
        for (let i = 0; i < 4; i++) {
          const p = Math.floor(Math.random() * NUM);
          const [r, g, bl] = hsv(Math.random() * 256, 200, 255);
          pixels[p * 3] = Math.floor(r * b / 255);
          pixels[p * 3 + 1] = Math.floor(g * b / 255);
          pixels[p * 3 + 2] = Math.floor(bl * b / 255);
        }
        break;
      }
      case "twinkle": {
        fill(pixels, 0, 0, 20);
        for (let i = 0; i < NUM; i++) {
          if (Math.random() < 0.02 * sp) state.twinkle[i] = 255;
          else state.twinkle[i] = Math.floor(state.twinkle[i] * 0.9);
          const v = state.twinkle[i];
          if (v > 10) {
            pixels[i * 3] = Math.floor(v * b / 255);
            pixels[i * 3 + 1] = Math.floor(v * b / 255);
            pixels[i * 3 + 2] = Math.floor(Math.min(255, v + 40) * b / 255);
          }
        }
        break;
      }
      case "swirl": {
        const cx = 7.5, cy = 7.5;
        for (let y = 0; y < N; y++) {
          for (let x = 0; x < N; x++) {
            const dx = x - cx, dy = y - cy;
            const ang = Math.atan2(dy, dx);
            const dist = Math.sqrt(dx * dx + dy * dy);
            const h = ((ang / Math.PI) * 128 + dist * 20 + t * 0.08 * sp) % 256;
            const [r, g, bl] = hsv(h, 255, 255);
            set(pixels, x, y, r, g, bl, b);
          }
        }
        break;
      }
      case "sinelon": {
        fill(pixels, 0, 0, 0);
        for (let i = 0; i < NUM * 3; i++) pixels[i] = Math.floor(pixels[i] * 0.85);
        const pos = Math.floor((Math.sin(t * 0.004 * sp) * 0.5 + 0.5) * (NUM - 1));
        const [r, g, bl] = hsv(state.hue, 255, 255);
        pixels[pos * 3] = Math.floor(r * b / 255);
        pixels[pos * 3 + 1] = Math.floor(g * b / 255);
        pixels[pos * 3 + 2] = Math.floor(bl * b / 255);
        break;
      }
      case "juggle": {
        fill(pixels, 0, 0, 0);
        for (let i = 0; i < 4; i++) {
          const pos = Math.floor((Math.sin(t * 0.003 * sp + i) * 0.5 + 0.5) * (NUM - 1));
          const [r, g, bl] = hsv(state.hue + i * 40, 255, 255);
          pixels[pos * 3] = Math.min(255, pixels[pos * 3] + Math.floor(r * b / 255));
          pixels[pos * 3 + 1] = Math.min(255, pixels[pos * 3 + 1] + Math.floor(g * b / 255));
          pixels[pos * 3 + 2] = Math.min(255, pixels[pos * 3 + 2] + Math.floor(bl * b / 255));
        }
        break;
      }
      case "dvd": {
        fill(pixels, 0, 0, 0);
        state.dvd.x += state.dvd.dx * sp * 0.15;
        state.dvd.y += state.dvd.dy * sp * 0.15;
        if (state.dvd.x <= 0 || state.dvd.x >= N - 3) {
          state.dvd.dx *= -1;
          state.dvd.hue = (state.dvd.hue + 40) % 256;
        }
        if (state.dvd.y <= 0 || state.dvd.y >= N - 2) {
          state.dvd.dy *= -1;
          state.dvd.hue = (state.dvd.hue + 40) % 256;
        }
        const [r, g, bl] = hsv(state.dvd.hue, 255, 255);
        const ox = Math.floor(state.dvd.x), oy = Math.floor(state.dvd.y);
        for (let dy = 0; dy < 2; dy++)
          for (let dx = 0; dx < 3; dx++)
            set(pixels, ox + dx, oy + dy, r, g, bl, b);
        break;
      }
      case "ghost": {
        fill(pixels, 0, 0, 0);
        const gx = 5 + Math.floor(Math.sin(t * 0.003) * 2);
        const gy = 4;
        const body = [
          [0,1,1,1,0],
          [1,1,1,1,1],
          [1,0,1,0,1],
          [1,1,1,1,1],
          [1,1,1,1,1],
          [1,0,1,0,1],
        ];
        for (let y = 0; y < body.length; y++)
          for (let x = 0; x < 5; x++)
            if (body[y][x]) set(pixels, gx + x, gy + y, 255, 80, 180, b);
        set(pixels, gx + 1, gy + 2, 0, 0, 0, b);
        set(pixels, gx + 3, gy + 2, 0, 0, 0, b);
        break;
      }
      case "pac": {
        fill(pixels, 0, 0, 0);
        const cx = 7, cy = 7, open = 0.3 + 0.25 * Math.sin(t * 0.01 * sp);
        for (let y = 0; y < N; y++) {
          for (let x = 0; x < N; x++) {
            const dx = x - cx, dy = y - cy;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const ang = Math.atan2(dy, dx);
            if (dist < 5 && !(Math.abs(ang) < open)) set(pixels, x, y, 255, 220, 0, b);
          }
        }
        break;
      }
      case "mario": {
        fill(pixels, 40, 80, 200);
        // simple mushroom
        const mx = 5, my = 6;
        for (let x = 1; x < 6; x++) set(pixels, mx + x, my, 220, 40, 40, b);
        for (let x = 0; x < 8; x++) set(pixels, mx + x, my + 1, 220, 40, 40, b);
        for (let x = 0; x < 8; x++) set(pixels, mx + x, my + 2, 255, 230, 200, b);
        for (let x = 2; x < 6; x++) set(pixels, mx + x, my + 3, 255, 230, 200, b);
        break;
      }
      case "qbert": {
        fill(pixels, 10, 10, 40);
        const colors = [[255,100,0],[0,120,255],[80,220,80]];
        let c = 0;
        for (let row = 0; row < 4; row++) {
          for (let col = 0; col <= row; col++) {
            const x = 6 + col * 2 - row;
            const y = 3 + row * 2;
            const [r, g, bl] = colors[c++ % 3];
            set(pixels, x, y, r, g, bl, b);
            set(pixels, x + 1, y, r, g, bl, b);
            set(pixels, x, y + 1, r, g, bl, b);
            set(pixels, x + 1, y + 1, r, g, bl, b);
          }
        }
        break;
      }
      case "jelly": {
        fill(pixels, 0, 10, 40);
        const jx = 6 + Math.sin(t * 0.002) * 2;
        const jy = 3 + Math.sin(t * 0.003) * 1.5;
        for (let y = 0; y < 4; y++)
          for (let x = 0; x < 6; x++)
            set(pixels, Math.floor(jx + x), Math.floor(jy + y), 100, 180, 255, b);
        for (let i = 0; i < 4; i++) {
          const ty = Math.floor(jy + 4 + (Math.sin(t * 0.01 + i) * 0.5 + 0.5) * 4);
          set(pixels, Math.floor(jx + 1 + i), ty, 80, 160, 255, b);
        }
        break;
      }
      case "beach": {
        fill(pixels, 0, 0, 0);
        const cx = 7.5, cy = 7.5, rad = 5;
        for (let y = 0; y < N; y++) {
          for (let x = 0; x < N; x++) {
            const dx = x - cx, dy = y - cy;
            if (dx * dx + dy * dy <= rad * rad) {
              const ang = Math.atan2(dy, dx) + t * 0.003 * sp;
              const sector = Math.floor(((ang / Math.PI + 1) * 3) % 6);
              const cols = [[255,40,40],[255,255,255],[40,80,255],[255,200,0]];
              const [r, g, bl] = cols[sector % 4];
              set(pixels, x, y, r, g, bl, b);
            }
          }
        }
        break;
      }
      case "wipe": {
        fill(pixels, 0, 0, 0);
        state.wipe = (state.wipe + sp * 0.4) % NUM;
        const [r, g, bl] = hsv(state.hue, 255, 255);
        for (let i = 0; i <= state.wipe; i++) {
          pixels[i * 3] = Math.floor(r * b / 255);
          pixels[i * 3 + 1] = Math.floor(g * b / 255);
          pixels[i * 3 + 2] = Math.floor(bl * b / 255);
        }
        break;
      }
      case "clock": {
        fill(pixels, 0, 0, 0);
        const sec = Math.floor(t / 1000) % 60;
        const remain = 60 - sec;
        // draw number as simple bars
        const digit = remain % 10;
        for (let i = 0; i < digit + 1; i++) {
          const [r, g, bl] = hsv(90 - remain, 255, 255);
          set(pixels, 2 + (i % 6), 4 + Math.floor(i / 6) * 2, r, g, bl, b);
        }
        // ring
        for (let a = 0; a < 16; a++) {
          if (a < remain / 4) {
            const ang = (a / 16) * Math.PI * 2 - Math.PI / 2;
            set(pixels, Math.round(7.5 + Math.cos(ang) * 6), Math.round(7.5 + Math.sin(ang) * 6), 255, 80, 40, b);
          }
        }
        break;
      }
      case "sparkler": {
        fill(pixels, 0, 0, 0);
        for (let i = 0; i < 20; i++) {
          const p = Math.floor(Math.random() * NUM);
          const v = 180 + Math.random() * 75;
          pixels[p * 3] = Math.floor(v * b / 255);
          pixels[p * 3 + 1] = Math.floor(v * 0.8 * b / 255);
          pixels[p * 3 + 2] = Math.floor(40 * b / 255);
        }
        break;
      }
      case "swaps": {
        for (let y = 0; y < N; y++) {
          for (let x = 0; x < N; x++) {
            const n = Math.sin((x + t * 0.01 * sp) * 0.8) * Math.cos((y + t * 0.008 * sp) * 0.8);
            const [r, g, bl] = hsv(state.hue + n * 60, 200, n > 0 ? 255 : 80);
            set(pixels, x, y, r, g, bl, b);
          }
        }
        break;
      }
      case "life": {
        if (!state.life || Math.floor(t / 200) % 30 === 0) {
          state.life = new Uint8Array(NUM);
          for (let i = 0; i < NUM; i++) state.life[i] = Math.random() > 0.7 ? 1 : 0;
        }
        if (Math.floor(t / (120 / sp)) !== Math.floor((t - 16) / (120 / sp))) {
          const next = new Uint8Array(NUM);
          for (let y = 0; y < N; y++) {
            for (let x = 0; x < N; x++) {
              let n = 0;
              for (let dy = -1; dy <= 1; dy++)
                for (let dx = -1; dx <= 1; dx++) {
                  if (!dx && !dy) continue;
                  const nx = (x + dx + N) % N, ny = (y + dy + N) % N;
                  n += state.life[idx(nx, ny)];
                }
              const alive = state.life[idx(x, y)];
              next[idx(x, y)] = (alive && (n === 2 || n === 3)) || (!alive && n === 3) ? 1 : 0;
            }
          }
          state.life = next;
        }
        for (let i = 0; i < NUM; i++) {
          if (state.life[i]) {
            const [r, g, bl] = hsv(100 + (i % 40), 200, 255);
            pixels[i * 3] = Math.floor(r * b / 255);
            pixels[i * 3 + 1] = Math.floor(g * b / 255);
            pixels[i * 3 + 2] = Math.floor(bl * b / 255);
          }
        }
        break;
      }
      case "sleep":
        fill(pixels, 0, 0, 0);
        break;
      case "random": {
        const keys = ["fire", "matrix", "rainbow", "swirl", "confetti", "twinkle"];
        return render(keys[Math.floor(t / 3000) % keys.length], t, brightness, speed);
      }
      default:
        // placeholder for interactive pages
        for (let y = 0; y < N; y++) {
          for (let x = 0; x < N; x++) {
            const [r, g, bl] = hsv(x * 10 + y * 10 + state.hue, 180, 120);
            set(pixels, x, y, r, g, bl, b);
          }
        }
    }
    return pixels;
  }

  global.PixelBoardPatterns = { patterns, render };
})(typeof window !== "undefined" ? window : global);
