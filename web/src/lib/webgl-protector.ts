// WebGL Fingerprinting Protection for Nika Browser
// Masks real WebGL fingerprints with fake ones

export interface WebGLProtectionOptions {
  vendor?: string;
  renderer?: string;
  devicePreset?: string;
  forceSpecificDevice?: boolean;
}

export class WebGLProtector {
  private originalMethods: Map<string, any> = new Map();
  private fakeWebGLData: any = {};
  private isActive: boolean = false;

  /**
   * Initialize WebGL protection with fake hardware info
   */
  initialize(options: WebGLProtectionOptions = {}) {
    this.generateFakeWebGLData(options);
    this.isActive = true;
    
    this.overrideWebGLMethods();
    this.overrideWebGL2Methods();
    
    console.log('🛡️ WebGL protection initialized');
    console.log('Fake GPU:', this.fakeWebGLData.vendor, this.fakeWebGLData.renderer);
  }

  /**
   * Generate fake WebGL data based on options
   */
  private generateFakeWebGLData(options: WebGLProtectionOptions) {
    // GPU database for realistic spoofing
    const gpuDatabase = {
      'MacBook Pro': {
        vendor: 'Apple Inc.',
        renderer: 'Apple GPU',
        shadingLanguageVersion: 'WebGL GLSL ES 3.0 (OpenGL ES GLSL ES 3.0 Chromium)',
        version: 'WebGL 2.0 (OpenGL ES 3.0 Chromium)',
        maxTextureSize: 16384,
        maxCubeMapTextureSize: 8192,
        maxRenderbufferSize: 16384,
        maxVertexAttribs: 16,
        maxTextureUnits: 16,
        maxVertexUniformVectors: 256,
        maxFragmentUniformVectors: 224,
        extensions: [
          'OES_texture_float', 'OES_texture_half_float', 'WEBGL_color_buffer_float',
          'WEBGL_depth_texture', 'OES_vertex_array_object', 'WEBGL_debug_renderer_info',
          'WEBGL_lose_context', 'WEBGL_compressed_texture_astc',
          'EXT_texture_filter_anisotropic', 'WEBKIT_EXT_texture_filter_anisotropic',
          'MOZ_WEBGL_lose_context', 'MOZ_WEBGL_debug_renderer_info'
        ]
      },
      'Windows Desktop': {
        vendor: 'Google Inc. (Intel)',
        renderer: 'ANGLE (Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0)',
        shadingLanguageVersion: 'WebGL GLSL ES 3.0 (OpenGL ES GLSL ES 3.0 Chromium)',
        version: 'WebGL 2.0 (OpenGL ES 3.0 Chromium)',
        maxTextureSize: 16384,
        maxCubeMapTextureSize: 8192,
        maxRenderbufferSize: 16384,
        maxVertexAttribs: 16,
        maxTextureUnits: 8,
        maxVertexUniformVectors: 256,
        maxFragmentUniformVectors: 224,
        extensions: [
          'OES_texture_float', 'OES_texture_half_float', 'WEBGL_color_buffer_float',
          'WEBGL_depth_texture', 'OES_vertex_array_object', 'WEBGL_debug_renderer_info',
          'WEBGL_lose_context', 'WEBGL_compressed_texture_s3tc',
          'WEBGL_compressed_texture_etc', 'WEBGL_compressed_texture_pvrtc',
          'EXT_texture_filter_anisotropic', 'WEBKIT_EXT_texture_filter_anisotropic',
          'MOZ_WEBGL_lose_context', 'MOZ_WEBGL_debug_renderer_info'
        ]
      },
      'iPhone': {
        vendor: 'Apple Inc.',
        renderer: 'Apple GPU',
        shadingLanguageVersion: 'WebGL GLSL ES 3.0 (OpenGL ES GLSL ES 3.0 Chromium)',
        version: 'WebGL 2.0 (OpenGL ES 3.0 Chromium)',
        maxTextureSize: 8192,
        maxCubeMapTextureSize: 4096,
        maxRenderbufferSize: 8192,
        maxVertexAttribs: 16,
        maxTextureUnits: 16,
        maxVertexUniformVectors: 128,
        maxFragmentUniformVectors: 128,
        extensions: [
          'OES_texture_float', 'OES_texture_half_float', 'WEBGL_color_buffer_float',
          'WEBGL_depth_texture', 'OES_vertex_array_object', 'WEBGL_debug_renderer_info',
          'WEBGL_lose_context', 'WEBGL_compressed_texture_astc',
          'EXT_texture_filter_anisotropic', 'WEBKIT_EXT_texture_filter_anisotropic',
          'MOZ_WEBGL_lose_context', 'MOZ_WEBGL_debug_renderer_info'
        ]
      },
      'Android': {
        vendor: 'Google Inc. (Qualcomm)',
        renderer: 'Adreno (TM) 730',
        shadingLanguageVersion: 'WebGL GLSL ES 3.0 (OpenGL ES GLSL ES 3.0 Chromium)',
        version: 'WebGL 2.0 (OpenGL ES 3.0 Chromium)',
        maxTextureSize: 8192,
        maxCubeMapTextureSize: 4096,
        maxRenderbufferSize: 8192,
        maxVertexAttribs: 16,
        maxTextureUnits: 8,
        maxVertexUniformVectors: 256,
        maxFragmentUniformVectors: 224,
        extensions: [
          'OES_texture_float', 'OES_texture_half_float', 'WEBGL_color_buffer_float',
          'WEBGL_depth_texture', 'OES_vertex_array_object', 'WEBGL_debug_renderer_info',
          'WEBGL_lose_context', 'WEBGL_compressed_texture_astc',
          'EXT_texture_filter_anisotropic', 'WEBKIT_EXT_texture_filter_anisotropic',
          'MOZ_WEBGL_lose_context', 'MOZ_WEBGL_debug_renderer_info'
        ]
      }
    };

    // Select GPU based on device preset
    let selectedGPU = gpuDatabase['Windows Desktop']; // Default
    
    if (options.devicePreset) {
      if (options.devicePreset.includes('MacBook')) {
        selectedGPU = gpuDatabase['MacBook Pro'];
      } else if (options.devicePreset.includes('iPhone') || options.devicePreset.includes('iPad')) {
        selectedGPU = gpuDatabase['iPhone'];
      } else if (options.devicePreset.includes('Samsung') || options.devicePreset.includes('Pixel') || options.devicePreset.includes('Android')) {
        selectedGPU = gpuDatabase['Android'];
      } else if (options.devicePreset.includes('Windows')) {
        selectedGPU = gpuDatabase['Windows Desktop'];
      }
    }

    // Override with specific values if provided
    this.fakeWebGLData = {
      ...selectedGPU,
      vendor: options.vendor || selectedGPU.vendor,
      renderer: options.renderer || selectedGPU.renderer,
    };
  }

