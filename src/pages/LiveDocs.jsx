import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Upload, Download, Settings, BookOpen } from 'lucide-react';
import * as cv from '../data/cvAlgorithms';

function renderEquation(value) {
  return (
    <div style={{
      fontFamily: "'Times New Roman', Georgia, serif",
      fontSize: 'clamp(1.15rem, 2vw, 1.55rem)',
      color: 'var(--primary)',
      lineHeight: 1.8,
      textAlign: 'center',
      overflowX: 'auto',
      width: '100%'
    }}>
      {value}
    </div>
  );
}

export default function LiveDocs() {
  const { demoId } = useParams();
  const currentDemo = demoId || 'averaging';

  // State
  const [noiseType, setNoiseType] = useState('gauss');
  const [noisePct, setNoisePct] = useState(8);
  const [templateSize, setTemplateSize] = useState(3);
  const [sigma, setSigma] = useState(2);
  const [radius, setRadius] = useState(7);
  const [threshLo, setThreshLo] = useState(60);
  const [threshHi, setThreshHi] = useState(120);
  const [sobelThreshold, setSobelThreshold] = useState(true);
  const [logSigma, setLogSigma] = useState(1.5);
  const [zcThreshold, setZcThreshold] = useState(8);
  const [harrisK, setHarrisK] = useState(0.04);
  const [harrisTh, setHarrisTh] = useState(30);
  const [harrisSigma, setHarrisSigma] = useState(2.0);
  const [morphRadius, setMorphRadius] = useState(1);

  const [activeTab, setActiveTab] = useState('demo'); // 'demo' or 'math'
  const [imageName, setImageName] = useState('sample image');
  const [psnrGain, setPsnrGain] = useState('—');
  const [statusText, setStatusText] = useState('180×180 px');
  const [cornersFound, setCornersFound] = useState(0);

  // References for Canvas elements
  const canvasRefs = {
    c1: useRef(null), // input / grayscale
    c2: useRef(null), // noisy / gradient-x
    c3: useRef(null), // filtered / gradient-y
    c4: useRef(null), // diff / response
  };

  // Keep reference of current raw image array
  const rawImageRef = useRef(null);
  const W = 180;
  const H = 180;

  // Make sample image array
  const makeSample = () => {
    const arr = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const cx = x - 90;
        const cy = y - 90;
        const r = Math.sqrt(cx * cx + cy * cy);
        let v = 30;
        if (r < 70) v = 170;
        if (r < 50) v = 120;
        if (r < 28) v = 220;
        if (Math.abs(cx) < 3) v = Math.max(v, 200);
        if (Math.abs(cy) < 3) v = Math.max(v, 200);
        const stripe = Math.floor(x / 18) % 2 === 0 ? 12 : 0;
        arr[y * W + x] = cv.clamp(v + stripe);
      }
    }
    return arr;
  };

  // Initialize
  useEffect(() => {
    rawImageRef.current = makeSample();
    process();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentDemo]);

  // Re-process on parameter changes
  useEffect(() => {
    process();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    noiseType,
    noisePct,
    templateSize,
    sigma,
    radius,
    threshLo,
    threshHi,
    sobelThreshold,
    logSigma,
    zcThreshold,
    harrisK,
    harrisTh,
    harrisSigma,
    morphRadius
  ]);

  const drawGrayscale = (canvas, data) => {
    if (!canvas) return;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const imgData = ctx.createImageData(W, H);
    for (let i = 0; i < W * H; i++) {
      imgData.data[i * 4] = data[i];
      imgData.data[i * 4 + 1] = data[i];
      imgData.data[i * 4 + 2] = data[i];
      imgData.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);
  };

  const drawDiff = (canvas, a, b) => {
    if (!canvas) return;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const imgData = ctx.createImageData(W, H);
    for (let i = 0; i < W * H; i++) {
      const d = cv.clamp(Math.abs(a[i] - b[i]) * 4);
      imgData.data[i * 4] = d;
      imgData.data[i * 4 + 1] = d;
      imgData.data[i * 4 + 2] = d;
      imgData.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);
  };

  // Main Processing Orchestration
  const process = () => {
    const g = rawImageRef.current;
    if (!g) return;

    setStatusText(`${W}×${H} px`);

    // Reset PSNR
    setPsnrGain('—');

    if (currentDemo === 'averaging') {
      const noisy = noiseType === 'gauss' ? cv.gaussNoise(g, noisePct) : cv.spNoise(g, noisePct);
      const filtered = cv.averageFilter(noisy, templateSize, W, H);
      drawGrayscale(canvasRefs.c1.current, g);
      drawGrayscale(canvasRefs.c2.current, noisy);
      drawGrayscale(canvasRefs.c3.current, filtered);
      drawDiff(canvasRefs.c4.current, noisy, filtered);
      
      const psnrNoisy = cv.psnr(g, noisy);
      const psnrFiltered = cv.psnr(g, filtered);
      setPsnrGain(psnrFiltered === Infinity ? '∞' : (psnrFiltered - psnrNoisy).toFixed(1) + ' dB');
    } 
    else if (currentDemo === 'gaussian') {
      const noisy = noiseType === 'gauss' ? cv.gaussNoise(g, noisePct) : cv.spNoise(g, noisePct);
      const kernel = cv.makeGaussianKernel(sigma, radius);
      const filtered = cv.gaussianFilter(noisy, kernel, radius, W, H);
      drawGrayscale(canvasRefs.c1.current, g);
      drawGrayscale(canvasRefs.c2.current, noisy);
      drawGrayscale(canvasRefs.c3.current, filtered);
      drawDiff(canvasRefs.c4.current, noisy, filtered);

      const psnrNoisy = cv.psnr(g, noisy);
      const psnrFiltered = cv.psnr(g, filtered);
      setPsnrGain(psnrFiltered === Infinity ? '∞' : (psnrFiltered - psnrNoisy).toFixed(1) + ' dB');
    }
    else if (currentDemo === 'median') {
      const noisy = noiseType === 'gauss' ? cv.gaussNoise(g, noisePct) : cv.spNoise(g, noisePct);
      const filtered = cv.medianFilter(noisy, templateSize, W, H);
      drawGrayscale(canvasRefs.c1.current, g);
      drawGrayscale(canvasRefs.c2.current, noisy);
      drawGrayscale(canvasRefs.c3.current, filtered);
      drawDiff(canvasRefs.c4.current, noisy, filtered);

      const psnrNoisy = cv.psnr(g, noisy);
      const psnrFiltered = cv.psnr(g, filtered);
      setPsnrGain(psnrFiltered === Infinity ? '∞' : (psnrFiltered - psnrNoisy).toFixed(1) + ' dB');
    }
    else if (currentDemo === 'thresholding') {
      const { gx, gy } = cv.sobelGradients(g, W, H);
      const { mag } = cv.magnitude(gx, gy, W, H);
      const standard = cv.standardThreshold(mag, threshLo);
      const hysteresis = cv.hysteresisThreshold(mag, W, H, threshLo, threshHi);

      drawGrayscale(canvasRefs.c1.current, g);
      // Standard threshold
      drawGrayscale(canvasRefs.c2.current, standard);
      // Hysteresis threshold
      drawGrayscale(canvasRefs.c3.current, hysteresis);
      // Grayscale magnitude for reference
      const magUint8 = new Uint8Array(mag.length);
      for (let i = 0; i < mag.length; i++) magUint8[i] = cv.clamp(mag[i]);
      drawGrayscale(canvasRefs.c4.current, magUint8);
    }
    else if (currentDemo === 'sobel') {
      const { gx, gy, mag, dir } = cv.sobelFull(g, W, H);
      
      drawGrayscale(canvasRefs.c1.current, g);

      // Render X and Y gradients
      const gxUint = new Uint8Array(W * H);
      const gyUint = new Uint8Array(W * H);
      for (let i = 0; i < W * H; i++) {
        gxUint[i] = cv.clamp(Math.abs(gx[i]));
        gyUint[i] = cv.clamp(Math.abs(gy[i]));
      }
      drawGrayscale(canvasRefs.c2.current, gxUint);
      drawGrayscale(canvasRefs.c3.current, gyUint);

      // Render color direction wheel or magnitude
      const c4 = canvasRefs.c4.current;
      if (c4) {
        c4.width = W;
        c4.height = H;
        const ctx = c4.getContext('2d');
        const imgData = ctx.createImageData(W, H);
        for (let i = 0; i < W * H; i++) {
          const m = mag[i];
          if (!sobelThreshold || m > 40) {
            const rgb = cv.angleToRGB(dir[i]);
            imgData.data[i * 4] = rgb[0];
            imgData.data[i * 4 + 1] = rgb[1];
            imgData.data[i * 4 + 2] = rgb[2];
          } else {
            imgData.data[i * 4] = 30;
            imgData.data[i * 4 + 1] = 30;
            imgData.data[i * 4 + 2] = 30;
          }
          imgData.data[i * 4 + 3] = 255;
        }
        ctx.putImageData(imgData, 0, 0);
      }
    }
    else if (currentDemo === 'laplacian') {
      // Noise
      const noisy = noiseType === 'gauss' ? cv.gaussNoise(g, noisePct) : cv.spNoise(g, noisePct);
      // Smoothed
      const { k: gk, r: gr, size: gs } = cv.makeGaussKernel(logSigma);
      const smoothed = cv.convolve(noisy, gk, gr, gs, W, H);
      // Laplacian response
      const lap = cv.laplacian(smoothed, W, H);
      // Zero crossing
      const { zc } = cv.zeroCrossings(lap, zcThreshold, W, H);

      drawGrayscale(canvasRefs.c1.current, g);
      drawGrayscale(canvasRefs.c2.current, noisy);
      
      const smoothedUint = new Uint8Array(W * H);
      for (let i = 0; i < W * H; i++) smoothedUint[i] = cv.clamp(smoothed[i]);
      drawGrayscale(canvasRefs.c3.current, smoothedUint);

      // Draw zero crossings (black background, white edges)
      drawGrayscale(canvasRefs.c4.current, zc);
    }
    else if (currentDemo === 'harris') {
      const { ix, iy } = cv.sobelGradients(g, W, H);
      const ixx = new Float64Array(W * H);
      const iyy = new Float64Array(W * H);
      const ixy = new Float64Array(W * H);
      for (let i = 0; i < W * H; i++) {
        ixx[i] = ix[i] * ix[i];
        iyy[i] = iy[i] * iy[i];
        ixy[i] = ix[i] * iy[i];
      }
      const { k: gk, r: gr, size: gs } = cv.makeGaussKernel(harrisSigma);
      const sixx = cv.convolve(ixx, gk, gr, gs, W, H);
      const siyy = cv.convolve(iyy, gk, gr, gs, W, H);
      const sixy = cv.convolve(ixy, gk, gr, gs, W, H);

      const R = cv.harrisResponse(sixx, sixy, siyy, harrisK, W * H);
      const nm = cv.nonMaxSuppressCorners(R, W, H);

      const corners = [];
      const thMult = harrisTh * 1e6;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          if (nm[y * W + x] > thMult) {
            corners.push([x, y]);
          }
        }
      }
      setCornersFound(corners.length);

      // Draw original grayscale
      drawGrayscale(canvasRefs.c1.current, g);

      // Draw Ix2
      const ixxUint = new Uint8Array(W * H);
      let maxIxx = 0;
      for (let i = 0; i < W * H; i++) if (sixx[i] > maxIxx) maxIxx = sixx[i];
      for (let i = 0; i < W * H; i++) ixxUint[i] = cv.clamp(maxIxx > 0 ? (sixx[i] / maxIxx) * 255 : 0);
      drawGrayscale(canvasRefs.c2.current, ixxUint);

      // Draw corner overlay
      const c3 = canvasRefs.c3.current;
      if (c3) {
        c3.width = W;
        c3.height = H;
        const ctx = c3.getContext('2d');
        const imgData = ctx.createImageData(W, H);
        for (let i = 0; i < W * H; i++) {
          imgData.data[i * 4] = g[i];
          imgData.data[i * 4 + 1] = g[i];
          imgData.data[i * 4 + 2] = g[i];
          imgData.data[i * 4 + 3] = 255;
        }
        ctx.putImageData(imgData, 0, 0);
        ctx.fillStyle = '#00ffff';
        ctx.strokeStyle = '#008888';
        ctx.lineWidth = 1;
        for (const [cx, cy] of corners) {
          ctx.beginPath();
          ctx.arc(cx, cy, 2.5, 0, 2 * Math.PI);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Draw heatmap R
      const c4 = canvasRefs.c4.current;
      if (c4) {
        c4.width = W;
        c4.height = H;
        const ctx = c4.getContext('2d');
        const imgData = ctx.createImageData(W, H);
        let maxR = 0;
        for (let i = 0; i < W * H; i++) if (nm[i] > maxR) maxR = nm[i];
        for (let i = 0; i < W * H; i++) {
          if (nm[i] > 0) {
            const t = nm[i] / (maxR || 1);
            imgData.data[i * 4] = cv.clamp(255 * Math.min(1, t * 2));
            imgData.data[i * 4 + 1] = cv.clamp(255 * Math.max(0, t * 2 - 1));
            imgData.data[i * 4 + 2] = cv.clamp(68 * (1 - t));
          } else {
            imgData.data[i * 4] = 20;
            imgData.data[i * 4 + 1] = 20;
            imgData.data[i * 4 + 2] = 20;
          }
          imgData.data[i * 4 + 3] = 255;
        }
        ctx.putImageData(imgData, 0, 0);
      }
    }
    else if (currentDemo === 'nms') {
      const { gx, gy } = cv.sobelGradients(g, W, H);
      const { mag } = cv.magnitude(gx, gy, W, H);
      const nmsOut = cv.nonMaxSuppressionEdges(gx, gy, mag, W, H);

      drawGrayscale(canvasRefs.c1.current, g);

      // Draw Sobel gradients X & Y
      const gxUint = new Uint8Array(W * H);
      const gyUint = new Uint8Array(W * H);
      for (let i = 0; i < W * H; i++) {
        gxUint[i] = cv.clamp(Math.abs(gx[i]));
        gyUint[i] = cv.clamp(Math.abs(gy[i]));
      }
      drawGrayscale(canvasRefs.c2.current, gxUint);
      drawGrayscale(canvasRefs.c3.current, gyUint);

      // Draw thin edge NMS
      drawGrayscale(canvasRefs.c4.current, nmsOut);
    }
    else if (currentDemo === 'canny') {
      const { gx, gy } = cv.sobelGradients(g, W, H);
      const { mag } = cv.magnitude(gx, gy, W, H);
      const nmsOut = cv.nonMaxSuppressionEdges(gx, gy, mag, W, H);
      const edges = cv.hysteresisThreshold(nmsOut, W, H, threshLo, threshHi);

      drawGrayscale(canvasRefs.c1.current, g);
      const magUint8 = new Uint8Array(mag.length);
      for (let i = 0; i < mag.length; i++) magUint8[i] = cv.clamp(mag[i]);
      drawGrayscale(canvasRefs.c2.current, magUint8);
      drawGrayscale(canvasRefs.c3.current, nmsOut);
      drawGrayscale(canvasRefs.c4.current, edges);
    }
    else if (['erosion', 'dilation', 'opening', 'closing'].includes(currentDemo)) {
      const noisy = cv.spNoise(g, noisePct);
      const binary = cv.binaryThreshold(noisy, threshLo);
      let processed = binary;
      if (currentDemo === 'erosion') processed = cv.erode(binary, W, H, morphRadius);
      if (currentDemo === 'dilation') processed = cv.dilate(binary, W, H, morphRadius);
      if (currentDemo === 'opening') processed = cv.opening(binary, W, H, morphRadius);
      if (currentDemo === 'closing') processed = cv.closing(binary, W, H, morphRadius);
      drawGrayscale(canvasRefs.c1.current, g);
      drawGrayscale(canvasRefs.c2.current, noisy);
      drawGrayscale(canvasRefs.c3.current, binary);
      drawGrayscale(canvasRefs.c4.current, processed);
    }
  };

  // Image Upload Handle
  const handleUpload = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const img = new Image();
    const url = URL.createObjectURL(f);
    img.onload = () => {
      const off = document.createElement('canvas');
      off.width = W;
      off.height = H;
      const ctx = off.getContext('2d');
      ctx.drawImage(img, 0, 0, W, H);
      const d = ctx.getImageData(0, 0, W, H).data;
      const grayData = new Uint8Array(W * H);
      for (let i = 0; i < W * H; i++) {
        grayData[i] = Math.round(0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]);
      }
      rawImageRef.current = grayData;
      setImageName(f.name);
      process();
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const handleSampleReset = () => {
    rawImageRef.current = makeSample();
    setImageName('sample image');
    process();
  };

  const downloadCanvas = (canvasRef, filename) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL();
    link.click();
  };

  // Demos Configurations & Explanations
  const demoConfigs = {
    averaging: {
      title: "Averaging Filter",
      formula: "g(x, y) = 1/N ∑ᵢ∈S f(xᵢ, yᵢ)",
      description: "An averaging filter (often called a mean filter) is a linear image smoothing technique used primarily for noise reduction. It computes the average intensity of the pixels in the neighborhood, smoothing out sharp transitions."
    },
    gaussian: {
      title: "Gaussian Blur",
      formula: "G(x, y) = 1/(2πσ²) · exp(-(x² + y²)/(2σ²))",
      description: "A Gaussian filter is a linear smoothing filter that distributes weights based on the shape of a bell-shaped Gaussian curve. Pixels closer to the center of the kernel have higher influence, reducing high-frequency noise while preserving features better than averaging."
    },
    median: {
      title: "Median Filter",
      formula: "g(x, y) = median { f(x + dx, y + dy) }",
      description: "A median filter is a non-linear digital filtering technique most famous for its ability to remove salt-and-pepper noise from an image while preserving sharp edges. It sorts the pixel values in a neighborhood and replaces the center pixel with the median value."
    },
    thresholding: {
      title: "Hysteresis Thresholding",
      formula: "T(x, y) = 255 if f(x, y) ≥ L, otherwise 0",
      description: "Thresholding segments an image into binary partitions. Hysteresis thresholding uses two thresholds (lower and upper) to preserve weak edges that are connected to strong edges, suppressing isolated weak edge noise."
    },
    sobel: {
      title: "Sobel Edge Detection",
      formula: "G = √(Gₓ² + Gᵧ²),    θ = tan⁻¹(Gᵧ / Gₓ)",
      description: "The Sobel operator calculates the spatial gradient vector of an image, indicating the edge intensity and direction. It convolves the image with horizontal and vertical kernels to highlight high-frequency boundaries."
    },
    laplacian: {
      title: "Laplacian & Marr-Hildreth",
      formula: "∇²G(x, y) = ((x² + y² - 2σ²) / σ⁴) · exp(-(x² + y²)/(2σ²))",
      description: "Both Laplacian and Marr-Hildreth are second-derivative operators. While Sobel searches for gradient peaks, Marr-Hildreth searches for zero-crossings (where second-order rates flip signs) in a Gaussian-smoothed image to construct single-pixel thin edges."
    },
    harris: {
      title: "Harris Corner Detection",
      formula: "R = det(M) - k · trace(M)²",
      description: "The Harris corner detector analyzes local intensity shifts in all directions. It constructs a 2x2 Structure Tensor matrix from directional gradients, evaluating its eigenvalues to distinguish flat regions, straight edges, and corner points."
    },
    nms: {
      title: "Non-maximum Suppression (NMS)",
      formula: "Mₙₘₛ(x, y) = M(x, y) if it is a peak along θ, otherwise 0",
      description: "A critical edge-thinning technique used in Canny edge detection. It inspects local gradient neighborhoods along the gradient direction, suppressing pixels that are not local maxima to thin edges into single-pixel wide borders."
    },
    canny: {
      title: "Canny Edge Detection",
      formula: "E = H(T_low, T_high, NMS(|∇(Gσ * I)|))",
      description: "Canny edge detection combines gradient estimation, non-maximum suppression, and hysteresis thresholding. The demo shows each stage so weak connected edges survive while isolated noise is removed."
    },
    erosion: {
      title: "Morphological Erosion",
      formula: "A ⊖ B = { z | B shifted to z is contained in A }",
      description: "Erosion shrinks foreground regions in a binary image. It removes small bright artifacts and separates narrow connections by requiring every pixel in the structuring element neighborhood to be foreground."
    },
    dilation: {
      title: "Morphological Dilation",
      formula: "A ⊕ B = { z | reflected B shifted to z intersects A }",
      description: "Dilation expands foreground regions. It fills small gaps, thickens strokes, and reconnects nearby components when at least one neighboring pixel under the structuring element is foreground."
    },
    opening: {
      title: "Morphological Opening",
      formula: "A ○ B = (A ⊖ B) ⊕ B",
      description: "Opening applies erosion followed by dilation. It removes small foreground noise while preserving the approximate shape and size of larger objects."
    },
    closing: {
      title: "Morphological Closing",
      formula: "A ● B = (A ⊕ B) ⊖ B",
      description: "Closing applies dilation followed by erosion. It fills small holes and bridges narrow dark gaps inside foreground objects."
    }
  };

  const config = demoConfigs[currentDemo] || demoConfigs.averaging;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '30px', animation: 'fadeIn 0.6s ease' }}>
      {/* Main Workspace Area */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h1 style={{ fontSize: '2rem' }}>{config.title} Live Demo</h1>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              className={`btn ${activeTab === 'demo' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '6px 12px', fontSize: '0.85rem' }}
              onClick={() => setActiveTab('demo')}
            >
              Interactive demo
            </button>
            <button 
              className={`btn ${activeTab === 'math' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '6px 12px', fontSize: '0.85rem', gap: '4px' }}
              onClick={() => setActiveTab('math')}
            >
              <BookOpen size={14} /> Theory &amp; Math
            </button>
          </div>
        </div>

        {activeTab === 'demo' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Toolbar */}
            <div className="card" style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '16px 20px', flexWrap: 'wrap' }}>
              <div 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  border: '1px dashed var(--border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '8px 16px',
                  cursor: 'pointer',
                  backgroundColor: 'var(--bg-main)'
                }}
                onClick={() => document.getElementById('image-upload').click()}
              >
                <Upload size={16} />
                <span style={{ fontSize: '0.9rem' }}>{imageName}</span>
                <input 
                  type="file" 
                  id="image-upload" 
                  accept="image/*" 
                  style={{ display: 'none' }}
                  onChange={handleUpload}
                />
              </div>
              <button className="btn btn-secondary" onClick={handleSampleReset} style={{ fontSize: '0.88rem' }}>
                Reset sample
              </button>
              <span style={{ marginLeft: 'auto', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {statusText}
              </span>
            </div>

            {/* Parameter Controls Panel */}
            <div className="card">
              <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Settings size={18} /> Parameter Settings
              </h3>
              
              <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                {/* Condition-based Slider Renders */}
                {['averaging', 'gaussian', 'median', 'laplacian', 'erosion', 'dilation', 'opening', 'closing'].includes(currentDemo) && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: '1 1 200px' }}>
                    <h4 style={{ fontSize: '0.88rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Noise Controls</h4>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <button 
                        className={`btn ${noiseType === 'gauss' ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                        onClick={() => setNoiseType('gauss')}
                      >
                        Gaussian
                      </button>
                      <button 
                        className={`btn ${noiseType === 'sp' ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                        onClick={() => setNoiseType('sp')}
                      >
                        Salt &amp; Pepper
                      </button>
                    </div>
                    <div>
                      <label style={{ fontSize: '0.85rem', display: 'block', marginBottom: '4px' }}>Noise intensity: {noisePct}%</label>
                      <input 
                        type="range" 
                        min="0" 
                        max="50" 
                        value={noisePct} 
                        onChange={(e) => setNoisePct(+e.target.value)}
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>
                )}

                {['averaging', 'median'].includes(currentDemo) && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: '1 1 200px' }}>
                    <h4 style={{ fontSize: '0.88rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Filter Parameters</h4>
                    <label style={{ fontSize: '0.85rem' }}>Template Size: {templateSize} &times; {templateSize}</label>
                    <input 
                      type="range" 
                      min="3" 
                      max="15" 
                      step="2"
                      value={templateSize} 
                      onChange={(e) => setTemplateSize(+e.target.value)}
                      style={{ width: '100%' }}
                    />
                  </div>
                )}

                {currentDemo === 'gaussian' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: '1 1 200px' }}>
                    <h4 style={{ fontSize: '0.88rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Filter Parameters</h4>
                    <label style={{ fontSize: '0.85rem' }}>Sigma (blur): {sigma}</label>
                    <input 
                      type="range" 
                      min="1" 
                      max="16" 
                      value={sigma} 
                      onChange={(e) => setSigma(+e.target.value)}
                      style={{ width: '100%' }}
                    />
                    <label style={{ fontSize: '0.85rem' }}>Radius size: {radius} &times; {radius}</label>
                    <input 
                      type="range" 
                      min="3" 
                      max="21" 
                      step="2"
                      value={radius} 
                      onChange={(e) => setRadius(+e.target.value)}
                      style={{ width: '100%' }}
                    />
                  </div>
                )}

                {currentDemo === 'thresholding' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: '1 1 200px' }}>
                    <h4 style={{ fontSize: '0.88rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Threshold Parameters</h4>
                    <label style={{ fontSize: '0.85rem' }}>Lower Threshold: {threshLo}</label>
                    <input 
                      type="range" 
                      min="1" 
                      max="254" 
                      value={threshLo} 
                      onChange={(e) => {
                        const val = +e.target.value;
                        setThreshLo(val);
                        if (val >= threshHi) setThreshHi(val + 1);
                      }}
                      style={{ width: '100%' }}
                    />
                    <label style={{ fontSize: '0.85rem' }}>Upper Threshold: {threshHi}</label>
                    <input 
                      type="range" 
                      min="2" 
                      max="255" 
                      value={threshHi} 
                      onChange={(e) => {
                        const val = +e.target.value;
                        setThreshHi(val);
                        if (val <= threshLo) setThreshLo(val - 1);
                      }}
                      style={{ width: '100%' }}
                    />
                  </div>
                )}

                {currentDemo === 'canny' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: '1 1 200px' }}>
                    <h4 style={{ fontSize: '0.88rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Canny Thresholds</h4>
                    <label style={{ fontSize: '0.85rem' }}>Lower Threshold: {threshLo}</label>
                    <input
                      type="range"
                      min="1"
                      max="254"
                      value={threshLo}
                      onChange={(e) => setThreshLo(+e.target.value)}
                      style={{ width: '100%' }}
                    />
                    <label style={{ fontSize: '0.85rem' }}>Upper Threshold: {threshHi}</label>
                    <input
                      type="range"
                      min="2"
                      max="255"
                      value={threshHi}
                      onChange={(e) => setThreshHi(+e.target.value)}
                      style={{ width: '100%' }}
                    />
                  </div>
                )}

                {['erosion', 'dilation', 'opening', 'closing'].includes(currentDemo) && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: '1 1 200px' }}>
                    <h4 style={{ fontSize: '0.88rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Morphology Parameters</h4>
                    <label style={{ fontSize: '0.85rem' }}>Binary threshold: {threshLo}</label>
                    <input
                      type="range"
                      min="1"
                      max="254"
                      value={threshLo}
                      onChange={(e) => setThreshLo(+e.target.value)}
                      style={{ width: '100%' }}
                    />
                    <label style={{ fontSize: '0.85rem' }}>Structuring radius: {morphRadius}</label>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={morphRadius}
                      onChange={(e) => setMorphRadius(+e.target.value)}
                      style={{ width: '100%' }}
                    />
                  </div>
                )}

                {currentDemo === 'sobel' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: '1 1 200px' }}>
                    <h4 style={{ fontSize: '0.88rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Sobel Visualizations</h4>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={sobelThreshold} 
                        onChange={(e) => setSobelThreshold(e.target.checked)} 
                      />
                      Suppress background low gradients
                    </label>
                  </div>
                )}

                {currentDemo === 'laplacian' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: '1 1 200px' }}>
                    <h4 style={{ fontSize: '0.88rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>LoG Parameters</h4>
                    <label style={{ fontSize: '0.85rem' }}>Gaussian Sigma (σ): {logSigma}</label>
                    <input 
                      type="range" 
                      min="0.5" 
                      max="4" 
                      step="0.1"
                      value={logSigma} 
                      onChange={(e) => setLogSigma(+e.target.value)}
                      style={{ width: '100%' }}
                    />
                    <label style={{ fontSize: '0.85rem' }}>Zero-crossing Threshold: {zcThreshold}</label>
                    <input 
                      type="range" 
                      min="0" 
                      max="60" 
                      value={zcThreshold} 
                      onChange={(e) => setZcThreshold(+e.target.value)}
                      style={{ width: '100%' }}
                    />
                  </div>
                )}

                {currentDemo === 'harris' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: '1 1 200px' }}>
                    <h4 style={{ fontSize: '0.88rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Harris Constants</h4>
                    <label style={{ fontSize: '0.85rem' }}>Sensitivity factor k: {harrisK}</label>
                    <input 
                      type="range" 
                      min="0.01" 
                      max="0.15" 
                      step="0.01"
                      value={harrisK} 
                      onChange={(e) => setHarrisK(+e.target.value)}
                      style={{ width: '100%' }}
                    />
                    <label style={{ fontSize: '0.85rem' }}>Threshold score (&times;10⁶): {harrisTh}</label>
                    <input 
                      type="range" 
                      min="1" 
                      max="200" 
                      value={harrisTh} 
                      onChange={(e) => setHarrisTh(+e.target.value)}
                      style={{ width: '100%' }}
                    />
                    <label style={{ fontSize: '0.85rem' }}>Structure scale blur (σ): {harrisSigma}</label>
                    <input 
                      type="range" 
                      min="0.5" 
                      max="4.0" 
                      step="0.5"
                      value={harrisSigma} 
                      onChange={(e) => setHarrisSigma(+e.target.value)}
                      style={{ width: '100%' }}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Display Canvases Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '16px'
            }}>
              {/* Canvas 1 */}
              <div className="card" style={{ padding: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: 600 }}>
                  Grayscale Input
                </span>
                <canvas ref={canvasRefs.c1} style={{ width: '100%', maxWidth: '200px', borderRadius: 'var(--radius-sm)' }}></canvas>
                <button 
                  onClick={() => downloadCanvas(canvasRefs.c1, 'grayscale.png')}
                  className="btn btn-secondary" 
                  style={{ marginTop: '10px', padding: '6px 12px', fontSize: '0.75rem', gap: '4px' }}
                >
                  <Download size={12} /> Download
                </button>
              </div>

              {/* Canvas 2 */}
              <div className="card" style={{ padding: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: 600 }}>
                  {['thresholding', 'sobel', 'laplacian', 'harris', 'nms'].includes(currentDemo) 
                    ? (currentDemo === 'thresholding' ? 'Standard Threshold' : currentDemo === 'harris' ? 'Gradient I_x²' : 'Gradient response G_x')
                    : currentDemo === 'canny' ? 'Gradient Magnitude'
                    : ['erosion', 'dilation', 'opening', 'closing'].includes(currentDemo) ? 'Salt & Pepper Input'
                    : 'Noise added'}
                </span>
                <canvas ref={canvasRefs.c2} style={{ width: '100%', maxWidth: '200px', borderRadius: 'var(--radius-sm)' }}></canvas>
                <button 
                  onClick={() => downloadCanvas(canvasRefs.c2, 'noisy_gradient.png')}
                  className="btn btn-secondary" 
                  style={{ marginTop: '10px', padding: '6px 12px', fontSize: '0.75rem', gap: '4px' }}
                >
                  <Download size={12} /> Download
                </button>
              </div>

              {/* Canvas 3 */}
              <div className="card" style={{ padding: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: 600 }}>
                  {['thresholding', 'sobel', 'laplacian', 'harris', 'nms'].includes(currentDemo)
                    ? (currentDemo === 'thresholding' ? 'Hysteresis Threshold' : currentDemo === 'harris' ? 'Corners overlaid' : 'Gradient response G_y')
                    : currentDemo === 'canny' ? 'Non-max Suppression'
                    : ['erosion', 'dilation', 'opening', 'closing'].includes(currentDemo) ? 'Binary Image'
                    : 'Filtered image'}
                </span>
                <canvas ref={canvasRefs.c3} style={{ width: '100%', maxWidth: '200px', borderRadius: 'var(--radius-sm)' }}></canvas>
                <button 
                  onClick={() => downloadCanvas(canvasRefs.c3, 'filtered.png')}
                  className="btn btn-secondary" 
                  style={{ marginTop: '10px', padding: '6px 12px', fontSize: '0.75rem', gap: '4px' }}
                >
                  <Download size={12} /> Download
                </button>
              </div>

              {/* Canvas 4 */}
              <div className="card" style={{ padding: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: 600 }}>
                  {['thresholding', 'sobel', 'laplacian', 'harris', 'nms'].includes(currentDemo)
                    ? (currentDemo === 'thresholding' ? 'Gradient Magnitude' : currentDemo === 'sobel' ? 'Gradient Direction' : currentDemo === 'harris' ? 'NMS Corner Heatmap' : 'Thin Edges (NMS)')
                    : currentDemo === 'canny' ? 'Final Canny Edges'
                    : ['erosion', 'dilation', 'opening', 'closing'].includes(currentDemo) ? 'Morphology Output'
                    : 'Removed noise (diff)'}
                </span>
                <canvas ref={canvasRefs.c4} style={{ width: '100%', maxWidth: '200px', borderRadius: 'var(--radius-sm)' }}></canvas>
                <button 
                  onClick={() => downloadCanvas(canvasRefs.c4, 'diff_response.png')}
                  className="btn btn-secondary" 
                  style={{ marginTop: '10px', padding: '6px 12px', fontSize: '0.75rem', gap: '4px' }}
                >
                  <Download size={12} /> Download
                </button>
              </div>
            </div>

            {/* Performance metrics for filters */}
            {['averaging', 'gaussian', 'median'].includes(currentDemo) && (
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <div className="card" style={{ padding: '14px 20px', flex: '1' }}>
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>PSNR Noise Suppression Gain</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--primary)', marginTop: '2px' }}>{psnrGain}</div>
                </div>
                <div className="card" style={{ padding: '14px 20px', flex: '1' }}>
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Noise method</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--primary)', marginTop: '2px' }}>
                    {noiseType === 'gauss' ? 'Gaussian' : 'Salt &amp; Pepper'}
                  </div>
                </div>
              </div>
            )}

            {currentDemo === 'harris' && (
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <div className="card" style={{ padding: '14px 20px', flex: '1' }}>
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Corners found</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--primary)', marginTop: '2px' }}>{cornersFound}</div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>Mathematical Concept</h3>
              <p style={{ color: 'var(--text-main)', fontSize: '0.98rem', lineHeight: '1.7', whiteSpace: 'pre-line' }}>
                {config.description}
              </p>
            </div>
            
            <div style={{
              backgroundColor: 'var(--bg-main)',
              padding: '20px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Equation</span>
              {renderEquation(config.formula)}
            </div>
          </div>
        )}
      </div>

      {/* Right Navigation / Sidebar for selecting Demos */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <h3 style={{ fontSize: '0.88rem', textTransform: 'uppercase', color: 'var(--text-muted)', paddingLeft: '8px' }}>
          Select CV Demo
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <Link 
            to="/live-docs/averaging" 
            className={`btn ${currentDemo === 'averaging' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '10px 16px', fontSize: '0.88rem' }}
          >
            Averaging Filter
          </Link>
          <Link 
            to="/live-docs/gaussian" 
            className={`btn ${currentDemo === 'gaussian' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '10px 16px', fontSize: '0.88rem' }}
          >
            Gaussian Blur
          </Link>
          <Link 
            to="/live-docs/median" 
            className={`btn ${currentDemo === 'median' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '10px 16px', fontSize: '0.88rem' }}
          >
            Median Filter
          </Link>
          <Link 
            to="/live-docs/thresholding" 
            className={`btn ${currentDemo === 'thresholding' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '10px 16px', fontSize: '0.88rem' }}
          >
            Thresholding (Hysteresis)
          </Link>
          <Link 
            to="/live-docs/canny" 
            className={`btn ${currentDemo === 'canny' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '10px 16px', fontSize: '0.88rem' }}
          >
            Canny Edge Detection
          </Link>
          <Link 
            to="/live-docs/sobel" 
            className={`btn ${currentDemo === 'sobel' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '10px 16px', fontSize: '0.88rem' }}
          >
            Sobel Edge Detection
          </Link>
          <Link 
            to="/live-docs/laplacian" 
            className={`btn ${currentDemo === 'laplacian' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '10px 16px', fontSize: '0.88rem' }}
          >
            Laplacian (LoG)
          </Link>
          <Link 
            to="/live-docs/harris" 
            className={`btn ${currentDemo === 'harris' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '10px 16px', fontSize: '0.88rem' }}
          >
            Harris Corner Detector
          </Link>
          <Link 
            to="/live-docs/nms" 
            className={`btn ${currentDemo === 'nms' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '10px 16px', fontSize: '0.88rem' }}
          >
            Non-maximum Suppression
          </Link>
          <Link 
            to="/live-docs/erosion" 
            className={`btn ${currentDemo === 'erosion' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '10px 16px', fontSize: '0.88rem' }}
          >
            Morphological Erosion
          </Link>
          <Link 
            to="/live-docs/dilation" 
            className={`btn ${currentDemo === 'dilation' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '10px 16px', fontSize: '0.88rem' }}
          >
            Morphological Dilation
          </Link>
          <Link 
            to="/live-docs/opening" 
            className={`btn ${currentDemo === 'opening' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '10px 16px', fontSize: '0.88rem' }}
          >
            Morphological Opening
          </Link>
          <Link 
            to="/live-docs/closing" 
            className={`btn ${currentDemo === 'closing' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '10px 16px', fontSize: '0.88rem' }}
          >
            Morphological Closing
          </Link>
        </div>
      </div>
    </div>
  );
}
