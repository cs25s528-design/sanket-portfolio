// Classical Computer Vision Algorithms in pure Javascript
// Ported from Sanket-web reference templates

export function clamp(v) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

// Noise helpers
let _spare = null;
let _hasSpare = false;

export function boxMuller() {
  if (_hasSpare) {
    _hasSpare = false;
    return _spare;
  }
  let u, v, s;
  do {
    u = Math.random() * 2 - 1;
    v = Math.random() * 2 - 1;
    s = u * u + v * v;
  } while (s >= 1 || s === 0);
  const m = Math.sqrt(-2 * Math.log(s) / s);
  _spare = v * m;
  _hasSpare = true;
  return u * m;
}

export function gaussNoise(g, pct) {
  const out = new Uint8Array(g.length);
  const variance = pct * 2.55;
  for (let i = 0; i < g.length; i++) {
    out[i] = clamp(g[i] + variance * boxMuller());
  }
  return out;
}

export function spNoise(g, pct) {
  const out = new Uint8Array(g.length);
  const amt = pct / 100;
  for (let i = 0; i < g.length; i++) {
    const r = Math.random();
    if (r < amt) {
      out[i] = Math.random() < 0.5 ? 0 : 255;
    } else {
      out[i] = g[i];
    }
  }
  return out;
}

// Image quality check helper (PSNR)
export function psnr(a, b) {
  let mse = 0;
  for (let i = 0; i < a.length; i++) {
    const d = a[i] - b[i];
    mse += d * d;
  }
  mse /= a.length;
  if (mse === 0) return Infinity;
  return +(10 * Math.log10((255 * 255) / mse)).toFixed(1);
}

// 1. Averaging Filter
export function averageFilter(noisy, tpl, W, H) {
  const out = new Uint8Array(W * H);
  const half = (tpl - 1) >> 1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let sum = 0, cnt = 0;
      for (let dy = -half; dy <= half; dy++) {
        for (let dx = -half; dx <= half; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && nx < W && ny >= 0 && ny < H) {
            sum += noisy[ny * W + nx];
            cnt++;
          }
        }
      }
      out[y * W + x] = clamp(sum / cnt);
    }
  }
  return out;
}

// 2. Gaussian Blur
export function makeGaussianKernel(sigma, r) {
  const c = (r - 1) / 2;
  const k = [];
  let tot = 0;
  for (let y = 0; y < r; y++) {
    for (let x = 0; x < r; x++) {
      const v = Math.exp(-((x - c) * (x - c) + (y - c) * (y - c)) / (2 * sigma * sigma));
      k.push(v);
      tot += v;
    }
  }
  return k.map(v => v / tot);
}

export function gaussianFilter(noisy, k, r, W, H) {
  const out = new Uint8Array(W * H);
  const half = (r - 1) / 2;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let sum = 0, wsum = 0;
      for (let ky = 0; ky < r; ky++) {
        for (let kx = 0; kx < r; kx++) {
          const nx = x + kx - half, ny = y + ky - half;
          if (nx >= 0 && nx < W && ny >= 0 && ny < H) {
            const w = k[ky * r + kx];
            sum += noisy[ny * W + nx] * w;
            wsum += w;
          }
        }
      }
      out[y * W + x] = clamp(sum / wsum);
    }
  }
  return out;
}

// 3. Median Filter
export function medianFilter(noisy, tpl, W, H) {
  const out = new Uint8Array(W * H);
  const half = (tpl - 1) >> 1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const vals = [];
      for (let dy = -half; dy <= half; dy++) {
        for (let dx = -half; dx <= half; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && nx < W && ny >= 0 && ny < H) {
            vals.push(noisy[ny * W + nx]);
          }
        }
      }
      vals.sort((a, b) => a - b);
      out[y * W + x] = vals[Math.floor(vals.length / 2)];
    }
  }
  return out;
}

// 4. Thresholding (Standard + Hysteresis)
export function sobelGradients(g, W, H) {
  const gx = new Float32Array(W * H);
  const gy = new Float32Array(W * H);
  const kx = [-1, 0, 1, -2, 0, 2, -1, 0, 1];
  const ky = [-1, -2, -1, 0, 0, 0, 1, 2, 1];
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      let sx = 0, sy = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const p = g[(y + dy) * W + (x + dx)];
          const ki = (dy + 1) * 3 + (dx + 1);
          sx += kx[ki] * p;
          sy += ky[ki] * p;
        }
      }
      gx[y * W + x] = sx;
      gy[y * W + x] = sy;
    }
  }
  return { gx, gy };
}

