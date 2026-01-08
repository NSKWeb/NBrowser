// Client-side Fingerprint Generator for Nika Browser
// Generates realistic browser fingerprints for profile masking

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

export interface FingerprintOptions {
  devicePreset?: string;
  customUserAgent?: string;
  language?: string;
  timezone?: string;
  customFonts?: string[];
  avoidFingerprinting?: boolean;
}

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

export class ClientFingerprintGenerator {
  /**
   * Generate a complete browser fingerprint on the client side
   */
  async generateFingerprint(
    profileId: string, 
    options: FingerprintOptions = {}
  ): Promise<BrowserFingerprint> {
    // Get device preset
    const devicePreset = options.devicePreset 
      ? DEVICE_PRESETS[options.devicePreset] 
      : this.getRandomDevicePreset();
    
    // Get locale settings
    const localeSettings = this.generateLocaleSettings(options.language, options.timezone);
    
    // Get user agent (prefer custom, otherwise use navigator)
    const userAgent = options.customUserAgent || navigator.userAgent;
    
    // Generate WebGL data
    const webglData = this.generateWebGLData(profileId);
    
    // Generate plugins
    const plugins = this.generatePlugins();
    
    // Generate fonts
    const fonts = this.generateFonts(options.customFonts);
    
    // Generate media devices
    const mediaDevices = await this.generateMediaDevices();
    
    // Generate battery data
    const batteryData = this.generateBatteryData();
    
    // Generate connection data
    const connectionData = this.generateConnectionData();
    
    // Calculate timezone offset
    const timezoneOffset = this.calculateTimezoneOffset(localeSettings.timezone);
    
    // Generate canvas fingerprint
    const canvasFingerprint = this.generateCanvasFingerprint(profileId);
    
    // Generate fingerprint
    const fingerprint: BrowserFingerprint = {
      // User Agent & Platform
      userAgent,
      platform: devicePreset.platform,
      platformVersion: this.getPlatformVersion(),
      
      // Navigator Properties
      vendor: this.getVendor(),
      language: localeSettings.language,
      languages: localeSettings.languages,
      timezone: localeSettings.timezone,
      timezoneOffset,
      
      // Device Info
      screenWidth: devicePreset.screenWidth,
      screenHeight: devicePreset.screenHeight,
      screenColorDepth: screen.colorDepth || 24,
      devicePixelRatio: devicePreset.devicePixelRatio,
      screenOrientation: this.getScreenOrientation(devicePreset.screenWidth, devicePreset.screenHeight),
      
      // Hardware
      hardwareConcurrency: devicePreset.hardwareConcurrency,
      deviceMemory: devicePreset.deviceMemory,
      maxTouchPoints: devicePreset.maxTouchPoints,
      
      // Features
      webgl: webglData,
      
      canvas: {
        fingerprint: canvasFingerprint,
        width: 400,
        height: 200
      },
      
      fonts,
      plugins,
      
      mediaDevices,
      battery: batteryData,
      
      // Behavior
      doNotTrack: navigator.doNotTrack || '0',
      cookieEnabled: navigator.cookieEnabled || true,
      jsEnabled: true,
      onLine: navigator.onLine,
      
      // Connection
      connection: connectionData,
      
      // Misc
      webdriver: false, // Should always be false for stealth
    };
    
    // Add OS-specific properties
    const platform = navigator.platform?.toLowerCase() || '';
    if (platform.includes('win')) {
      fingerprint.oscpu = 'Windows NT 10.0';
    } else if (platform.includes('mac')) {
      fingerprint.buildID = '15D21';
    } else if (platform.includes('linux')) {
      fingerprint.oscpu = 'Linux x86_64';
    }
    
    return fingerprint;
  }

  /**
   * Get a random device preset
   */
  private getRandomDevicePreset(): DevicePreset {
    const presets = Object.values(DEVICE_PRESETS);
    return presets[Math.floor(Math.random() * presets.length)];
  }

