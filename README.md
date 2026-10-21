# SQUISH — Precision Image Engine & Photographic Suite

> **Laboratory-grade image processing, physical biometric print generation, sub-pixel resizing, and target-size reduction. 100% Client-Side. Zero Cloud. Zero Compromise.**

---

## Quick Highlights
- **100% Client-Side Privacy**: All processing runs in browser memory and local GPU. Zero bytes leave your machine.
- **The Pipeline Tunnel**: Chain Crop/Pad $\to$ Format Conversion $\to$ Pixel Resizing $\to$ Target Reduction $\to$ Print Sheet in a single continuous in-memory pass with zero generational loss.
- **Biometric Multi-Copy Print Studio**: Print multiple copies (e.g. 6 passport photos) on standard $4 \times 6''$ photo paper, A4, or Letter. Outputs 100% true-scale vector PDFs via `jsPDF` with cutting guides and $0.5\text{ pt}$ hairlines for white-on-white scissor cutting.
- **Exact Target-KB Reducer**: Dual-loop binary search engine automatically converges on exact government portal file constraints ($<20\text{ KB}$, $<50\text{ KB}$, $<100\text{ KB}$, or custom).
- **Sub-Pixel Resizer**: Direct control over pixels, physical DPI ($72, 150, 300, 600$), millimeters, and inches.
- **Format Converter**: Lossless conversion between PNG, JPEG, and WebP with alpha-matte compositing (prevents black halos).

---

## Detailed System Manual & Whitepaper
For an in-depth architectural breakdown, algorithmic details (Shannon-Nyquist progressive decimation, 3x3 Laplacian unsharp masking, dual-loop DCT quantization convergence), and feature specifications:

👉 **[Read the Full Squish System Manual & Whitepaper](./SQUISH_SYSTEM_MANUAL.md)**

---

## Development

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Run Oxlint
npm run lint

# Production build
npm run build
```
