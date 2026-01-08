// Browser Fingerprint Interface
export interface BrowserFingerprint {
  // User Agent & Platform
  userAgent: string;
  platform: string;
  platformVersion: string;
  
  // Navigator Properties
  vendor: string;
  language: string;
  languages: string[];
  timezone: string;
  timezoneOffset: number;
  
  // Device Info
  screenWidth: number;
  screenHeight: number;
  screenColorDepth: number;
  devicePixelRatio: number;
  screenOrientation: string;
  
  // Hardware
  hardwareConcurrency: number;
  deviceMemory: number;
  maxTouchPoints: number;
  
  // Features
  webgl: {
    vendor: string;
    renderer: string;
    shadingLanguageVersion: string;
    extensions: string[];
  };
  
  canvas: {
    fingerprint: string;
    width: number;
    height: number;
  };
  
  fonts: string[];
  plugins: Array<{
    name: string;
    description: string;
    filename: string;
    version: string;
  }>;
  
  mediaDevices: {
    audioInputs: number;
    audioOutputs: number;
    videoInputs: number;
  };
  
  battery: {
    charging: boolean;
    level: number;
    chargingTime: number;
    dischargingTime: number;
  };
  
  // Behavior
  doNotTrack: string | null;
  cookieEnabled: boolean;
  jsEnabled: boolean;
  onLine: boolean;
  
  // Connection
  connection: {
    effectiveType: string;
    downlink: number;
    rtt: number;
    saveData: boolean;
  };
  
  // Misc
  buildID?: string;
  oscpu?: string;
  webdriver: boolean;
}

// Device Presets
export interface DevicePreset {
  name: string;
  screenWidth: number;
  screenHeight: number;
  devicePixelRatio: number;
  hardwareConcurrency: number;
  deviceMemory: number;
  maxTouchPoints: number;
  platform: string;
  userAgent: string;
  vendor: string;
}

export const DEVICE_PRESETS: Record<string, DevicePreset> = {
  'MacBook Pro 14': {
    name: 'MacBook Pro 14"',
    screenWidth: 3024,
    screenHeight: 1964,
    devicePixelRatio: 2,
    hardwareConcurrency: 8,
    deviceMemory: 16,
    maxTouchPoints: 0,
    platform: 'MacIntel',
    userAgent: 'MacBook Pro',
    vendor: 'Apple'
  },
  'MacBook Pro 16': {
    name: 'MacBook Pro 16"',
    screenWidth: 3456,
    screenHeight: 2234,
    devicePixelRatio: 2,
    hardwareConcurrency: 10,
    deviceMemory: 32,
    maxTouchPoints: 0,
    platform: 'MacIntel',
    userAgent: 'MacBook Pro',
    vendor: 'Apple'
  },
  'Windows Desktop': {
    name: 'Windows Desktop',
    screenWidth: 1920,
    screenHeight: 1080,
    devicePixelRatio: 1,
    hardwareConcurrency: 8,
    deviceMemory: 16,
    maxTouchPoints: 0,
    platform: 'Win32',
    userAgent: 'Windows',
    vendor: 'PC'
  },
  'Windows Desktop 4K': {
    name: 'Windows Desktop 4K',
    screenWidth: 3840,
    screenHeight: 2160,
    devicePixelRatio: 1,
    hardwareConcurrency: 12,
    deviceMemory: 32,
    maxTouchPoints: 0,
    platform: 'Win32',
    userAgent: 'Windows',
    vendor: 'PC'
  },
  'iPhone 15': {
    name: 'iPhone 15',
    screenWidth: 1179,
    screenHeight: 2556,
    devicePixelRatio: 3,
    hardwareConcurrency: 6,
    deviceMemory: 6,
    maxTouchPoints: 5,
    platform: 'iPhone',
    userAgent: 'iPhone',
    vendor: 'Apple'
  },
  'iPhone 15 Pro Max': {
    name: 'iPhone 15 Pro Max',
    screenWidth: 1290,
    screenHeight: 2796,
    devicePixelRatio: 3,
    hardwareConcurrency: 6,
    deviceMemory: 8,
    maxTouchPoints: 5,
    platform: 'iPhone',
    userAgent: 'iPhone',
    vendor: 'Apple'
  },
  'Samsung Galaxy S24': {
    name: 'Samsung Galaxy S24',
    screenWidth: 1080,
    screenHeight: 2340,
    devicePixelRatio: 3,
    hardwareConcurrency: 8,
    deviceMemory: 12,
    maxTouchPoints: 10,
    platform: 'Linux armv8l',
    userAgent: 'Android',
    vendor: 'Samsung'
  },
  'Google Pixel 8': {
    name: 'Google Pixel 8',
    screenWidth: 1080,
    screenHeight: 2400,
    devicePixelRatio: 3,
    hardwareConcurrency: 8,
    deviceMemory: 8,
    maxTouchPoints: 10,
    platform: 'Linux armv8l',
    userAgent: 'Android',
    vendor: 'Google'
  },
  'iPad Pro': {
    name: 'iPad Pro',
    screenWidth: 1024,
    screenHeight: 1366,
    devicePixelRatio: 2,
    hardwareConcurrency: 8,
    deviceMemory: 8,
    maxTouchPoints: 5,
    platform: 'iPad',
    userAgent: 'iPad',
    vendor: 'Apple'
  },
  'Samsung Galaxy Tab': {
    name: 'Samsung Galaxy Tab',
    screenWidth: 1600,
    screenHeight: 2560,
    devicePixelRatio: 2,
    hardwareConcurrency: 8,
    deviceMemory: 6,
    maxTouchPoints: 10,
    platform: 'Linux armv8l',
    userAgent: 'Android',
    vendor: 'Samsung'
  }
};