  /**
   * Override WebGL 1.0 methods
   */
  private overrideWebGLMethods() {
    const gl = WebGLRenderingContext.prototype;
    
    // Store original methods
    this.originalMethods.set('getParameter', gl.getParameter);
    this.originalMethods.set('getExtension', gl.getExtension);
    this.originalMethods.set('getSupportedExtensions', gl.getSupportedExtensions);
    this.originalMethods.set('getShaderPrecisionFormat', gl.getShaderPrecisionFormat);
    this.originalMethods.set('readPixels', gl.readPixels);
    this.originalMethods.set('getBufferParameter', gl.getBufferParameter);
    this.originalMethods.set('getFramebufferAttachmentParameter', gl.getFramebufferAttachmentParameter);
    this.originalMethods.set('getProgramParameter', gl.getProgramParameter);
    this.originalMethods.set('getRenderbufferParameter', gl.getRenderbufferParameter);
    this.originalMethods.set('getShaderParameter', gl.getShaderParameter);
    this.originalMethods.set('getTexParameter', gl.getTexParameter);
    this.originalMethods.set('getUniform', gl.getUniform);
    this.originalMethods.set('getVertexAttrib', gl.getVertexAttrib);

    // Override getParameter to return fake values
    gl.getParameter = (parameter: number) => {
      const fakeValue = this.getFakeParameter(parameter);
      return fakeValue !== undefined ? fakeValue : this.originalMethods.get('getParameter').call(this, parameter);
    };

    // Override getExtension to control reported extensions
    gl.getExtension = (name: string) => {
      if (this.fakeWebGLData.extensions.includes(name)) {
        return this.originalMethods.get('getExtension').call(this, name);
      }
      return null; // Hide extensions we don't want to expose
    };

    // Override getSupportedExtensions
    gl.getSupportedExtensions = () => {
      return this.fakeWebGLData.extensions;
    };

    // Override getShaderPrecisionFormat to return fake precision
    gl.getShaderPrecisionFormat = (shaderType: number, precisionType: number) => {
      return {
        rangeMin: 127,
        rangeMax: 127,
        precision: 23
      };
    };

    // Override readPixels to add noise
    gl.readPixels = (x: number, y: number, width: number, height: number, format: number, type: number, pixels: ArrayBufferView) => {
      const result = this.originalMethods.get('readPixels').call(this, x, y, width, height, format, type, pixels);
      
      // Add noise to pixel data
      this.addNoiseToPixels(pixels);
      
      return result;
    };
  }

