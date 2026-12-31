export const PRESET_CATEGORIES = [
  { id: 'all', label: 'All Presets' },
  { id: 'id-docs', label: 'Passports & IDs' },
  { id: 'social', label: 'Social Media' },
  { id: 'mobile', label: 'Smartphones' },
  { id: 'tablet', label: 'Tablets' },
  { id: 'desktop', label: 'Desktops & Displays' },
  { id: 'print', label: 'Print & Paper' },
  { id: 'custom', label: 'Custom' }
];

export const PRESETS = [
  // Passports & Government ID Documents
  {
    id: 'passport-us',
    name: 'US Passport / Visa (2×2")',
    category: 'id-docs',
    platform: 'US Gov',
    width: 600,
    height: 600,
    aspectRatio: '1:1',
    deviceType: 'print',
    recommendedMode: 'pad',
    description: '2 x 2 in (51 x 51 mm) @ 300 DPI, white background standard'
  },
  {
    id: 'passport-schengen-eu',
    name: 'Schengen / EU / UK Passport (35×45mm)',
    category: 'id-docs',
    platform: 'EU / UK',
    width: 413,
    height: 531,
    aspectRatio: '35:45',
    deviceType: 'print',
    recommendedMode: 'pad',
    description: '35 x 45 mm @ 300 DPI biometric standard for UK, Schengen, Europe'
  },
  {
    id: 'passport-india',
    name: 'Indian Passport / OCI (35×35mm)',
    category: 'id-docs',
    platform: 'India Gov',
    width: 413,
    height: 413,
    aspectRatio: '1:1',
    deviceType: 'print',
    recommendedMode: 'pad',
    description: '35 x 35 mm (2 x 2" also accepted) @ 300 DPI'
  },
  {
    id: 'passport-india-portal',
    name: 'Indian Gov Portal (35×45mm / <50KB)',
    category: 'id-docs',
    platform: 'Passport Seva',
    width: 413,
    height: 531,
    aspectRatio: '35:45',
    deviceType: 'print',
    recommendedMode: 'pad',
    description: '35 x 45 mm, strict JPEG format, size must be 20 KB to 50 KB'
  },
  {
    id: 'id-cr80',
    name: 'Driver License / National ID (CR80)',
    category: 'id-docs',
    platform: 'ISO ID',
    width: 1011,
    height: 638,
    aspectRatio: '1.58:1',
    deviceType: 'print',
    recommendedMode: 'crop',
    description: '85.6 x 53.98 mm (credit card size) @ 300 DPI'
  },
  {
    id: 'passport-canada',
    name: 'Canada Passport (50×70mm)',
    category: 'id-docs',
    platform: 'Canada Gov',
    width: 591,
    height: 827,
    aspectRatio: '5:7',
    deviceType: 'print',
    recommendedMode: 'pad',
    description: '50 x 70 mm (2 x 2.75 in) @ 300 DPI'
  },
  {
    id: 'visa-china',
    name: 'China Visa Photo (33×48mm)',
    category: 'id-docs',
    platform: 'China Gov',
    width: 390,
    height: 567,
    aspectRatio: '33:48',
    deviceType: 'print',
    recommendedMode: 'pad',
    description: '33 x 48 mm @ 300 DPI official consulate specification'
  },
  {
    id: 'visa-japan',
    name: 'Japan Visa / Residence (30×40mm)',
    category: 'id-docs',
    platform: 'Japan Gov',
    width: 354,
    height: 472,
    aspectRatio: '3:4',
    deviceType: 'print',
    recommendedMode: 'pad',
    description: '30 x 40 mm @ 300 DPI immigration standard'
  },
  {
    id: 'photo-stamp',
    name: 'Mini Stamp Size (25×30mm)',
    category: 'id-docs',
    platform: 'ID Stamp',
    width: 295,
    height: 354,
    aspectRatio: '5:6',
    deviceType: 'print',
    recommendedMode: 'pad',
    description: '25 x 30 mm miniature stamp photo'
  },
  {
    id: 'photo-wallet',
    name: 'Wallet Size Photo (2.5×3.5")',
    category: 'id-docs',
    platform: 'Print',
    width: 750,
    height: 1050,
    aspectRatio: '5:7',
    deviceType: 'print',
    recommendedMode: 'crop',
    description: '2.5 x 3.5 inches @ 300 DPI classic keepsake print'
  },
  {
    id: 'id-signature',
    name: 'Application Signature Box (140×60px)',
    category: 'id-docs',
    platform: 'Gov Portal',
    width: 280,
    height: 120,
    aspectRatio: '7:3',
    deviceType: 'print',
    recommendedMode: 'pad',
    description: 'Strict 10 KB to 20 KB signature box for online exams/portals'
  },
  // Social Media
  {
    id: 'ig-square',
    name: 'Instagram Post (Square)',
    category: 'social',
    platform: 'Instagram',
    width: 1080,
    height: 1080,
    aspectRatio: '1:1',
    deviceType: 'mobile',
    recommendedMode: 'crop',
    description: 'Standard square feed post'
  },
  {
    id: 'ig-portrait',
    name: 'Instagram Portrait',
    category: 'social',
    platform: 'Instagram',
    width: 1080,
    height: 1350,
    aspectRatio: '4:5',
    deviceType: 'mobile',
    recommendedMode: 'crop',
    description: 'High-engagement portrait feed post'
  },
  {
    id: 'ig-story',
    name: 'Instagram Story / Reel',
    category: 'social',
    platform: 'Instagram',
    width: 1080,
    height: 1920,
    aspectRatio: '9:16',
    deviceType: 'mobile',
    recommendedMode: 'pad-blur',
    description: 'Full screen vertical story or reel'
  },
  {
    id: 'tiktok-video',
    name: 'TikTok Video / Reel',
    category: 'social',
    platform: 'TikTok',
    width: 1080,
    height: 1920,
    aspectRatio: '9:16',
    deviceType: 'mobile',
    recommendedMode: 'crop',
    description: 'TikTok vertical cover and video'
  },
  {
    id: 'yt-thumb',
    name: 'YouTube Thumbnail',
    category: 'social',
    platform: 'YouTube',
    width: 1280,
    height: 720,
    aspectRatio: '16:9',
    deviceType: 'desktop',
    recommendedMode: 'crop',
    description: 'HD video thumbnail standard'
  },
  {
    id: 'yt-banner',
    name: 'YouTube Channel Banner',
    category: 'social',
    platform: 'YouTube',
    width: 2560,
    height: 1440,
    aspectRatio: '16:9',
    deviceType: 'desktop',
    recommendedMode: 'pad',
    description: 'Full channel banner artwork'
  },
  {
    id: 'x-post',
    name: 'X (Twitter) Post',
    category: 'social',
    platform: 'Twitter',
    width: 1200,
    height: 675,
    aspectRatio: '16:9',
    deviceType: 'mobile',
    recommendedMode: 'crop',
    description: 'Optimal in-stream landscape image'
  },
  {
    id: 'x-header',
    name: 'X (Twitter) Header',
    category: 'social',
    platform: 'Twitter',
    width: 1500,
    height: 500,
    aspectRatio: '3:1',
    deviceType: 'desktop',
    recommendedMode: 'crop',
    description: 'Profile panoramic header'
  },
  {
    id: 'fb-post',
    name: 'Facebook Shared Image',
    category: 'social',
    platform: 'Facebook',
    width: 1200,
    height: 630,
    aspectRatio: '1.91:1',
    deviceType: 'desktop',
    recommendedMode: 'crop',
    description: 'Standard link and feed graphic'
  },
  {
    id: 'fb-cover',
    name: 'Facebook Cover Photo',
    category: 'social',
    platform: 'Facebook',
    width: 820,
    height: 312,
    aspectRatio: '2.63:1',
    deviceType: 'desktop',
    recommendedMode: 'crop',
    description: 'Desktop Facebook profile cover'
  },
  {
    id: 'linkedin-banner',
    name: 'LinkedIn Background Banner',
    category: 'social',
    platform: 'LinkedIn',
    width: 1584,
    height: 396,
    aspectRatio: '4:1',
    deviceType: 'desktop',
    recommendedMode: 'crop',
    description: 'Personal profile header banner'
  },
  {
    id: 'pinterest-pin',
    name: 'Pinterest Standard Pin',
    category: 'social',
    platform: 'Pinterest',
    width: 1000,
    height: 1500,
    aspectRatio: '2:3',
    deviceType: 'mobile',
    recommendedMode: 'pad-blur',
    description: 'High visibility vertical pin'
  },

  // Smartphones
  {
    id: 'phone-iphone16promax',
    name: 'iPhone 16 Pro Max',
    category: 'mobile',
    platform: 'Apple',
    width: 1320,
    height: 2868,
    aspectRatio: '19.5:9',
    deviceType: 'phone',
    recommendedMode: 'pad-blur',
    description: '6.9" Super Retina XDR'
  },
  {
    id: 'phone-iphone16',
    name: 'iPhone 16 / 15 Pro',
    category: 'mobile',
    platform: 'Apple',
    width: 1179,
    height: 2556,
    aspectRatio: '19.5:9',
    deviceType: 'phone',
    recommendedMode: 'pad-blur',
    description: '6.1" OLED Retina Display'
  },
  {
    id: 'phone-s24ultra',
    name: 'Samsung Galaxy S24 Ultra',
    category: 'mobile',
    platform: 'Samsung',
    width: 1440,
    height: 3120,
    aspectRatio: '19.5:9',
    deviceType: 'phone',
    recommendedMode: 'pad-blur',
    description: '6.8" Dynamic AMOLED 2X'
  },
  {
    id: 'phone-pixel9pro',
    name: 'Google Pixel 9 Pro',
    category: 'mobile',
    platform: 'Google',
    width: 1280,
    height: 2856,
    aspectRatio: '20:9',
    deviceType: 'phone',
    recommendedMode: 'pad-blur',
    description: '6.3" Super Actua Display'
  },
  {
    id: 'phone-standard-fhd',
    name: 'Standard Smartphone (FHD)',
    category: 'mobile',
    platform: 'Universal',
    width: 1080,
    height: 1920,
    aspectRatio: '9:16',
    deviceType: 'phone',
    recommendedMode: 'pad-blur',
    description: 'Standard 1080p mobile screen'
  },

  // Tablets
  {
    id: 'tablet-ipadpro129',
    name: 'iPad Pro 12.9"',
    category: 'tablet',
    platform: 'Apple',
    width: 2048,
    height: 2732,
    aspectRatio: '4:3',
    deviceType: 'tablet',
    recommendedMode: 'pad-blur',
    description: 'Liquid Retina XDR'
  },
  {
    id: 'tablet-ipadair',
    name: 'iPad Air 11"',
    category: 'tablet',
    platform: 'Apple',
    width: 1640,
    height: 2360,
    aspectRatio: '1.44:1',
    deviceType: 'tablet',
    recommendedMode: 'pad-blur',
    description: '11-inch Liquid Retina'
  },
  {
    id: 'tablet-tabs9',
    name: 'Galaxy Tab S9',
    category: 'tablet',
    platform: 'Samsung',
    width: 1600,
    height: 2560,
    aspectRatio: '16:10',
    deviceType: 'tablet',
    recommendedMode: 'pad-blur',
    description: '11-inch 120Hz AMOLED'
  },

  // Desktops & Displays
  {
    id: 'display-4k',
    name: '4K Ultra HD Monitor',
    category: 'desktop',
    platform: 'Display',
    width: 3840,
    height: 2160,
    aspectRatio: '16:9',
    deviceType: 'monitor',
    recommendedMode: 'pad',
    description: '3840 x 2160 UHD wallpaper / presentation'
  },
  {
    id: 'display-2k',
    name: '2K QHD Display',
    category: 'desktop',
    platform: 'Display',
    width: 2560,
    height: 1440,
    aspectRatio: '16:9',
    deviceType: 'monitor',
    recommendedMode: 'pad',
    description: 'Standard high-res desktop monitor'
  },
  {
    id: 'display-fhd',
    name: 'Full HD 1080p',
    category: 'desktop',
    platform: 'Display',
    width: 1920,
    height: 1080,
    aspectRatio: '16:9',
    deviceType: 'monitor',
    recommendedMode: 'pad',
    description: 'Most common desktop screen size'
  },
  {
    id: 'laptop-mbp16',
    name: 'MacBook Pro 16"',
    category: 'desktop',
    platform: 'Apple',
    width: 3456,
    height: 2234,
    aspectRatio: '16:10.3',
    deviceType: 'laptop',
    recommendedMode: 'crop',
    description: 'Liquid Retina XDR wallpaper'
  },
  {
    id: 'laptop-mba13',
    name: 'MacBook Air 13"',
    category: 'desktop',
    platform: 'Apple',
    width: 2560,
    height: 1664,
    aspectRatio: '16:10.4',
    deviceType: 'laptop',
    recommendedMode: 'crop',
    description: 'Liquid Retina display'
  },
  {
    id: 'display-ultrawide',
    name: 'Ultrawide 21:9',
    category: 'desktop',
    platform: 'Display',
    width: 3440,
    height: 1440,
    aspectRatio: '21:9',
    deviceType: 'monitor',
    recommendedMode: 'pad-blur',
    description: 'Curved ultrawide immersive monitor'
  },

  // Print & Paper (at 300 DPI)
  {
    id: 'print-a4',
    name: 'A4 Document (300 DPI)',
    category: 'print',
    platform: 'Print',
    width: 2480,
    height: 3508,
    aspectRatio: '1:1.414',
    deviceType: 'print',
    recommendedMode: 'pad',
    description: '210 x 297 mm international standard'
  },
  {
    id: 'print-letter',
    name: 'US Letter (300 DPI)',
    category: 'print',
    platform: 'Print',
    width: 2550,
    height: 3300,
    aspectRatio: '1:1.29',
    deviceType: 'print',
    recommendedMode: 'pad',
    description: '8.5 x 11 inches document print'
  },
  {
    id: 'print-4x6',
    name: '4" × 6" Postcard Photo (300 DPI)',
    category: 'print',
    platform: 'Print',
    width: 1200,
    height: 1800,
    aspectRatio: '2:3',
    deviceType: 'print',
    recommendedMode: 'crop',
    description: 'Standard 4 × 6 inch photographic postcard print'
  },
  {
    id: 'print-5x7',
    name: '5" × 7" Photo Print (300 DPI)',
    category: 'print',
    platform: 'Print',
    width: 1500,
    height: 2100,
    aspectRatio: '5:7',
    deviceType: 'print',
    recommendedMode: 'crop',
    description: 'Medium 5 × 7 inch framed portrait print'
  }
];