  /**
   * Generate locale settings
   */
  private generateLocaleSettings(preferredLanguage?: string, preferredTimezone?: string): LocaleSettings {
    let language;
    
    if (preferredLanguage) {
      language = LANGUAGES.find(lang => lang.code === preferredLanguage) || LANGUAGES[0];
    } else {
      // Weight English more heavily
      const languages = [...LANGUAGES];
      languages.push(...Array(3).fill(LANGUAGES.find(l => l.code.startsWith('en')) || LANGUAGES[0]));
      language = languages[Math.floor(Math.random() * languages.length)];
    }
    
    let timezone;
    if (preferredTimezone) {
      timezone = preferredTimezone;
    } else {
      timezone = language.timezone || TIMEZONES[Math.floor(Math.random() * TIMEZONES.length)];
    }
    
    const languages = [language.code];
    if (language.code.startsWith('en') && Math.random() > 0.3) {
      languages.push('en');
    }
    
    return {
      timezone,
      language: language.code,
      languages,
      locale: language.code.replace('-', '_'),
      numberFormat: this.getNumberFormat(language.code),
      dateFormat: this.getDateFormat(language.code)
    };
  }

  /**
   * Generate WebGL data
   */
  private generateWebGLData(profileId: string) {
    const vendorInfo = WEBGL_VENDORS[Math.floor(Math.random() * WEBGL_VENDORS.length)];
    const extensions = [...COMMON_WEBGL_EXTENSIONS];
    
    // Add some randomness to extensions
    const numExtensions = Math.floor(Math.random() * 5) + 10; // 10-14 extensions
    const shuffled = extensions.sort(() => 0.5 - Math.random());
    const selectedExtensions = shuffled.slice(0, numExtensions);
    
    return {
      vendor: vendorInfo.vendor,
      renderer: vendorInfo.renderer,
      shadingLanguageVersion: 'WebGL GLSL ES 3.0 (OpenGL ES GLSL ES 3.0 Chromium)',
      extensions: selectedExtensions
    };
  }

  /**
   * Generate plugins
   */
  private generatePlugins() {
    return [...FAKE_PLUGINS];
  }

  /**
   * Generate font list
   */
  private generateFonts(customFonts?: string[]) {
    const baseFonts = [...COMMON_FONTS];
    let fonts = baseFonts;
    
    if (customFonts && customFonts.length > 0) {
      fonts = [...baseFonts, ...customFonts];
    }
    
    // Return a subset to make it more realistic
    const numFonts = Math.floor(Math.random() * 20) + 10; // 10-29 fonts
    return fonts.slice(0, numFonts);
  }

  /**
   * Generate media device information
   */
  private async generateMediaDevices() {
    try {
      if (navigator.mediaDevices?.enumerateDevices) {
        const devices = await navigator.mediaDevices.enumerateDevices();
        return {
          audioInputs: devices.filter(d => d.kind === 'audioinput').length,
          audioOutputs: devices.filter(d => d.kind === 'audiooutput').length,
          videoInputs: devices.filter(d => d.kind === 'videoinput').length,
        };
      }
    } catch (error) {
      console.warn('Could not enumerate media devices:', error);
    }
    
    // Fallback random values
    return {
      audioInputs: Math.floor(Math.random() * 3),
      audioOutputs: Math.floor(Math.random() * 3),
      videoInputs: Math.floor(Math.random() * 2),
    };
  }

  /**
   * Generate battery data
   */
  private generateBatteryData() {
    return {
      charging: Math.random() > 0.5,
      level: Math.random(),
      chargingTime: Math.floor(Math.random() * 3600) + 1800, // 30min - 2hrs
      dischargingTime: Math.floor(Math.random() * 5400) + 1800, // 30min - 2hrs
    };
  }