  /**
   * Override WebGL 2.0 methods if available
   */
  private overrideWebGL2Methods() {
    if (typeof WebGL2RenderingContext !== 'undefined') {
      const gl2 = WebGL2RenderingContext.prototype;
      
      // Store original WebGL2 methods
      this.originalMethods.set('getParameter2', gl2.getParameter);
      this.originalMethods.set('getExtension2', gl2.getExtension);
      this.originalMethods.set('getSupportedExtensions2', gl2.getSupportedExtensions);

      // Override WebGL2 methods similarly
      gl2.getParameter = (parameter: number) => {
        const fakeValue = this.getFakeParameter(parameter);
        return fakeValue !== undefined ? fakeValue : this.originalMethods.get('getParameter2').call(this, parameter);
      };

      gl2.getExtension = (name: string) => {
        if (this.fakeWebGLData.extensions.includes(name)) {
          return this.originalMethods.get('getExtension2').call(this, name);
        }
        return null;
      };

      gl2.getSupportedExtensions = () => {
        return this.fakeWebGLData.extensions;
      };
    }
  }

  /**
   * Get fake WebGL parameter value
   */
  private getFakeParameter(parameter: number): any {
    const paramMap: Record<number, any> = {
      // Vendor and renderer
      [WebGLRenderingContext.VENDOR]: this.fakeWebGLData.vendor,
      [WebGLRenderingContext.RENDERER]: this.fakeWebGLData.renderer,
      
      // Version info
      [WebGLRenderingContext.VERSION]: this.fakeWebGLData.version,
      [WebGLRenderingContext.SHADING_LANGUAGE_VERSION]: this.fakeWebGLData.shadingLanguageVersion,
      
      // Capabilities
      [WebGLRenderingContext.MAX_TEXTURE_SIZE]: this.fakeWebGLData.maxTextureSize,
      [WebGLRenderingContext.MAX_CUBE_MAP_TEXTURE_SIZE]: this.fakeWebGLData.maxCubeMapTextureSize,
      [WebGLRenderingContext.MAX_RENDERBUFFER_SIZE]: this.fakeWebGLData.maxRenderbufferSize,
      [WebGLRenderingContext.MAX_VERTEX_ATTRIBS]: this.fakeWebGLData.maxVertexAttribs,
      [WebGLRenderingContext.MAX_TEXTURE_IMAGE_UNITS]: this.fakeWebGLData.maxTextureUnits,
      [WebGLRenderingContext.MAX_VARYING_VECTORS]: 15,
      [WebGLRenderingContext.MAX_VERTEX_UNIFORM_VECTORS]: this.fakeWebGLData.maxVertexUniformVectors,
      [WebGLRenderingContext.MAX_FRAGMENT_UNIFORM_VECTORS]: this.fakeWebGLData.maxFragmentUniformVectors,
      
      // Additional WebGL 2.0 parameters
      [WebGL2RenderingContext.MAX_3D_TEXTURE_SIZE]: 2048,
      [WebGL2RenderingContext.MAX_ARRAY_TEXTURE_LAYERS]: 2048,
      [WebGL2RenderingContext.MAX_COLOR_ATTACHMENTS]: 8,
      [WebGL2RenderingContext.MAX_COMBINED_FRAGMENT_UNIFORM_VECTORS]: 352,
      [WebGL2RenderingContext.MAX_COMBINED_TEXTURE_IMAGE_UNITS]: 80,
      [WebGL2RenderingContext.MAX_COMBINED_VERTEX_UNIFORM_VECTORS]: 1024,
      [WebGL2RenderingContext.MAX_CUBE_MAP_TEXTURE_SIZE]: this.fakeWebGLData.maxCubeMapTextureSize,
      [WebGL2RenderingContext.MAX_FRAGMENT_UNIFORM_VECTORS]: this.fakeWebGLData.maxFragmentUniformVectors,
      [WebGL2RenderingContext.MAX_PROGRAM_TEXEL_OFFSET]: 7,
      [WebGL2RenderingContext.MAX_SAMPLER_TEXTURE_IMAGE_UNITS]: 16,
      [WebGL2RenderingContext.MAX_TEXTURE_IMAGE_UNITS]: this.fakeWebGLData.maxTextureUnits,
      [WebGL2RenderingContext.MAX_TEXTURE_SIZE]: this.fakeWebGLData.maxTextureSize,
      [WebGL2RenderingContext.MAX_TEXTURE_UNITS]: this.fakeWebGLData.maxTextureUnits,
      [WebGL2RenderingContext.MAX_VARYING_COMPONENTS]: 60,
      [WebGL2RenderingContext.MAX_VERTEX_ATTRIBS]: this.fakeWebGLData.maxVertexAttribs,
      [WebGL2RenderingContext.MAX_VERTEX_TEXTURE_IMAGE_UNITS]: 16,
      [WebGL2RenderingContext.MAX_VERTEX_UNIFORM_VECTORS]: this.fakeWebGLData.maxVertexUniformVectors,
      [WebGL2RenderingContext.MIN_PROGRAM_TEXEL_OFFSET]: -8,
      [WebGL2RenderingContext.NUM_COMPRESSED_TEXTURE_FORMATS]: 23,
      [WebGL2RenderingContext.MAX_VIEWPORT_DIMS]: [8192, 8192, 8192, 8192],
    };

    return paramMap[parameter];
  }

