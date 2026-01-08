import { BrowserFingerprint, DevicePreset, LocaleSettings, Timezone, Language } from '../data/fingerprint-data.js';
import { getRandomUserAgent, UserAgent } from '../data/user-agents.js';
import { 
  DEVICE_PRESETS, 
  TIMEZONES, 
  LANGUAGES, 
  COMMON_FONTS, 
  FAKE_PLUGINS,
  WEBGL_VENDORS,
  COMMON_WEBGL_EXTENSIONS,
  generateCanvasFingerprint,
  generateBatteryData,
  generateConnectionData
} from '../data/fingerprint-data.js';

export interface FingerprintOptions {
  devicePreset?: string;
  os?: UserAgent['os']['type'];
  browser?: UserAgent['browser']['name'];
  device?: UserAgent['device']['type'];
  language?: string;
  timezone?: string;
  customFonts?: string[];
  avoidFingerprinting?: boolean;
}

export interface ValidationResult {
  isValid: boolean;
  issues: string[];
  score: number; // 0-100
  warnings: string[];
}

export interface DetectionTest {
  name: string;
  passed: boolean;
  risk: 'low' | 'medium' | 'high';
  details?: string;
}

export interface TestResults {
  passedTests: string[];
  failedTests: string[];
  detectionRisk: 'low' | 'medium' | 'high';
  tests: DetectionTest[];
  overallScore: number;
}

export class FingerprintService {
  private crypto = require('crypto');

  /**
   * Generate a complete browser fingerprint
   */
  async generateFingerprint(
    profileId: string, 
    options: FingerprintOptions = {}
  ): Promise<BrowserFingerprint> {
    // Get user agent
    const userAgent = getRandomUserAgent(options.os, options.browser);
    
    // Get device preset
    const devicePreset = options.devicePreset 
      ? DEVICE_PRESETS[options.devicePreset] 
      : this.getRandomDevicePreset(options.device);
    
    // Get locale settings
    const localeSettings = this.generateLocaleSettings(options.language, options.timezone);
    
    // Generate WebGL data
    const webglData = this.generateWebGLData(profileId);
    
    // Generate plugins
    const plugins = this.generatePlugins(userAgent.browser.name);
    
    // Generate fonts
    const fonts = this.generateFonts(options.customFonts);
    
    // Generate hardware specs
    const hardwareSpecs = this.generateHardwareSpecs(devicePreset);
    
    // Generate media devices
    const mediaDevices = this.generateMediaDevices();
    
    // Generate battery data
    const batteryData = generateBatteryData();
    
    // Generate connection data
    const connectionData = generateConnectionData();
    
    // Calculate timezone offset
    const timezoneOffset = this.calculateTimezoneOffset(localeSettings.timezone);
    
    // Generate fingerprint
    const fingerprint: BrowserFingerprint = {
      // User Agent & Platform
      userAgent: userAgent.string,
      platform: devicePreset.platform,
      platformVersion: userAgent.os.version,
      
      // Navigator Properties
      vendor: this.getVendor(userAgent.browser.name),
      language: localeSettings.language,
      languages: localeSettings.languages,
      timezone: localeSettings.timezone,
      timezoneOffset,
      
      // Device Info
      screenWidth: devicePreset.screenWidth,
      screenHeight: devicePreset.screenHeight,
      screenColorDepth: 24,
      devicePixelRatio: devicePreset.devicePixelRatio,
      screenOrientation: this.getScreenOrientation(devicePreset.screenWidth, devicePreset.screenHeight),
      
      // Hardware
      hardwareConcurrency: hardwareSpecs.hardwareConcurrency,
      deviceMemory: hardwareSpecs.deviceMemory,
      maxTouchPoints: hardwareSpecs.maxTouchPoints,
      
      // Features
      webgl: webglData,
      
      canvas: {
        fingerprint: this.generateCanvasFingerprint(profileId),
        width: 400,
        height: 200
      },
      
      fonts,
      plugins,
      
      mediaDevices,
      battery: batteryData,
      
      // Behavior
      doNotTrack: Math.random() > 0.7 ? '1' : null, // 30% have DNT enabled
      cookieEnabled: true,
      jsEnabled: true,
      onLine: true,
      
      // Connection
      connection: connectionData,
      
      // Misc
      webdriver: false, // Should always be false for stealth
    };
    
    // Add OS-specific properties
    if (userAgent.os.type === 'windows') {
      fingerprint.oscpu = `Windows NT ${userAgent.os.version}`;
      fingerprint.buildID = undefined;
    } else if (userAgent.os.type === 'macos') {
      fingerprint.buildID = '15D21';
    } else if (userAgent.os.type === 'linux') {
      fingerprint.oscpu = `Linux ${devicePreset.platform}`;
    }
    
    return fingerprint;
  }

