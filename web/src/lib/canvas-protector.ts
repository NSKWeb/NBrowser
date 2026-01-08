// Canvas Fingerprinting Protection for Nika Browser
// Masks real canvas fingerprints with fake ones

export interface CanvasFingerprintOptions {
  fingerprint?: string;
  width?: number;
  height?: number;
  noise?: boolean;
  variation?: number;
}

export class CanvasProtector {
  private originalMethods: Map<string, any> = new Map();
  private fakeFingerprint: string = '';
  private isActive: boolean = false;

  /**
   * Initialize canvas protection with a fake fingerprint
   */
  initialize(options: CanvasFingerprintOptions = {}) {
    this.fakeFingerprint = options.fingerprint || this.generateRandomFingerprint();
    this.isActive = true;
    
    // Override canvas methods
    this.overrideCanvasMethods();
    
    // Override WebGL methods
    this.overrideWebGLMethods();
    
    console.log('🛡️ Canvas protection initialized with fingerprint:', this.fakeFingerprint.substring(0, 16) + '...');
  }

  /**
   * Generate a random canvas fingerprint
   */
  private generateRandomFingerprint(): string {
    const chars = '0123456789abcdef';
    let result = '';
    for (let i = 0; i < 32; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /**
   * Override canvas 2D context methods
   */
  private overrideCanvasMethods() {
    // Store original methods
    this.originalMethods.set('getContext', HTMLCanvasElement.prototype.getContext);
    this.originalMethods.set('toDataURL', HTMLCanvasElement.prototype.toDataURL);
    this.originalMethods.set('toBlob', HTMLCanvasElement.prototype.toBlob);
    this.originalMethods.set('getImageData', CanvasRenderingContext2D.prototype.getImageData);
    this.originalMethods.set('getImageData2D', CanvasRenderingContext2D.prototype.getImageData);
    this.originalMethods.set('measureText', CanvasRenderingContext2D.prototype.measureText);

    // Override getContext to inject our protected context
    HTMLCanvasElement.prototype.getContext = function(contextType: string, options?: any) {
      const originalContext = CanvasProtector.prototype.originalMethods.get('getContext').call(this, contextType, options);
      
      if (!originalContext) return originalContext;
      
      if (contextType === '2d') {
        return new Protected2DContext(originalContext, this);
      } else if (contextType === 'webgl' || contextType === 'webgl2') {
        return new ProtectedWebGLContext(originalContext, this);
      }
      
      return originalContext;
    };

    // Override toDataURL to return consistent fake fingerprints
    HTMLCanvasElement.prototype.toDataURL = function(type?: string, quality?: any) {
      const result = CanvasProtector.prototype.originalMethods.get('toDataURL').call(this, type, quality);
      
      // Add slight noise to make it look more natural
      if (result && result.startsWith('data:image')) {
        return CanvasProtector.prototype.addNoiseToDataURL(result);
      }
      
      return result;
    };

    // Override toBlob
    HTMLCanvasElement.prototype.toBlob = function(callback: BlobCallback, type?: string, quality?: any) {
      CanvasProtector.prototype.originalMethods.get('toBlob').call(this, (blob) => {
        if (blob) {
          // Modify the blob slightly to change fingerprint
          CanvasProtector.prototype.modifyBlob(blob).then((modifiedBlob) => {
            callback(modifiedBlob);
          });
        } else {
          callback(blob);
        }
      }, type, quality);
    };
  }

  /**
   * Override WebGL context methods
   */
  private overrideWebGLMethods() {
    // Store original WebGL methods
    const originalGetParameter = WebGLRenderingContext.prototype.getParameter;
    const originalGetExtension = WebGLRenderingContext.prototype.getExtension;
    const originalReadPixels = WebGLRenderingContext.prototype.readPixels;

    // Override getParameter to return fake values
    WebGLRenderingContext.prototype.getParameter = function(parameter: number) {
      const fakeParams = CanvasProtector.prototype.getFakeWebGLParams();
      
      if (fakeParams.hasOwnProperty(parameter)) {
        return fakeParams[parameter];
      }
      
      return originalGetParameter.call(this, parameter);
    };

    // Override getExtension to control which extensions are reported
    WebGLRenderingContext.prototype.getExtension = function(name: string) {
      const fakeExtensions = CanvasProtector.prototype.getFakeWebGLExtensions();
      
      if (fakeExtensions.includes(name)) {
        return originalGetExtension.call(this, name);
      }
      
      return null; // Hide extensions we don't want to expose
    };

    // Override readPixels to add noise
    WebGLRenderingContext.prototype.readPixels = function(x: number, y: number, width: number, height: number, format: number, type: number, pixels: ArrayBufferView) {
      const result = originalReadPixels.call(this, x, y, width, height, format, type, pixels);
      
      // Add noise to pixels to change fingerprint
      CanvasProtector.prototype.addNoiseToPixels(pixels);
      
      return result;
    };
  }

  /**
   * Get fake WebGL parameters
   */
  private getFakeWebGLParams(): Record<number, any> {
    const vendors = [
      'Google Inc. (Intel)',
      'Google Inc. (NVIDIA)',
      'Apple Inc.',
      'Intel Inc.'
    ];
    
    const renderers = [
      'ANGLE (Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0)',
      'ANGLE (NVIDIA GeForce GTX 1050 Ti Direct3D11 vs_5_0 ps_5_0)',
      'Apple GPU',
      'Intel(R) HD Graphics 620'
    ];
    
    const vendor = vendors[Math.floor(Math.random() * vendors.length)];
    const renderer = renderers[Math.floor(Math.random() * renderers.length)];
    
    return {
      [WebGLRenderingContext.VENDOR]: vendor,
      [WebGLRenderingContext.RENDERER]: renderer,
      [WebGLRenderingContext.VERSION]: 'WebGL 1.0 (OpenGL ES 2.0 Chromium)',
      [WebGLRenderingContext.SHADING_LANGUAGE_VERSION]: 'WebGL GLSL ES 1.0 (OpenGL ES GLSL ES 1.0 Chromium)',
      [WebGLRenderingContext.MAX_TEXTURE_SIZE]: 8192,
      [WebGLRenderingContext.MAX_CUBE_MAP_TEXTURE_SIZE]: 4096,
      [WebGLRenderingContext.MAX_RENDERBUFFER_SIZE]: 4096,
      [WebGLRenderingContext.MAX_VERTEX_ATTRIBS]: 16,
      [WebGLRenderingContext.MAX_TEXTURE_IMAGE_UNITS]: 8,
      [WebGLRenderingContext.MAX_VARYING_VECTORS]: 15,
      [WebGLRenderingContext.MAX_VERTEX_UNIFORM_VECTORS]: 128,
      [WebGLRenderingContext.MAX_FRAGMENT_UNIFORM_VECTORS]: 128,
    };
  }

  /**
   * Get fake WebGL extensions
   */
  private getFakeWebGLExtensions(): string[] {
    return [
      'OES_texture_float',
      'OES_texture_half_float',
      'WEBGL_color_buffer_float',
      'WEBGL_depth_texture',
      'OES_vertex_array_object',
      'WEBGL_debug_renderer_info',
      'WEBGL_lose_context',
      'WEBGL_compressed_texture_s3tc',
      'WEBGL_compressed_texture_etc',
      'EXT_texture_filter_anisotropic',
      'WEBKIT_EXT_texture_filter_anisotropic',
      'MOZ_WEBGL_lose_context',
      'MOZ_WEBGL_debug_renderer_info'
    ];
  }

  /**
   * Add noise to data URL to change fingerprint
   */
  private addNoiseToDataURL(dataURL: string): string {
    try {
      const commaIndex = dataURL.indexOf(',');
      if (commaIndex === -1) return dataURL;
      
      const header = dataURL.substring(0, commaIndex);
      const data = dataURL.substring(commaIndex + 1);
      
      // Add small amount of noise to the base64 data
      const noisyData = data.split('').map((char, index) => {
        if (Math.random() < 0.001) { // 0.1% chance to modify each character
          const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
          return chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return char;
      }).join('');
      
      return header + ',' + noisyData;
    } catch (error) {
      console.warn('Error adding noise to canvas data URL:', error);
      return dataURL;
    }
  }

  /**
   * Modify blob to change fingerprint
   */
  private async modifyBlob(originalBlob: Blob): Promise<Blob> {
    try {
      // Create a new blob with slight modifications
      const arrayBuffer = await originalBlob.arrayBuffer();
      const view = new Uint8Array(arrayBuffer);
      
      // Modify a small percentage of bytes
      const numModifications = Math.floor(view.length * 0.001); // 0.1% of bytes
      for (let i = 0; i < numModifications; i++) {
        const index = Math.floor(Math.random() * view.length);
        view[index] = Math.floor(Math.random() * 256);
      }
      
      return new Blob([view], { type: originalBlob.type });
    } catch (error) {
      console.warn('Error modifying blob:', error);
      return originalBlob;
    }
  }

  /**
   * Add noise to pixel data
   */
  private addNoiseToPixels(pixels: ArrayBufferView) {
    try {
      const view = pixels instanceof Uint8Array ? pixels : new Uint8Array(pixels.buffer);
      
      // Modify a small percentage of pixels
      const numModifications = Math.floor(view.length * 0.001);
      for (let i = 0; i < numModifications; i++) {
        const index = Math.floor(Math.random() * view.length);
        view[index] = Math.floor(Math.random() * 256);
      }
    } catch (error) {
      console.warn('Error adding noise to pixels:', error);
    }
  }

  /**
   * Clean up and restore original methods
   */
  destroy() {
    if (!this.isActive) return;
    
    // Restore original methods
    for (const [methodName, originalMethod] of this.originalMethods) {
      if (methodName === 'getContext') {
        HTMLCanvasElement.prototype.getContext = originalMethod;
      } else if (methodName.startsWith('getImageData') || methodName === 'measureText') {
        CanvasRenderingContext2D.prototype[methodName] = originalMethod;
      } else if (methodName === 'toDataURL' || methodName === 'toBlob') {
        HTMLCanvasElement.prototype[methodName] = originalMethod;
      }
    }
    
    // Restore WebGL methods
    WebGLRenderingContext.prototype.getParameter = this.originalMethods.get('getParameter');
    WebGLRenderingContext.prototype.getExtension = this.originalMethods.get('getExtension');
    WebGLRenderingContext.prototype.readPixels = this.originalMethods.get('readPixels');
    
    this.originalMethods.clear();
    this.isActive = false;
    
    console.log('🛡️ Canvas protection disabled');
  }

  /**
   * Check if protection is active
   */
  isProtectionActive(): boolean {
    return this.isActive;
  }

  /**
   * Get current fake fingerprint
   */
  getFingerprint(): string {
    return this.fakeFingerprint;
  }
}

/**
 * Protected Canvas 2D Context
 */
class Protected2DContext {
  private originalContext: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;
  private originalMethods: Map<string, any> = new Map();

  constructor(originalContext: CanvasRenderingContext2D, canvas: HTMLCanvasElement) {
    this.originalContext = originalContext;
    this.canvas = canvas;
    
    // Store original methods
    this.storeOriginalMethods();
    
    // Override methods
    this.overrideMethods();
  }

  private storeOriginalMethods() {
    const methods = [
      'getImageData', 'putImageData', 'measureText', 'fillText', 'strokeText',
      'drawImage', 'fill', 'stroke', 'rect', 'arc', 'bezierCurveTo', 'quadraticCurveTo'
    ];
    
    methods.forEach(method => {
      if (this.originalContext[method as keyof CanvasRenderingContext2D]) {
        this.originalMethods.set(method, this.originalContext[method as keyof CanvasRenderingContext2D]);
      }
    });
  }

  private overrideMethods() {
    // Override getImageData to add noise
    const originalGetImageData = this.originalMethods.get('getImageData');
    this.originalContext.getImageData = (x: number, y: number, width: number, height: number) => {
      const imageData = originalGetImageData.call(this.originalContext, x, y, width, height);
      
      // Add noise to image data
      this.addNoiseToImageData(imageData);
      
      return imageData;
    };

    // Override measureText to return consistent measurements
    const originalMeasureText = this.originalMethods.get('measureText');
    this.originalContext.measureText = (text: string) => {
      const result = originalMeasureText.call(this.originalContext, text);
      
      // Slightly modify measurements to avoid exact matches
      const fakeResult = {
        ...result,
        width: result.width + (Math.random() - 0.5) * 0.1
      };
      
      return fakeResult;
    };
  }

  private addNoiseToImageData(imageData: ImageData) {
    const data = imageData.data;
    const numModifications = Math.floor(data.length * 0.001); // 0.1% of pixels
    
    for (let i = 0; i < numModifications; i++) {
      const index = Math.floor(Math.random() * (data.length / 4)) * 4;
      data[index] = Math.max(0, Math.min(255, data[index] + Math.floor(Math.random() * 3) - 1)); // R
      data[index + 1] = Math.max(0, Math.min(255, data[index + 1] + Math.floor(Math.random() * 3) - 1)); // G
      data[index + 2] = Math.max(0, Math.min(255, data[index + 2] + Math.floor(Math.random() * 3) - 1)); // B
      data[index + 3] = Math.max(0, Math.min(255, data[index + 3] + Math.floor(Math.random() * 3) - 1)); // A
    }
  }

  // Proxy all other methods to the original context
  [key: string]: any;
  
  constructor() {
    return new Proxy(this.originalContext, {
      get: (target, prop) => {
        if (this.originalMethods.has(prop as string)) {
          return this.originalContext[prop as keyof CanvasRenderingContext2D];
        }
        return target[prop as keyof CanvasRenderingContext2D];
      },
      set: (target, prop, value) => {
        (this.originalContext as any)[prop] = value;
        return true;
      }
    });
  }
}

/**
 * Protected WebGL Context
 */
class ProtectedWebGLContext {
  private originalContext: WebGLRenderingContext;
  private canvas: HTMLCanvasElement;
  private fakeParams: Record<number, any>;

  constructor(originalContext: WebGLRenderingContext, canvas: HTMLCanvasElement) {
    this.originalContext = originalContext;
    this.canvas = canvas;
    this.fakeParams = this.generateFakeParams();
  }

  private generateFakeParams(): Record<number, any> {
    const vendors = ['Google Inc. (Intel)', 'Google Inc. (NVIDIA)', 'Apple Inc.'];
    const renderers = [
      'ANGLE (Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0)',
      'ANGLE (NVIDIA GeForce GTX 1050 Ti Direct3D11 vs_5_0 ps_5_0)',
      'Apple GPU'
    ];
    
    return {
      [WebGLRenderingContext.VENDOR]: vendors[Math.floor(Math.random() * vendors.length)],
      [WebGLRenderingContext.RENDERER]: renderers[Math.floor(Math.random() * renderers.length)],
      [WebGLRenderingContext.VERSION]: 'WebGL 1.0 (OpenGL ES 2.0 Chromium)',
      [WebGLRenderingContext.SHADING_LANGUAGE_VERSION]: 'WebGL GLSL ES 1.0 (OpenGL ES GLSL ES 1.0 Chromium)',
      [WebGLRenderingContext.MAX_TEXTURE_SIZE]: 8192,
      [WebGLRenderingContext.MAX_CUBE_MAP_TEXTURE_SIZE]: 4096,
      [WebGLRenderingContext.MAX_RENDERBUFFER_SIZE]: 4096,
      [WebGLRenderingContext.MAX_VERTEX_ATTRIBS]: 16,
      [WebGLRenderingContext.MAX_TEXTURE_IMAGE_UNITS]: 8,
      [WebGLRenderingContext.MAX_VARYING_VECTORS]: 15,
      [WebGLRenderingContext.MAX_VERTEX_UNIFORM_VECTORS]: 128,
      [WebGLRenderingContext.MAX_FRAGMENT_UNIFORM_VECTORS]: 128,
    };
  }

  getParameter(parameter: number): any {
    if (this.fakeParams.hasOwnProperty(parameter)) {
      return this.fakeParams[parameter];
    }
    return this.originalContext.getParameter(parameter);
  }

  getExtension(name: string): any {
    const fakeExtensions = [
      'OES_texture_float', 'OES_texture_half_float', 'WEBGL_color_buffer_float',
      'WEBGL_depth_texture', 'OES_vertex_array_object', 'WEBGL_debug_renderer_info'
    ];
    
    if (fakeExtensions.includes(name)) {
      return this.originalContext.getExtension(name);
    }
    
    return null;
  }

  // Proxy all other methods to the original context
  [key: string]: any;
  
  constructor() {
    return new Proxy(this.originalContext, {
      get: (target, prop) => {
        if (prop === 'getParameter' || prop === 'getExtension') {
          return (target as any)[prop].bind(target);
        }
        return target[prop as keyof WebGLRenderingContext];
      },
      set: (target, prop, value) => {
        (this.originalContext as any)[prop] = value;
        return true;
      }
    });
  }
}

export const canvasProtector = new CanvasProtector();