export function magnitude(gx, gy, W, H) {
  const mag = new Float32Array(W * H);
  let mx = 0;
  for (let i = 0; i < W * H; i++) {
    mag[i] = Math.sqrt(gx[i] * gx[i] + gy[i] * gy[i]);
    if (mag[i] > mx) mx = mag[i];
  }
  return { mag, max: mx };
}

export function standardThreshold(edges, lo) {
  const out = new Uint8Array(edges.length);
  for (let i = 0; i < edges.length; i++) {
    out[i] = edges[i] >= lo ? 255 : 0;
  }
  return out;
}

export function hysteresisThreshold(edges, W, H, lo, hi) {
  const WEAK = 1, STRONG = 2;
  const state = new Uint8Array(W * H);
  for (let i = 0; i < edges.length; i++) {
    if (edges[i] >= hi) state[i] = STRONG;
    else if (edges[i] >= lo) state[i] = WEAK;
  }
  const visited = new Uint8Array(W * H);
  const stack = [];
  for (let i = 0; i < W * H; i++) {
    if (state[i] === STRONG) {
      stack.push(i);
      visited[i] = 1;
    }
  }
  while (stack.length) {
    const idx = stack.pop();
    const y = Math.floor(idx / W);
    const x = idx % W;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
        const ni = ny * W + nx;
        if (!visited[ni] && state[ni] === WEAK) {
          visited[ni] = 1;
          state[ni] = STRONG;
          stack.push(ni);
        }
      }
    }
  }
  const out = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) {
    out[i] = state[i] === STRONG ? 255 : 0;
  }
  return out;
}

// 5. Sobel Edge Detection Full
export function sobelFull(g, W, H) {
  const kx = [-1, 0, 1, -2, 0, 2, -1, 0, 1];
  const ky = [-1, -2, -1, 0, 0, 0, 1, 2, 1];
  const gx = new Float32Array(W * H);
  const gy = new Float32Array(W * H);
  const mag = new Float32Array(W * H);
  const dir = new Float32Array(W * H);
  let maxMag = 0;
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      let sx = 0, sy = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const p = g[(y + dy) * W + (x + dx)];
          const ki = (dy + 1) * 3 + (dx + 1);
          sx += kx[ki] * p;
          sy += ky[ki] * p;
        }
      }
      gx[y * W + x] = sx;
      gy[y * W + x] = sy;
      const m = Math.sqrt(sx * sx + sy * sy);
      mag[y * W + x] = m;
      dir[y * W + x] = Math.atan2(sy, sx);
      if (m > maxMag) maxMag = m;
    }
  }
  return { gx, gy, mag, dir, maxMag };
}

export function angleToRGB(a) {
  const deg = (((a * 180) / Math.PI) % 180 + 180) % 180;
  if (deg < 60) {
    const t = deg / 60;
    return [255, Math.round(t * 200), Math.round(t * 255)];
  }
  if (deg < 120) {
    const t = (deg - 60) / 60;
    return [Math.round((1 - t) * 255), Math.round(200 + t * 55), 255];
  }
  const t = (deg - 120) / 60;
  return [Math.round(t * 100), Math.round(255 - t * 255), Math.round(255 - t * 255)];
}

// 6. Laplacian & Marr-Hildreth Zero Crossings
// Gaussian kernel returning {k, r, size} for convolve() usage
export function makeGaussKernel(sigma) {
  const r = Math.ceil(sigma * 3) | 0;
  const size = 2 * r + 1;
  const k = new Float32Array(size * size);
  let tot = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - r, dy = y - r;
      const v = Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma));
      k[y * size + x] = v;
      tot += v;
    }
  }
  for (let i = 0; i < k.length; i++) k[i] /= tot;
  return { k, r, size };
}

export function makeLoGKernel(sigma) {
  const r = Math.ceil(sigma * 3) | 0;
  const size = 2 * r + 1;
  const k = new Float32Array(size * size);
  const s2 = sigma * sigma;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - r, dy = y - r;
      const rr = dx * dx + dy * dy;
      k[y * size + x] =
        (-1 / (Math.PI * s2 * s2)) * (1 - rr / (2 * s2)) * Math.exp(-rr / (2 * s2));
    }
  }
  return { k, r, size };
}

export function convolve(g, k, r, size, W, H) {
  const out = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let s = 0;
      for (let dy = 0; dy < size; dy++) {
        for (let dx = 0; dx < size; dx++) {
          const nx = Math.min(W - 1, Math.max(0, x + dx - r));
          const ny = Math.min(H - 1, Math.max(0, y + dy - r));
          s += g[ny * W + nx] * k[dy * size + dx];
        }
      }
      out[y * W + x] = s;
    }
  }
  return out;
}