  /**
   * Generate a unique canvas fingerprint for a profile
   */
  private generateCanvasFingerprint(profileId: string): string {
    // Use crypto for more realistic hashing
    const hash = this.crypto.createHash('sha256');
    hash.update(`canvas_${profileId}_${Date.now()}_${Math.random()}`);
    return hash.digest('hex').substring(0, 32);
  }

  /**
   * Get a random device preset based on options
   */
  private getRandomDevicePreset(deviceType?: UserAgent['device']['type']): DevicePreset {
    const presets = Object.values(DEVICE_PRESETS);
    
    if (deviceType) {
      const filtered = presets.filter(preset => {
        if (deviceType === 'desktop') {
          return preset.name.includes('MacBook') || preset.name.includes('Windows');
        } else if (deviceType === 'mobile') {
          return preset.name.includes('iPhone') || preset.name.includes('Samsung') || preset.name.includes('Pixel');
        } else if (deviceType === 'tablet') {
          return preset.name.includes('iPad') || preset.name.includes('Galaxy Tab');
        }
        return true;
      });
      
      if (filtered.length > 0) {
        return filtered[Math.floor(Math.random() * filtered.length)];
      }
    }
    
    return presets[Math.floor(Math.random() * presets.length)];
  }

  /**
   * Generate locale settings
   */
  private generateLocaleSettings(preferredLanguage?: string, preferredTimezone?: string): LocaleSettings {
    let language: Language;
    
    if (preferredLanguage) {
      language = LANGUAGES.find(lang => lang.code === preferredLanguage) || LANGUAGES[0];
    } else {
      // Weight English more heavily
      const languages = [...LANGUAGES];
      languages.push(...Array(3).fill(LANGUAGES.find(l => l.code.startsWith('en')) || LANGUAGES[0]));
      language = languages[Math.floor(Math.random() * languages.length)];
    }
    
    let timezone: string;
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
   * Generate plugins based on browser
   */
  private generatePlugins(browserName: string) {
    let plugins = [...FAKE_PLUGINS];
    
    if (browserName === 'Firefox') {
      plugins = [
        ...plugins,
        {
          name: 'Firefox PDF Plugin',
          description: 'Portable Document Format',
          filename: 'internal-pdf-viewer',
          version: '2.0'
        }
      ];
    } else if (browserName === 'Safari') {
      plugins = [
        ...plugins,
        {
          name: 'WebKit built-in PDF',
          description: 'Portable Document Format',
          filename: 'Built-in PDF Viewer',
          version: '516.1'
        }
      ];
    }
    
    return plugins;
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
   * Generate hardware specifications
   */
  private generateHardwareSpecs(preset: DevicePreset) {
    return {
      hardwareConcurrency: preset.hardwareConcurrency,
      deviceMemory: preset.deviceMemory,
      maxTouchPoints: preset.maxTouchPoints
    };
  }

  /**
   * Generate media device information
   */
  private generateMediaDevices() {
    return {
      audioInputs: Math.floor(Math.random() * 3), // 0-2 audio inputs
      audioOutputs: Math.floor(Math.random() * 3), // 0-2 audio outputs
      videoInputs: Math.floor(Math.random() * 2) // 0-1 video inputs
    };
  }

  /**
   * Get vendor based on browser
   */
  private getVendor(browserName: string): string {
    switch (browserName.toLowerCase()) {
      case 'chrome':
        return 'Google Inc.';
      case 'firefox':
        return '';
      case 'safari':
        return 'Apple Computer, Inc.';
      case 'edge':
        return 'Microsoft Corporation';
      default:
        return 'Google Inc.';
    }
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
      return 0; // Default to UTC if timezone is invalid
    }
  }

  /**
   * Get screen orientation
   */
  private getScreenOrientation(width: number, height: number): string {
    return width > height ? 'landscape-primary' : 'portrait-primary';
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

  /**
   * Validate a fingerprint for realism and consistency
   */
  validateFingerprint(fingerprint: BrowserFingerprint): ValidationResult {
    const issues: string[] = [];
    const warnings: string[] = [];
    let score = 100;
    
    // Check user agent consistency
    if (!fingerprint.userAgent) {
      issues.push('Missing user agent');
      score -= 20;
    }
    
    // Check platform consistency
    if (!fingerprint.platform) {
      issues.push('Missing platform');
      score -= 10;
    }
    
    // Check for suspicious values
    if (fingerprint.deviceMemory && fingerprint.deviceMemory > 64) {
      warnings.push('Unusually high device memory detected');
      score -= 5;
    }
    
    if (fingerprint.hardwareConcurrency && fingerprint.hardwareConcurrency > 32) {
      warnings.push('Unusually high CPU core count detected');
      score -= 5;
    }
    
    // Check canvas fingerprint
    if (!fingerprint.canvas?.fingerprint) {
      issues.push('Missing canvas fingerprint');
      score -= 15;
    }
    
    // Check WebGL data
    if (!fingerprint.webgl?.vendor || !fingerprint.webgl?.renderer) {
      warnings.push('Incomplete WebGL data');
      score -= 10;
    }
    
    // Check timezone consistency
    const timezone = fingerprint.timezone;
    if (timezone && timezone.includes('/')) {
      const parts = timezone.split('/');
      if (parts.length !== 2) {
        warnings.push('Suspicious timezone format');
        score -= 5;
      }
    }
    
    // Check language consistency
    const primaryLang = fingerprint.language;
    const langList = fingerprint.languages || [];
    if (!langList.includes(primaryLang)) {
      warnings.push('Primary language not in languages list');
      score -= 5;
    }
    
    // Check webdriver flag (should always be false)
    if (fingerprint.webdriver) {
      issues.push('WebDriver detected - not stealthy');
      score -= 50;
    }
    
    // Check font list
    if (!fingerprint.fonts || fingerprint.fonts.length === 0) {
      warnings.push('No fonts detected');
      score -= 10;
    }
    
    // Check plugins
    if (!fingerprint.plugins || fingerprint.plugins.length === 0) {
      warnings.push('No plugins detected');
      score -= 5;
    }
    
    return {
      isValid: issues.length === 0,
      issues,
      score: Math.max(0, score),
      warnings
    };
  }

  /**
   * Test fingerprint against common detection methods
   */
  async testFingerprint(profileId: string, fingerprint: BrowserFingerprint): Promise<TestResults> {
    const tests: DetectionTest[] = [];
    
    // Test 1: User Agent Detection
    tests.push({
      name: 'User Agent Validation',
      passed: !!fingerprint.userAgent && fingerprint.userAgent.length > 0,
      risk: fingerprint.userAgent ? 'low' : 'high',
      details: fingerprint.userAgent ? 'Valid user agent string' : 'No user agent provided'
    });
    
    // Test 2: Canvas Fingerprinting
    const canvasTest = await this.testCanvasFingerprint(fingerprint.canvas);
    tests.push(canvasTest);
    
    // Test 3: WebGL Detection
    const webglTest = this.testWebGLFingerprint(fingerprint.webgl);
    tests.push(webglTest);
    
    // Test 4: Font Detection
    const fontTest = this.testFontFingerprint(fingerprint.fonts || []);
    tests.push(fontTest);
    
    // Test 5: Hardware Detection
    const hardwareTest = this.testHardwareFingerprint(fingerprint);
    tests.push(hardwareTest);
    
    // Test 6: Navigator Properties
    const navigatorTest = this.testNavigatorProperties(fingerprint);
    tests.push(navigatorTest);
    
    // Test 7: Plugin Detection
    const pluginTest = this.testPluginFingerprint(fingerprint.plugins || []);
    tests.push(pluginTest);
    
    // Calculate results
    const passedTests = tests.filter(test => test.passed).map(test => test.name);
    const failedTests = tests.filter(test => !test.passed).map(test => test.name);
    
    const highRiskTests = tests.filter(test => test.risk === 'high').length;
    const mediumRiskTests = tests.filter(test => test.risk === 'medium').length;
    
    let detectionRisk: 'low' | 'medium' | 'high' = 'low';
    if (highRiskTests > 0) {
      detectionRisk = 'high';
    } else if (mediumRiskTests > 1 || failedTests.length > 2) {
      detectionRisk = 'medium';
    }
    
    const overallScore = tests.reduce((acc, test) => {
      if (test.passed && test.risk === 'low') return acc + 20;
      if (test.passed && test.risk === 'medium') return acc + 15;
      return acc + 5;
    }, 0);
    
    return {
      passedTests,
      failedTests,
      detectionRisk,
      tests,
      overallScore: Math.min(100, overallScore)
    };
  }

  private async testCanvasFingerprint(canvasData: BrowserFingerprint['canvas']): Promise<DetectionTest> {
    const hasFingerprint = !!canvasData?.fingerprint;
    const hasDimensions = canvasData?.width && canvasData?.height;
    
    return {
      name: 'Canvas Fingerprint Protection',
      passed: hasFingerprint && hasDimensions,
      risk: hasFingerprint && hasDimensions ? 'low' : 'high',
      details: hasFingerprint ? 'Canvas fingerprint generated' : 'No canvas fingerprint found'
    };
  }

  private testWebGLFingerprint(webglData: BrowserFingerprint['webgl']): DetectionTest {
    const hasVendor = !!webglData?.vendor;
    const hasRenderer = !!webglData?.renderer;
    const hasExtensions = !!webglData?.extensions && webglData.extensions.length > 0;
    
    return {
      name: 'WebGL Fingerprint Protection',
      passed: hasVendor && hasRenderer && hasExtensions,
      risk: (hasVendor && hasRenderer) ? 'low' : 'high',
      details: hasVendor && hasRenderer ? 'WebGL data spoofed' : 'WebGL data missing'
    };
  }

  private testFontFingerprint(fonts: string[]): DetectionTest {
    const hasFonts = fonts.length > 0;
    const reasonableCount = fonts.length >= 5 && fonts.length <= 50;
    
    return {
      name: 'Font Fingerprint Protection',
      passed: hasFonts && reasonableCount,
      risk: hasFonts ? (reasonableCount ? 'low' : 'medium') : 'high',
      details: hasFonts ? `${fonts.length} fonts detected` : 'No fonts detected'
    };
  }

  private testHardwareFingerprint(fingerprint: BrowserFingerprint): DetectionTest {
    const hasHardware = !!fingerprint.hardwareConcurrency && !!fingerprint.deviceMemory;
    const reasonableValues = 
      fingerprint.hardwareConcurrency <= 32 && 
      fingerprint.deviceMemory <= 64 &&
      fingerprint.hardwareConcurrency >= 1 &&
      fingerprint.deviceMemory >= 1;
    
    return {
      name: 'Hardware Fingerprint Protection',
      passed: hasHardware && reasonableValues,
      risk: hasHardware && reasonableValues ? 'low' : 'medium',
      details: hasHardware ? 'Hardware specs spoofed' : 'Hardware data missing'
    };
  }

  private testNavigatorProperties(fingerprint: BrowserFingerprint): DetectionTest {
    const requiredProps = [
      fingerprint.userAgent,
      fingerprint.platform,
      fingerprint.language,
      fingerprint.timezone,
      fingerprint.cookieEnabled
    ];
    
    const allPresent = requiredProps.every(prop => !!prop);
    
    return {
      name: 'Navigator Properties Protection',
      passed: allPresent,
      risk: allPresent ? 'low' : 'medium',
      details: allPresent ? 'All navigator properties present' : 'Some navigator properties missing'
    };
  }

  private testPluginFingerprint(plugins: BrowserFingerprint['plugins']): DetectionTest {
    const hasPlugins = plugins.length > 0;
    const reasonableCount = plugins.length <= 10;
    
    return {
      name: 'Plugin Fingerprint Protection',
      passed: hasPlugins && reasonableCount,
      risk: hasPlugins ? (reasonableCount ? 'low' : 'medium') : 'medium',
      details: hasPlugins ? `${plugins.length} plugins detected` : 'No plugins detected'
    };
  }
}

export const fingerprintService = new FingerprintService();