/**
 * Built-in High-Resolution Editorial Sample Images
 * Warm, sunlit, airy cafe, studio, and botanical aesthetic matching the reference image.
 */

function generateSampleCanvas(type, width = 2400, height = 1600) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (type === 'cafe') {
    // ----------------------------------------------------
    // Sunlit Cafe Window & Wooden Counter (Soul Coffee Style)
    // ----------------------------------------------------
    // Bright sunlit background through window
    const windowBg = ctx.createLinearGradient(0, 0, 0, height * 0.7);
    windowBg.addColorStop(0, '#fbfaf8');
    windowBg.addColorStop(0.5, '#f4f1ea');
    windowBg.addColorStop(1, '#e8e4da');
    ctx.fillStyle = windowBg;
    ctx.fillRect(0, 0, width, height);

    // Soft daylight exposure glow
    const sunGlow = ctx.createRadialGradient(width * 0.5, height * 0.3, 100, width * 0.5, height * 0.3, width * 0.6);
    sunGlow.addColorStop(0, '#ffffff');
    sunGlow.addColorStop(0.6, 'rgba(255, 255, 255, 0.4)');
    sunGlow.addColorStop(1, 'rgba(244, 241, 234, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, width, height * 0.75);

    // Hanging pendant lamps
    const lamps = [width * 0.2, width * 0.5, width * 0.8];
    lamps.forEach(lx => {
      // Cord
      ctx.strokeStyle = '#57534e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, height * 0.22);
      ctx.stroke();

      // Lamp shade (matte sage/olive ceramic)
      ctx.fillStyle = '#b7beaf';
      ctx.beginPath();
      ctx.arc(lx, height * 0.24, 45, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#9ca592';
      ctx.beginPath();
      ctx.ellipse(lx, height * 0.24, 45, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Hanging lush greenery / ferns at window
    ctx.fillStyle = '#657458';
    for (let x = width * 0.1; x < width * 0.9; x += 18) {
      if ((x % 3) === 0) {
        const gh = 90 + Math.sin(x * 0.05) * 40;
        ctx.beginPath();
        ctx.ellipse(x, height * 0.38, 5, gh * 0.5, Math.sin(x) * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Wooden bar / counter
    const wood = ctx.createLinearGradient(0, height * 0.7, 0, height);
    wood.addColorStop(0, '#c79d72');
    wood.addColorStop(0.3, '#b0855c');
    wood.addColorStop(1, '#8f6540');
    ctx.fillStyle = wood;
    ctx.fillRect(0, height * 0.7, width, height * 0.3);

    // Warm ceramic coffee cup on counter
    const cupX = width * 0.5;
    const cupY = height * 0.76;
    ctx.fillStyle = '#faf8f5';
    ctx.beginPath();
    ctx.ellipse(cupX, cupY, 70, 45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Coffee surface with latte art rosette
    ctx.fillStyle = '#5c3a21';
    ctx.beginPath();
    ctx.ellipse(cupX, cupY - 5, 55, 34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cream foam art
    ctx.strokeStyle = '#f5efe6';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cupX, cupY - 5, 24, 0, Math.PI * 2);
    ctx.stroke();

  } else if (type === 'botanical') {
    // ----------------------------------------------------
    // Fresh Botanical Garden & Earth (From Farm to Table Style)
    // ----------------------------------------------------
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#f9f8f6');
    grad.addColorStop(0.5, '#ede9e3');
    grad.addColorStop(1, '#ded7cd');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Soft sage watercolor foliage
    ctx.fillStyle = 'rgba(122, 142, 116, 0.25)';
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.ellipse(
        width * 0.2 + (i * 90),
        height * 0.45 + (Math.sin(i) * 60),
        80, 140, i * 0.3, 0, Math.PI * 2
      );
      ctx.fill();
    }

    // Olive branches & coffee berries
    ctx.strokeStyle = '#4e5b47';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(width * 0.1, height * 0.8);
    ctx.bezierCurveTo(width * 0.4, height * 0.3, width * 0.6, height * 0.6, width * 0.9, height * 0.2);
    ctx.stroke();

    // Fresh red/orange coffee cherries
    const berries = [
      [width * 0.35, height * 0.45],
      [width * 0.42, height * 0.42],
      [width * 0.52, height * 0.52],
      [width * 0.68, height * 0.38]
    ];
    berries.forEach(([bx, by]) => {
      ctx.fillStyle = '#c84b31';
      ctx.beginPath();
      ctx.arc(bx, by, 18, 0, Math.PI * 2);
      ctx.fill();
    });

  } else if (type === 'artisan') {
    // ----------------------------------------------------
    // Minimalist Studio & Artisan Ceramic Table
    // ----------------------------------------------------
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#fbfaf8');
    grad.addColorStop(0.65, '#f0eae1');
    grad.addColorStop(1, '#d8cec2');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Warm sandstone ceramic vessel
    ctx.fillStyle = '#bfa58a';
    ctx.beginPath();
    ctx.ellipse(width * 0.48, height * 0.58, 120, 220, 0, 0, Math.PI * 2);
    ctx.fill();

    // Terracotta bowl
    ctx.fillStyle = '#b2654d';
    ctx.beginPath();
    ctx.arc(width * 0.68, height * 0.68, 110, Math.PI, Math.PI * 2);
    ctx.fill();

    // Soft afternoon shadow on white linen
    ctx.fillStyle = 'rgba(74, 60, 49, 0.08)';
    ctx.beginPath();
    ctx.ellipse(width * 0.55, height * 0.82, 340, 60, 0, 0, Math.PI * 2);
    ctx.fill();

  } else {
    // ----------------------------------------------------
    // Editorial Architecture & Light Gallery
    // ----------------------------------------------------
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.5, '#f7f5f0');
    grad.addColorStop(1, '#ebe6dc');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Minimal oak doorway / frame
    ctx.fillStyle = '#3a332d';
    ctx.fillRect(width * 0.4, height * 0.2, width * 0.28, height * 0.8);

    // Sunlight slice through window
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(width * 0.45, height * 0.2);
    ctx.lineTo(width * 0.65, height * 0.2);
    ctx.lineTo(width * 0.85, height);
    ctx.lineTo(width * 0.55, height);
    ctx.closePath();
    ctx.fill();
  }

  return canvas.toDataURL('image/jpeg', 0.96);
}

export const SAMPLE_IMAGES = [
  {
    id: 'cafe',
    title: 'Soul Coffee & Window Light',
    width: 2400,
    height: 1600,
    aspect: '3:2 (Horizontal)',
    description: 'Sunlit cafe counter with hanging green plants and ceramic cups',
    getDataUrl: () => generateSampleCanvas('cafe', 2400, 1600)
  },
  {
    id: 'botanical',
    title: 'From Farm to Table Garden',
    width: 2560,
    height: 1440,
    aspect: '16:9 (Cinematic)',
    description: 'Fresh organic greenery and coffee cherry branches',
    getDataUrl: () => generateSampleCanvas('botanical', 2560, 1440)
  },
  {
    id: 'artisan',
    title: 'Artisan Ceramic Still Life',
    width: 1600,
    height: 2000,
    aspect: '4:5 (Vertical)',
    description: 'Handcrafted stoneware, linen surface and soft afternoon light',
    getDataUrl: () => generateSampleCanvas('artisan', 1600, 2000)
  },
  {
    id: 'gallery',
    title: 'Minimalist Gallery Space',
    width: 2560,
    height: 1600,
    aspect: '16:10 (Editorial)',
    description: 'Natural oak doorway and crisp architectural daylight',
    getDataUrl: () => generateSampleCanvas('gallery', 2560, 1600)
  }
];
