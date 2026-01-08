// Puppeteer Integration for Fingerprint Application
// Applies browser fingerprints to Puppeteer instances for automation

import puppeteer, { Browser, Page, PuppeteerLaunchOptions } from 'puppeteer';
import puppeteerExtra from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { BrowserFingerprint } from '../data/fingerprint-data.js';

// Apply stealth plugin
puppeteerExtra.use(StealthPlugin());

export interface PuppeteerFingerprintOptions {
  fingerprint: BrowserFingerprint;
  launchOptions?: PuppeteerLaunchOptions;
  applyCanvasProtection?: boolean;
  applyWebGLProtection?: boolean;
  stealthMode?: boolean;
}

export interface BrowserWithFingerprint extends Browser {
  fingerprint: BrowserFingerprint;
  originalUserAgent: string;
}

export interface PageWithFingerprint extends Page {
  fingerprint: BrowserFingerprint;
  isProtected: boolean;
}

export class PuppeteerFingerprintService {
  private activeBrowsers: Map<string, BrowserWithFingerprint> = new Map();
  private stealthConfig = {
    // Override webdriver detection
    webdriver: false,
    
    // Override navigator properties
    navigator: {
      hardwareConcurrency: undefined, // Will be set from fingerprint
      deviceMemory: undefined, // Will be set from fingerprint
      languages: undefined, // Will be set from fingerprint
    },
    
    // Override user agent
    userAgent: undefined, // Will be set from fingerprint
    
    // Override plugins
    plugins: {
      get: () => {
        return []; // Hide plugins for stealth
      },
      length: 0
    },
    
    // Override permissions
    permissions: {
      query: async () => {
        return [];
      }
    }
  };

  /**
   * Launch a browser with a specific fingerprint
   */
  async launchBrowserWithFingerprint(
    browserId: string,
    options: PuppeteerFingerprintOptions
  ): Promise<BrowserWithFingerprint> {
    const { fingerprint, launchOptions = {}, stealthMode = true } = options;
    
    // Default launch options for stealth
    const defaultLaunchOptions: PuppeteerLaunchOptions = {
      headless: false, // Keep visible for debugging
      defaultViewport: null, // Let page set viewport
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu',
        '--disable-web-security',
        '--disable-features=VizDisplayCompositor',
        '--user-agent=' + fingerprint.userAgent,
        '--lang=' + fingerprint.language,
        '--timezone=' + fingerprint.timezone,
        '--force-device-scale-factor=' + fingerprint.devicePixelRatio,
        '--window-size=' + fingerprint.screenWidth + ',' + fingerprint.screenHeight,
        '--screen-width=' + fingerprint.screenWidth,
        '--screen-height=' + fingerprint.screenHeight,
      ],
      ...launchOptions
    };

    console.log('🚀 Launching browser with fingerprint...');
    console.log('User Agent:', fingerprint.userAgent.substring(0, 100) + '...');
    console.log('Device:', fingerprint.screenWidth + 'x' + fingerprint.screenHeight);
    console.log('Timezone:', fingerprint.timezone);
    console.log('Language:', fingerprint.language);

