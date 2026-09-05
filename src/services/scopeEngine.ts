// Scope Engine: Renders Histogram, Waveform, and Vectorscope onto canvas

export function renderHistogram(
  sourceCanvas: HTMLCanvasElement,
  targetCanvas: HTMLCanvasElement
) {
  const sCtx = sourceCanvas.getContext('2d');
  const tCtx = targetCanvas.getContext('2d');
  if (!sCtx || !tCtx) return;

  const w = targetCanvas.width;
  const h = targetCanvas.height;

  // Clear scope canvas
  tCtx.fillStyle = '#101216';
  tCtx.fillRect(0, 0, w, h);

  // Draw grid lines
  tCtx.strokeStyle = '#1e222d';
  tCtx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    const y = (h / 4) * i;
    tCtx.beginPath();
    tCtx.moveTo(0, y);
    tCtx.lineTo(w, y);
    tCtx.stroke();
  }

  // Downsample source for performance
  const sampleW = Math.min(160, sourceCanvas.width);
  const sampleH = Math.min(90, sourceCanvas.height);
  const imgData = sCtx.getImageData(0, 0, sampleW, sampleH);
  const data = imgData.data;

  const histR = new Array(256).fill(0);
  const histG = new Array(256).fill(0);
  const histB = new Array(256).fill(0);
  const histY = new Array(256).fill(0);

  const totalPixels = sampleW * sampleH;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const y = Math.round(0.299 * r + 0.587 * g + 0.114 * b);

    histR[r]++;
    histG[g]++;
    histB[b]++;
    histY[y]++;
  }

  const maxVal = Math.max(...histY, ...histR, ...histG, ...histB, totalPixels * 0.04);

  const drawChannel = (hist: number[], color: string) => {
    tCtx.strokeStyle = color;
    tCtx.lineWidth = 1.5;
    tCtx.beginPath();
    for (let x = 0; x < 256; x++) {
      const px = (x / 255) * w;
      const py = h - (hist[x] / maxVal) * (h * 0.85);
      if (x === 0) tCtx.moveTo(px, py);
      else tCtx.lineTo(px, py);
    }
    tCtx.stroke();
  };

  drawChannel(histR, 'rgba(239, 68, 68, 0.7)');
  drawChannel(histG, 'rgba(34, 197, 94, 0.7)');
  drawChannel(histB, 'rgba(59, 130, 246, 0.7)');
  drawChannel(histY, 'rgba(243, 244, 246, 0.85)');
}

export function renderWaveform(
  sourceCanvas: HTMLCanvasElement,
  targetCanvas: HTMLCanvasElement
) {
  const sCtx = sourceCanvas.getContext('2d');
  const tCtx = targetCanvas.getContext('2d');
  if (!sCtx || !tCtx) return;

  const w = targetCanvas.width;
  const h = targetCanvas.height;

  tCtx.fillStyle = '#0b0d11';
  tCtx.fillRect(0, 0, w, h);

  // IRE Scale lines: 0%, 25%, 50%, 75%, 100%
  tCtx.strokeStyle = '#1e222d';
  tCtx.lineWidth = 1;
  const ireLevels = [0, 25, 50, 75, 100];
  tCtx.font = '9px monospace';
  tCtx.fillStyle = '#4b5563';
  for (const ire of ireLevels) {
    const y = h - (ire / 100) * (h - 16) - 8;
    tCtx.beginPath();
    tCtx.moveTo(0, y);
    tCtx.lineTo(w, y);
    tCtx.stroke();
    tCtx.fillText(`${ire}`, 4, y - 2);
  }

  const sampleW = Math.min(180, sourceCanvas.width);
  const sampleH = Math.min(100, sourceCanvas.height);
  const imgData = sCtx.getImageData(0, 0, sampleW, sampleH);
  const data = imgData.data;

  tCtx.fillStyle = 'rgba(52, 211, 153, 0.15)'; // phosphor green trace

  for (let sy = 0; sy < sampleH; sy += 2) {
    const rowOffset = sy * sampleW * 4;
    for (let sx = 0; sx < sampleW; sx += 2) {
      const idx = rowOffset + sx * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      const px = (sx / sampleW) * w;
      const py = h - (lum / 255) * (h - 16) - 8;

      tCtx.fillRect(px, py, 1.2, 1.2);
    }
  }
}

export function renderVectorscope(
  sourceCanvas: HTMLCanvasElement,
  targetCanvas: HTMLCanvasElement
) {
  const sCtx = sourceCanvas.getContext('2d');
  const tCtx = targetCanvas.getContext('2d');
  if (!sCtx || !tCtx) return;

  const w = targetCanvas.width;
  const h = targetCanvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const radius = Math.min(cx, cy) - 12;

  tCtx.fillStyle = '#0b0d11';
  tCtx.fillRect(0, 0, w, h);

  // Draw circular graticule & color target boxes (R, Mg, B, Cy, G, Yl)
  tCtx.strokeStyle = '#222836';
  tCtx.lineWidth = 1;
  tCtx.beginPath();
  tCtx.arc(cx, cy, radius, 0, Math.PI * 2);
  tCtx.arc(cx, cy, radius * 0.75, 0, Math.PI * 2);
  tCtx.arc(cx, cy, radius * 0.5, 0, Math.PI * 2);
  tCtx.stroke();

  // Crosshairs
  tCtx.beginPath();
  tCtx.moveTo(cx - radius, cy);
  tCtx.lineTo(cx + radius, cy);
  tCtx.moveTo(cx, cy - radius);
  tCtx.lineTo(cx, cy + radius);
  tCtx.stroke();

  // Color targets (approximate angles)
  const targets = [
    { label: 'R', angle: 103, color: '#ef4444' },
    { label: 'Mg', angle: 61, color: '#ec4899' },
    { label: 'B', angle: 347, color: '#3b82f6' },
    { label: 'Cy', angle: 283, color: '#06b6d4' },
    { label: 'G', angle: 241, color: '#22c55e' },
    { label: 'Yl', angle: 167, color: '#eab308' },
  ];

  tCtx.font = '10px monospace';
  for (const t of targets) {
    const rad = (t.angle * Math.PI) / 180;
    const tx = cx + Math.cos(rad) * radius * 0.75;
    const ty = cy - Math.sin(rad) * radius * 0.75;

    tCtx.strokeStyle = t.color;
    tCtx.strokeRect(tx - 3, ty - 3, 6, 6);
    tCtx.fillStyle = t.color;
    tCtx.fillText(t.label, tx + 5, ty + 3);
  }

  // Trace pixel chrominance (U, V)
  const sampleW = Math.min(120, sourceCanvas.width);
  const sampleH = Math.min(80, sourceCanvas.height);
  const imgData = sCtx.getImageData(0, 0, sampleW, sampleH);
  const data = imgData.data;

  tCtx.fillStyle = 'rgba(56, 189, 248, 0.2)'; // cyan trace

  for (let i = 0; i < data.length; i += 8) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    // YUV conversion: U and V represent color difference
    // U = -0.14713 * R - 0.28886 * G + 0.436 * B
    // V = 0.615 * R - 0.51499 * G - 0.10001 * B
    const u = -0.147 * r - 0.289 * g + 0.436 * b;
    const v = 0.615 * r - 0.515 * g - 0.1 * b;

    const px = cx + (u / 128) * radius * 0.9;
    const py = cy - (v / 128) * radius * 0.9;

    tCtx.fillRect(px, py, 1.2, 1.2);
  }
}