export const FITTING_MODES = [
  {
    id: 'pad',
    name: 'Padding (Fit / Letterbox)',
    description: 'Retains 100% of your image without cutting any pixels. Adds borders around edges.',
    badge: 'Zero Loss'
  },
  {
    id: 'crop',
    name: 'Smart Crop (Fill / Cover)',
    description: 'Fills the entire screen seamlessly. Focus on the main subject with 9-point anchor or custom focal drag.',
    badge: 'Seamless'
  },
  {
    id: 'stretch',
    name: 'Stretch (Exact Fill)',
    description: 'Stretches or compresses image to exact bounds (aspect ratio is altered).',
    badge: 'Distorted'
  }
];

export const PADDING_BACKGROUND_TYPES = [
  { id: 'blur', name: 'Blurred Original', description: 'Modern aesthetic using softened background from photo' },
  { id: 'solid', name: 'Solid Color', description: 'Clean solid fill (white, black, custom hex)' },
  { id: 'transparent', name: 'Transparent', description: 'PNG transparent canvas for design assets' }
];

export const ANCHOR_POINTS = [
  { id: 'top-left', label: 'Top Left', x: 0, y: 0 },
  { id: 'top', label: 'Top Center', x: 0.5, y: 0 },
  { id: 'top-right', label: 'Top Right', x: 1, y: 0 },
  { id: 'center-left', label: 'Center Left', x: 0, y: 0.5 },
  { id: 'center', label: 'Center', x: 0.5, y: 0.5 },
  { id: 'center-right', label: 'Center Right', x: 1, y: 0.5 },
  { id: 'bottom-left', label: 'Bottom Left', x: 0, y: 1 },
  { id: 'bottom', label: 'Bottom Center', x: 0.5, y: 1 },
  { id: 'bottom-right', label: 'Bottom Right', x: 1, y: 1 }
];