  /**
   * Generate connection data
   */
  private generateConnectionData() {
    const connectionTypes = ['4g', '3g', '2g', 'slow-2g'];
    const effectiveType = connectionTypes[Math.floor(Math.random() * connectionTypes.length)];
    
    const speeds = {
      '4g': { downlink: Math.random() * 45 + 5, rtt: Math.floor(Math.random() * 80) + 20 },
      '3g': { downlink: Math.random() * 9.6 + 0.4, rtt: Math.floor(Math.random() * 200) + 100 },
      '2g': { downlink: Math.random() * 0.35 + 0.05, rtt: Math.floor(Math.random() * 700) + 300 },
      'slow-2g': { downlink: Math.random() * 0.03 + 0.02, rtt: Math.floor(Math.random() * 1000) + 1000 },
    };
    
    const speed = speeds[effectiveType as keyof typeof speeds];
    
    return {
      effectiveType,
      downlink: speed.downlink,
      rtt: speed.rtt,
      saveData: Math.random() > 0.8,
    };
  }

  /**
   * Generate canvas fingerprint
   */
  private generateCanvasFingerprint(profileId: string): string {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return '';
      
      canvas.width = 400;
      canvas.height = 200;
      
      // Draw text with different fonts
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
      const hash = this.simpleHash(profileId + Date.now());
      ctx.fillStyle = `rgba(${hash % 256}, ${(hash >> 8) % 256}, ${(hash >> 16) % 256}, 0.8)`;
      ctx.beginPath();
      ctx.arc(300, 75, 25, 0, Math.PI * 2);
      ctx.fill();
      
      return canvas.toDataURL();
    } catch (error) {
      console.warn('Could not generate canvas fingerprint:', error);
      return '';
    }
  }

  /**
   * Simple hash function
   */
  private simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  /**
   * Get vendor based on browser
   */
  private getVendor(): string {
    const userAgent = navigator.userAgent.toLowerCase();
    if (userAgent.includes('chrome')) return 'Google Inc.';
    if (userAgent.includes('firefox')) return '';
    if (userAgent.includes('safari')) return 'Apple Computer, Inc.';
    if (userAgent.includes('edge')) return 'Microsoft Corporation';
    return 'Google Inc.';
  }

  /**
   * Calculate timezone offset
   */
  private calculateTimezoneOffset(timezone: string): number {
    try {
      const now = new Date();
      const tzTime = new Date(now.toLocaleString("en-US", { timeZone: timezone }));
      return tzTime.getTimezoneOffset();
    } catch {
      return new Date().getTimezoneOffset(); // Fallback to current timezone
    }
  }

  /**
   * Get screen orientation
   */
  private getScreenOrientation(width: number, height: number): string {
    return width > height ? 'landscape-primary' : 'portrait-primary';
  }

  /**
   * Get platform version
   */
  private getPlatformVersion(): string {
    const platform = navigator.platform?.toLowerCase() || '';
    if (platform.includes('win')) return '10.0';
    if (platform.includes('mac')) return '10.15.7';
    if (platform.includes('linux')) return 'x86_64';
    return 'unknown';
  }

  /**
   * Get number format for locale
   */
  private getNumberFormat(locale: string): string {
    if (locale.startsWith('en-US')) return '#,##0.00';
    if (locale.startsWith('de-') || locale.startsWith('fr-')) return '#,##0.00';
    if (locale.startsWith('ja-') || locale.startsWith('zh-')) return '#,##0.00';
    return '#,##0.00';
  }

  /**
   * Get date format for locale
   */
  private getDateFormat(locale: string): string {
    if (locale.startsWith('en-US')) return 'MM/DD/YYYY';
    if (locale.startsWith('en-GB') || locale.startsWith('de-')) return 'DD/MM/YYYY';
    if (locale.startsWith('ja-')) return 'YYYY/MM/DD';
    return 'MM/DD/YYYY';
  }
}

export const fingerprintGenerator = new ClientFingerprintGenerator();