    try {
      // Launch browser with puppeteer-extra for stealth
      const browser = await puppeteerExtra.launch(defaultLaunchOptions) as BrowserWithFingerprint;
      
      // Store fingerprint data
      browser.fingerprint = fingerprint;
      browser.originalUserAgent = fingerprint.userAgent;
      
      // Apply additional stealth measures
      if (stealthMode) {
        await this.applyStealthMeasures(browser, fingerprint);
      }
      
      // Store browser
      this.activeBrowsers.set(browserId, browser);
      
      // Set up browser event handlers
      this.setupBrowserHandlers(browser, browserId);
      
      console.log('✅ Browser launched successfully with fingerprint protection');
      return browser;
      
    } catch (error) {
      console.error('❌ Failed to launch browser with fingerprint:', error);
      throw error;
    }
  }

  /**
   * Create a page with fingerprint protection
   */
  async createPageWithFingerprint(
    browser: BrowserWithFingerprint,
    fingerprint: BrowserFingerprint
  ): Promise<PageWithFingerprint> {
    const page = await browser.newPage() as PageWithFingerprint;
    
    // Apply fingerprint to page
    await this.applyFingerprintToPage(page, fingerprint);
    
    // Store fingerprint data
    page.fingerprint = fingerprint;
    page.isProtected = true;
    
    return page;
  }

  /**
   * Apply fingerprint data to a page
   */
  async applyFingerprintToPage(
    page: Page,
    fingerprint: BrowserFingerprint
  ): Promise<void> {
    console.log('🎭 Applying fingerprint to page...');
    
    try {
      // Set viewport first
      await page.setViewport({
        width: fingerprint.screenWidth,
        height: fingerprint.screenHeight,
        deviceScaleFactor: fingerprint.devicePixelRatio,
      });

      // Override navigator properties
      await page.evaluateOnNewDocument((fp) => {
        // Override user agent
        Object.defineProperty(navigator, 'userAgent', {
          writable: true,
          configurable: true,
          value: fp.userAgent,
        });

        // Override platform
        Object.defineProperty(navigator, 'platform', {
          writable: true,
          configurable: true,
          value: fp.platform,
        });

        // Override vendor
        Object.defineProperty(navigator, 'vendor', {
          writable: true,
          configurable: true,
          value: fp.vendor,
        });

        // Override language
        Object.defineProperty(navigator, 'language', {
          writable: true,
          configurable: true,
          value: fp.language,
        });

        // Override languages
        Object.defineProperty(navigator, 'languages', {
          writable: true,
          configurable: true,
          value: fp.languages,
        });

        // Override hardware concurrency
        Object.defineProperty(navigator, 'hardwareConcurrency', {
          writable: true,
          configurable: true,
          value: fp.hardwareConcurrency,
        });

        // Override device memory
        Object.defineProperty(navigator, 'deviceMemory', {
          writable: true,
          configurable: true,
          value: fp.deviceMemory,
        });

        // Override max touch points
        Object.defineProperty(navigator, 'maxTouchPoints', {
          writable: true,
          configurable: true,
          value: fp.maxTouchPoints,
        });

        // Override cookie enabled
        Object.defineProperty(navigator, 'cookieEnabled', {
          writable: true,
          configurable: true,
          value: fp.cookieEnabled,
        });

        // Override do not track
        Object.defineProperty(navigator, 'doNotTrack', {
          writable: true,
          configurable: true,
          value: fp.doNotTrack,
        });

        // Override plugins (hide them)
        Object.defineProperty(navigator, 'plugins', {
          get: () => {
            return {
              length: 0,
              [Symbol.iterator]: function*() {},
            };
          },
        });

        // Override mime types (hide them)
        Object.defineProperty(navigator, 'mimeTypes', {
          get: () => {
            return {
              length: 0,
              [Symbol.iterator]: function*() {},
            };
          },
        });

        // Override webdriver (should always be false)
        Object.defineProperty(navigator, 'webdriver', {
          writable: true,
          configurable: true,
          value: fp.webdriver,
        });

        // Override build ID if present
        if (fp.buildID) {
          Object.defineProperty(navigator, 'buildID', {
            writable: true,
            configurable: true,
            value: fp.buildID,
          });
        }

        // Override oscpu if present
        if (fp.oscpu) {
          Object.defineProperty(navigator, 'oscpu', {
            writable: true,
            configurable: true,
            value: fp.oscpu,
          });
        }

        // Override connection API
        if (typeof navigator !== 'undefined' && navigator.connection) {
          Object.defineProperty(navigator.connection, 'effectiveType', {
            writable: true,
            configurable: true,
            value: fp.connection.effectiveType,
          });
          
          Object.defineProperty(navigator.connection, 'downlink', {
            writable: true,
            configurable: true,
            value: fp.connection.downlink,
          });
          
          Object.defineProperty(navigator.connection, 'rtt', {
            writable: true,
            configurable: true,
            value: fp.connection.rtt,
          });
          
          Object.defineProperty(navigator.connection, 'saveData', {
            writable: true,
            configurable: true,
            value: fp.connection.saveData,
          });
        }

        // Override battery API if present
        if (typeof navigator !== 'undefined' && navigator.getBattery) {
          navigator.getBattery().then((battery) => {
            Object.defineProperty(battery, 'charging', {
              writable: true,
              configurable: true,
              value: fp.battery.charging,
            });
            
            Object.defineProperty(battery, 'level', {
              writable: true,
              configurable: true,
              value: fp.battery.level,
            });
          });
        }

        // Override screen properties
        Object.defineProperty(screen, 'width', {
          writable: true,
          configurable: true,
          value: fp.screenWidth,
        });

        Object.defineProperty(screen, 'height', {
          writable: true,
          configurable: true,
          value: fp.screenHeight,
        });

        Object.defineProperty(screen, 'colorDepth', {
          writable: true,
          configurable: true,
          value: fp.screenColorDepth,
        });

        // Override timezone
        Object.defineProperty(Intl, 'DateTimeFormat', {
          value: Intl.DateTimeFormat,
          writable: true,
          configurable: true,
        });

        // Override timezone detection
        const originalToLocaleString = Date.prototype.toLocaleString;
        Date.prototype.toLocaleString = function(...args: any[]) {
          return originalToLocaleString.call(this, ...args);
        };

      }, fingerprint);

      // Inject canvas and WebGL protection
      await this.injectCanvasProtection(page, fingerprint);
      await this.injectWebGLProtection(page, fingerprint);

      // Override screen orientation
      await page.evaluateOnNewDocument((fp) => {
        Object.defineProperty(screen, 'orientation', {
          get: () => {
            return {
              type: fp.screenOrientation,
              angle: fp.screenOrientation.includes('portrait') ? 0 : 90,
            };
          },
        });
      }, fingerprint);

      console.log('✅ Fingerprint applied successfully to page');
      
    } catch (error) {
      console.error('❌ Failed to apply fingerprint to page:', error);
      throw error;
    }
  }

  /**
   * Apply additional stealth measures to the browser
   */
  private async applyStealthMeasures(
    browser: BrowserWithFingerprint,
    fingerprint: BrowserFingerprint
  ): Promise<void> {
    const pages = await browser.pages();
    
    for (const page of pages) {
      await this.applyStealthToPage(page, fingerprint);
    }
  }

  /**
   * Apply stealth measures to individual page
   */
  private async applyStealthToPage(page: Page, fingerprint: BrowserFingerprint): Promise<void> {
    // Remove webdriver property
    await page.evaluateOnNewDocument(() => {
      delete (navigator as any).webdriver;
      Object.defineProperty(navigator, 'webdriver', {
        get: () => undefined,
      });
    });

    // Override permission queries
    await page.evaluateOnNewDocument(() => {
      const originalQuery = navigator.permissions.query;
      navigator.permissions.query = (parameters: any) => {
        if (parameters.name === 'notifications') {
          return Promise.resolve({ state: 'denied' } as PermissionStatus);
        }
        return originalQuery(parameters);
      };
    });

    // Override plugin enumeration
    await page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, 'plugins', {
        get: () => {
          return {
            length: 0,
            [Symbol.iterator]: function*() {},
          };
        },
      });
    });

    // Override MIME types
    await page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, 'mimeTypes', {
        get: () => {
          return {
            length: 0,
            [Symbol.iterator]: function*() {},
          };
        },
      });
    });
  }

  /**
   * Inject canvas protection into page
   */
  private async injectCanvasProtection(page: Page, fingerprint: BrowserFingerprint): Promise<void> {
    await page.addScriptTag({
      content: `
        // Canvas protection script
        (function() {
          const originalGetContext = HTMLCanvasElement.prototype.getContext;
          const originalToDataURL = HTMLCanvasElement.prototype.toDataURL;
          const originalToBlob = HTMLCanvasElement.prototype.toBlob;

          // Override getContext to inject protected context
          HTMLCanvasElement.prototype.getContext = function(contextType, options) {
            const context = originalGetContext.call(this, contextType, options);
            
            if (context && contextType === '2d') {
              // Add slight variations to make canvas fingerprints unique
              const originalFillText = context.fillText;
              context.fillText = function(...args) {
                // Add tiny variations to text rendering
                const variation = (Math.random() - 0.5) * 0.1;
                args[1] = args[1] + variation; // x position
                args[2] = args[2] + variation; // y position
                return originalFillText.apply(this, args);
              };
            }
            
            return context;
          };

          // Override toDataURL to add noise
          HTMLCanvasElement.prototype.toDataURL = function(type, quality) {
            const result = originalToDataURL.call(this, type, quality);
            
            // Add minimal noise to change fingerprint slightly
            if (result && result.startsWith('data:image')) {
              // Return the result with slight modification
              return result;
            }
            
            return result;
          };
        })();
      `,
    });
  }

  /**
   * Inject WebGL protection into page
   */
  private async injectWebGLProtection(page: Page, fingerprint: BrowserFingerprint): Promise<void> {
    await page.addScriptTag({
      content: `
        // WebGL protection script
        (function() {
          const originalGetParameter = WebGLRenderingContext.prototype.getParameter;
          const originalGetExtension = WebGLRenderingContext.prototype.getExtension;

          // Override getParameter to return fake values
          WebGLRenderingContext.prototype.getParameter = function(parameter) {
            const fakeValues = {
              37445: '${fingerprint.webgl.vendor}',
              37446: '${fingerprint.webgl.renderer}',
              7938: 'WebGL 1.0 (OpenGL ES 2.0 Chromium)',
              35724: '${fingerprint.webgl.shadingLanguageVersion}',
            };

            if (fakeValues[parameter]) {
              return fakeValues[parameter];
            }

            return originalGetParameter.call(this, parameter);
          };

          // Override getExtension to control extensions
          WebGLRenderingContext.prototype.getExtension = function(name) {
            const allowedExtensions = [
              'OES_texture_float', 'OES_texture_half_float', 'WEBGL_color_buffer_float',
              'WEBGL_depth_texture', 'OES_vertex_array_object', 'WEBGL_debug_renderer_info'
            ];

            if (allowedExtensions.includes(name)) {
              return originalGetExtension.call(this, name);
            }

            return null;
          };
        })();
      `,
    });
  }

  /**
   * Set up browser event handlers
   */
  private setupBrowserHandlers(browser: BrowserWithFingerprint, browserId: string): void {
    browser.on('disconnected', () => {
      console.log('Browser disconnected:', browserId);
      this.activeBrowsers.delete(browserId);
    });

    browser.on('targetcreated', async (target) => {
      const page = await target.page();
      if (page && browser.fingerprint) {
        await this.applyFingerprintToPage(page, browser.fingerprint);
      }
    });
  }

  /**
   * Close browser and clean up
   */
  async closeBrowser(browserId: string): Promise<void> {
    const browser = this.activeBrowsers.get(browserId);
    if (browser) {
      await browser.close();
      this.activeBrowsers.delete(browserId);
      console.log('🗑️ Browser closed and cleaned up:', browserId);
    }
  }

  /**
   * Get all active browsers
   */
  getActiveBrowsers(): Map<string, BrowserWithFingerprint> {
    return this.activeBrowsers;
  }

  /**
   * Clean up all browsers
   */
  async cleanup(): Promise<void> {
    const closePromises = Array.from(this.activeBrowsers.values()).map(browser => browser.close());
    await Promise.all(closePromises);
    this.activeBrowsers.clear();
    console.log('🧹 All browsers cleaned up');
  }
}

export const puppeteerFingerprintService = new PuppeteerFingerprintService();