const LAP = [0, -1, 0, -1, 4, -1, 0, -1, 0];
export function laplacian(g, W, H) {
  const out = new Float32Array(W * H);
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      let s = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          s += g[(y + dy) * W + (x + dx)] * LAP[(dy + 1) * 3 + (dx + 1)];
        }
      }
      out[y * W + x] = s;
    }
  }
  return out;
}

export function zeroCrossings(lap, threshold, W, H) {
  const zc = new Uint8Array(W * H);
  const strength = new Float32Array(W * H);
  let zcCount = 0;
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      let total = 0;
      const pairs = [
        [lap[(y - 1) * W + (x - 1)], lap[(y + 1) * W + (x + 1)]],
        [lap[(y + 1) * W + (x - 1)], lap[(y - 1) * W + (x + 1)]],
        [lap[(y - 1) * W + x], lap[(y + 1) * W + x]],
        [lap[y * W + (x - 1)], lap[y * W + (x + 1)]],
      ];
      for (const [a, b] of pairs) {
        if (a * b < 0) total += Math.abs(a - b);
      }
      if (total > threshold) {
        zc[y * W + x] = 255;
        zcCount++;
        strength[y * W + x] = total;
      }
    }
  }
  return { zc, strength, zcCount };
}

// 7. Harris Corner Detection
export function harrisResponse(ixx, ixy, iyy, k, length) {
  const R = new Float64Array(length);
  for (let i = 0; i < length; i++) {
    const A = ixx[i], B = iyy[i], C = ixy[i];
    const det = A * B - C * C;
    const trace = A + B;
    R[i] = det - k * trace * trace;
  }
  return R;
}

export function nonMaxSuppressCorners(R, W, H) {
  const out = new Float64Array(W * H);
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const v = R[y * W + x];
      if (v <= 0) continue;
      let isMax = true;
      for (let dy = -1; dy <= 1 && isMax; dy++) {
        for (let dx = -1; dx <= 1 && isMax; dx++) {
          if (dy === 0 && dx === 0) continue;
          if (R[(y + dy) * W + (x + dx)] >= v) isMax = false;
        }
      }
      if (isMax) out[y * W + x] = v;
    }
  }
  return out;
}

// 8. Non-maximum Suppression (NMS) for Edges
export function nonMaxSuppressionEdges(gx, gy, mag, W, H) {
  const out = new Uint8Array(W * H);
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const idx = y * W + x;
      const dx = gx[idx] > 0 ? 1 : -1;
      const dy = gy[idx] > 0 ? 1 : -1;
      const ax = Math.abs(gx[idx]), ay = Math.abs(gy[idx]);
      const m = mag[idx];

      let isMax = true;
      if (ax >= ay) {
        // Horizontal-ish gradient
        const t = ay / (ax || 1);
        const m1 = (1 - t) * mag[idx + dx] + t * mag[idx + dx + dy * W];
        const m2 = (1 - t) * mag[idx - dx] + t * mag[idx - dx - dy * W];
        if (m < m1 || m < m2) isMax = false;
      } else {
        // Vertical-ish gradient
        const t = ax / (ay || 1);
        const m1 = (1 - t) * mag[idx + dy * W] + t * mag[idx + dy * W + dx];
        const m2 = (1 - t) * mag[idx - dy * W] + t * mag[idx - dy * W - dx];
        if (m < m1 || m < m2) isMax = false;
      }
      if (isMax) out[idx] = clamp(m);
    }
  }
  return out;
}

export function binaryThreshold(g, threshold = 128) {
  const out = new Uint8Array(g.length);
  for (let i = 0; i < g.length; i++) {
    out[i] = g[i] >= threshold ? 255 : 0;
  }
  return out;
}

export function erode(binary, W, H, radius = 1) {
  const out = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let keep = 255;
      for (let dy = -radius; dy <= radius && keep; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || nx >= W || ny < 0 || ny >= H || binary[ny * W + nx] === 0) {
            keep = 0;
            break;
          }
        }
      }
      out[y * W + x] = keep;
    }
  }
  return out;
}

export function dilate(binary, W, H, radius = 1) {
  const out = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let keep = 0;
      for (let dy = -radius; dy <= radius && !keep; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < W && ny >= 0 && ny < H && binary[ny * W + nx] === 255) {
            keep = 255;
            break;
          }
        }
      }
      out[y * W + x] = keep;
    }
  }
  return out;
}

export function opening(binary, W, H, radius = 1) {
  return dilate(erode(binary, W, H, radius), W, H, radius);
}

export function closing(binary, W, H, radius = 1) {
  return erode(dilate(binary, W, H, radius), W, H, radius);
}