// Locale Settings
export interface LocaleSettings {
  timezone: string;
  language: string;
  languages: string[];
  locale: string;
  numberFormat: string;
  dateFormat: string;
}

export const TIMEZONES = [
  'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'America/Phoenix', 'America/Anchorage', 'Pacific/Honolulu',
  'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Europe/Madrid', 'Europe/Rome',
  'Europe/Moscow', 'Europe/Istanbul', 'Europe/Athens',
  'Asia/Tokyo', 'Asia/Shanghai', 'Asia/Hong_Kong', 'Asia/Singapore', 'Asia/Seoul',
  'Asia/Bangkok', 'Asia/Dubai', 'Asia/Kolkata',
  'Australia/Sydney', 'Australia/Melbourne', 'Australia/Perth', 'Pacific/Auckland',
  'America/Sao_Paulo', 'America/Mexico_City', 'America/Bogota', 'America/Lima',
  'Africa/Johannesburg', 'Africa/Cairo', 'Africa/Lagos', 'Africa/Nairobi'
];

export const LANGUAGES = [
  { code: 'en-US', name: 'English (United States)', timezone: 'America/New_York' },
  { code: 'en-GB', name: 'English (United Kingdom)', timezone: 'Europe/London' },
  { code: 'en-CA', name: 'English (Canada)', timezone: 'America/Toronto' },
  { code: 'en-AU', name: 'English (Australia)', timezone: 'Australia/Sydney' },
  { code: 'fr-FR', name: 'Français (France)', timezone: 'Europe/Paris' },
  { code: 'de-DE', name: 'Deutsch (Deutschland)', timezone: 'Europe/Berlin' },
  { code: 'es-ES', name: 'Español (España)', timezone: 'Europe/Madrid' },
  { code: 'it-IT', name: 'Italiano (Italia)', timezone: 'Europe/Rome' },
  { code: 'pt-BR', name: 'Português (Brasil)', timezone: 'America/Sao_Paulo' },
  { code: 'ru-RU', name: 'Русский (Россия)', timezone: 'Europe/Moscow' },
  { code: 'ja-JP', name: '日本語 (日本)', timezone: 'Asia/Tokyo' },
  { code: 'zh-CN', name: '中文 (简体)', timezone: 'Asia/Shanghai' },
  { code: 'zh-TW', name: '中文 (繁體)', timezone: 'Asia/Taipei' },
  { code: 'ko-KR', name: '한국어 (대한민국)', timezone: 'Asia/Seoul' },
  { code: 'ar-SA', name: 'العربية (السعودية)', timezone: 'Asia/Riyadh' },
  { code: 'hi-IN', name: 'हिन्दी (भारत)', timezone: 'Asia/Kolkata' },
  { code: 'th-TH', name: 'ไทย (ประเทศไทย)', timezone: 'Asia/Bangkok' },
  { code: 'vi-VN', name: 'Tiếng Việt (Việt Nam)', timezone: 'Asia/Ho_Chi_Minh' },
  { code: 'tr-TR', name: 'Türkçe (Türkiye)', timezone: 'Europe/Istanbul' },
  { code: 'pl-PL', name: 'Polski (Polska)', timezone: 'Europe/Warsaw' }
];

// Common Fonts
export const COMMON_FONTS = [
  'Arial', 'Verdana', 'Times New Roman', 'Courier New', 'Georgia', 'Palatino',
  'Trebuchet MS', 'Calibri', 'Cambria', 'Candara', 'Corbel', 'Segoe UI',
  'Helvetica', 'Tahoma', 'Impact', 'Comic Sans MS', 'Consolas', 'Lucida Console',
  'Lucida Sans', 'Lucida Sans Unicode', 'Monaco', 'Menlo', 'Optima',
  'Didot', 'Hoefler Text', 'Baskerville', 'Franklin Gothic', 'Garamond',
  'Minion Pro', 'Myriad Pro', 'Avenir', 'Avenir Next', 'Futura', 'Gill Sans',
  'Century Gothic', 'Bookman', 'Avant Garde', 'Rockwell', 'Source Sans Pro',
  'Open Sans', 'Roboto', 'Noto Sans', 'Ubuntu', 'Droid Sans', 'Lato',
  'Montserrat', 'Poppins', 'Raleway', 'Nunito', 'Inter', 'SF Pro Display',
  'SF Pro Text', 'PingFang SC', 'Hiragino Sans', 'Yu Gothic', 'Meiryo',
  'Malgun Gothic', 'Dotum', 'Gulim', 'Batang', 'SimSun', 'SimHei',
  'Microsoft YaHei', 'Microsoft JhengHei'
];