  /**
   * Add noise to pixel data to change fingerprint
   */
  private addNoiseToPixels(pixels: ArrayBufferView) {
    try {
      const view = pixels instanceof Uint8Array ? pixels : new Uint8Array(pixels.buffer);
      
      // Modify a small percentage of pixels
      const numModifications = Math.floor(view.length * 0.0001); // 0.01% of pixels
      for (let i = 0; i < numModifications; i++) {
        const index = Math.floor(Math.random() * (view.length / 4)) * 4;
        
        // Add slight noise to RGB channels
        view[index] = Math.max(0, Math.min(255, view[index] + Math.floor(Math.random() * 3) - 1));
        view[index + 1] = Math.max(0, Math.min(255, view[index + 1] + Math.floor(Math.random() * 3) - 1));
        view[index + 2] = Math.max(0, Math.min(255, view[index + 2] + Math.floor(Math.random() * 3) - 1));
        // Keep alpha channel unchanged
      }
    } catch (error) {
      console.warn('Error adding noise to WebGL pixels:', error);
    }
  }

  /**
   * Clean up and restore original methods
   */
  destroy() {
    if (!this.isActive) return;
    
    // Restore WebGL 1.0 methods
    const gl = WebGLRenderingContext.prototype;
    for (const [methodName, originalMethod] of this.originalMethods) {
      if (methodName.endsWith('2')) continue; // Skip WebGL2 methods
      gl[methodName as keyof WebGLRenderingContext] = originalMethod;
    }
    
    // Restore WebGL 2.0 methods
    if (typeof WebGL2RenderingContext !== 'undefined') {
      const gl2 = WebGL2RenderingContext.prototype;
      for (const [methodName, originalMethod] of this.originalMethods) {
        if (methodName.endsWith('2')) {
          gl2[methodName.replace('2', '') as keyof WebGL2RenderingContext] = originalMethod;
        }
      }
    }
    
    this.originalMethods.clear();
    this.fakeWebGLData = {};
    this.isActive = false;
    
    console.log('🛡️ WebGL protection disabled');
  }

  /**
   * Check if protection is active
   */
  isProtectionActive(): boolean {
    return this.isActive;
  }

  /**
   * Get current fake WebGL data
   */
  getWebGLData(): any {
    return { ...this.fakeWebGLData };
  }

  /**
   * Force update of WebGL data
   */
  updateWebGLData(options: WebGLProtectionOptions) {
    this.generateFakeWebGLData(options);
    
    if (this.isActive) {
      console.log('🛡️ WebGL data updated');
      console.log('New GPU:', this.fakeWebGLData.vendor, this.fakeWebGLData.renderer);
    }
  }
}

export const webglProtector = new WebGLProtector();