// Fake Plugins
export const FAKE_PLUGINS = [
  {
    name: 'Chrome PDF Plugin',
    description: 'Portable Document Format',
    filename: 'internal-pdf-viewer',
    version: ''
  },
  {
    name: 'Chrome PDF Viewer',
    description: '',
    filename: 'mhjfbmdgcfjbbpaeojofohoefgiehjai',
    version: ''
  },
  {
    name: 'Native Client Executable',
    description: '',
    filename: 'internal-nacl-plugin',
    version: ''
  },
  {
    name: 'Chrome PDF Viewer',
    description: 'Portable Document Format',
    filename: 'internal-pdf-viewer',
    version: '1.0.0.0'
  }
];

// WebGL Vendors and Renderers
export const WEBGL_VENDORS = [
  { vendor: 'Google Inc. (Intel)', renderer: 'ANGLE (Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0)' },
  { vendor: 'Google Inc. (NVIDIA)', renderer: 'ANGLE (NVIDIA GeForce GTX 1050 Ti Direct3D11 vs_5_0 ps_5_0)' },
  { vendor: 'Google Inc. (AMD)', renderer: 'ANGLE (AMD Radeon RX 580 Direct3D11 vs_5_0 ps_5_0)' },
  { vendor: 'Apple Inc.', renderer: 'Apple GPU' },
  { vendor: 'Intel Inc.', renderer: 'Intel(R) HD Graphics 620' },
  { vendor: 'ATI Technologies Inc.', renderer: 'AMD Radeon Pro 560X OpenGL Engine' },
  { vendor: 'NVIDIA Corporation', renderer: 'NVIDIA GeForce RTX 3070 OpenGL Engine' }
];

// WebGL Extensions
export const COMMON_WEBGL_EXTENSIONS = [
  'OES_texture_float', 'OES_texture_half_float', 'WEBGL_color_buffer_float',
  'WEBGL_depth_texture', 'OES_vertex_array_object', 'WEBGL_debug_renderer_info',
  'WEBGL_lose_context', 'WEBGL_compressed_texture_s3tc', 'WEBGL_compressed_texture_etc',
  'WEBGL_compressed_texture_astc', 'WEBGL_compressed_texture_pvrtc',
  'EXT_texture_filter_anisotropic', 'WEBKIT_EXT_texture_filter_anisotropic',
  'MOZ_WEBGL_lose_context', 'MOZ_WEBGL_debug_renderer_info'
];

// Canvas Fingerprint Generation
export function generateCanvasFingerprint(profileId: string): string {
  // Create a hash from profileId with some randomness
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  
  canvas.width = 400;
  canvas.height = 200;
  
  // Draw some text with different fonts
  ctx.textBaseline = 'top';
  ctx.font = '16px "Times New Roman"';
  ctx.fillText('Canvas fingerprint test 😎', 10, 10);
  
  ctx.font = '16px "Arial"';
  ctx.fillText('Testing canvas rendering', 10, 30);
  
  // Draw shapes
  ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
  ctx.fillRect(10, 50, 100, 50);
  
  ctx.strokeStyle = '#0000FF';
  ctx.lineWidth = 2;
  ctx.strokeRect(120, 50, 100, 50);
  
  // Add profile-specific variation
  const hash = simpleHash(profileId + Date.now());
  ctx.fillStyle = `rgba(${hash % 256}, ${(hash >> 8) % 256}, ${(hash >> 16) % 256}, 0.8)`;
  ctx.beginPath();
  ctx.arc(300, 75, 25, 0, Math.PI * 2);
  ctx.fill();
  
  return canvas.toDataURL();
}

// Simple hash function
function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}

// Generate random number in range
function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Generate random float in range
function randomFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

// Generate realistic battery data
export function generateBatteryData() {
  return {
    charging: Math.random() > 0.5,
    level: Math.random(),
    chargingTime: randomInt(3600, 7200), // 1-2 hours
    dischargingTime: randomInt(1800, 7200) // 30 min - 2 hours
  };
}

// Generate realistic connection data
export function generateConnectionData() {
  const connectionTypes = ['4g', '3g', '2g', 'slow-2g'];
  const effectiveType = connectionTypes[Math.floor(Math.random() * connectionTypes.length)];
  
  const speeds = {
    '4g': { downlink: randomFloat(5, 50), rtt: randomInt(20, 100) },
    '3g': { downlink: randomFloat(0.4, 10), rtt: randomInt(100, 300) },
    '2g': { downlink: randomFloat(0.05, 0.4), rtt: randomInt(300, 1000) },
    'slow-2g': { downlink: randomFloat(0.02, 0.05), rtt: randomInt(1000, 2000) }
  };
  
  const speed = speeds[effectiveType as keyof typeof speeds];
  
  return {
    effectiveType,
    downlink: speed.downlink,
    rtt: speed.rtt,
    saveData: Math.random() > 0.8
  };
}