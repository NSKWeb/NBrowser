// Fingerprint Management API Services for Web Interface
import { api } from './api';

export interface BrowserFingerprint {
  id: string;
  name: string;
  fingerprint: any;
  devicePreset?: string;
  timezone: string;
  language: string;
  fontList: string[];
  pluginList?: any;
  webglData?: any;
  canvasFingerprint?: string;
  hardwareConcurrency?: number;
  deviceMemory?: number;
  maxTouchPoints?: number;
  validationScore?: number;
  lastFingerprintUpdate?: string;
  detectionRisk?: 'low' | 'medium' | 'high';
  createdAt: string;
  updatedAt: string;
}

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

export interface ValidationResult {
  isValid: boolean;
  issues: string[];
  score: number;
  warnings: string[];
}

export interface TestResults {
  passedTests: string[];
  failedTests: string[];
  detectionRisk: 'low' | 'medium' | 'high';
  tests: Array<{
    name: string;
    passed: boolean;
    risk: 'low' | 'medium' | 'high';
    details?: string;
  }>;
  overallScore: number;
}

export interface GenerateFingerprintOptions {
  devicePreset?: string;
  os?: string;
  browser?: string;
  device?: string;
  language?: string;
  timezone?: string;
  customFonts?: string[];
}

class FingerprintAPI {
  /**
   * Generate a new fingerprint for a profile
   */
  async generateFingerprint(
    profileId: string,
    options: GenerateFingerprintOptions = {}
  ): Promise<{ profile: BrowserFingerprint; fingerprint: BrowserFingerprint }> {
    const response = await api.post(`/profiles/${profileId}/generate-fingerprint`, options);
    return response.data.data;
  }

  /**
   * Get current fingerprint for a profile
   */
  async getFingerprint(profileId: string): Promise<{ fingerprint: BrowserFingerprint }> {
    const response = await api.get(`/profiles/${profileId}/fingerprint`);
    return response.data.data;
  }

  /**
   * Validate fingerprint authenticity
   */
  async validateFingerprint(profileId: string): Promise<{ validation: ValidationResult }> {
    const response = await api.post(`/profiles/${profileId}/validate-fingerprint`);
    return response.data.data;
  }

  /**
   * Test fingerprint against detection systems
   */
  async testFingerprint(profileId: string): Promise<{ testResults: TestResults }> {
    const response = await api.get(`/profiles/${profileId}/test-fingerprint`);
    return response.data.data;
  }

  /**
   * Get available device presets
   */
  async getDevicePresets(): Promise<{ devicePresets: Record<string, DevicePreset> }> {
    const response = await api.get('/profiles/device-presets');
    return response.data.data;
  }

  /**
   * Get available user agents
   */
  async getUserAgents(): Promise<{ userAgents: any[] }> {
    const response = await api.get('/profiles/user-agents');
    return response.data.data;
  }

  /**
   * Update profile with fingerprint data
   */
  async updateProfileFingerprint(
    profileId: string,
    fingerprintData: Partial<BrowserFingerprint>
  ): Promise<{ profile: BrowserFingerprint }> {
    const response = await api.put(`/profiles/${profileId}`, fingerprintData);
    return response.data.data;
  }

  /**
   * Get fingerprint statistics for a user
   */
  async getFingerprintStatistics(): Promise<{
    totalProfiles: number;
    averageScore: number;
    riskDistribution: {
      low: number;
      medium: number;
      high: number;
    };
    deviceTypes: Record<string, number>;
  }> {
    // This would be a new endpoint in a real implementation
    // For now, we'll aggregate data from existing profiles
    const profiles = await api.get('/profiles');
    const profileData = profiles.data.data?.profiles || [];

    const totalProfiles = profileData.length;
    const validProfiles = profileData.filter((p: any) => p.validationScore > 0);
    const averageScore =
      validProfiles.length > 0
        ? validProfiles.reduce((sum: number, p: any) => sum + (p.validationScore || 0), 0) /
          validProfiles.length
        : 0;

    const riskDistribution = {
      low: profileData.filter((p: any) => p.detectionRisk === 'low').length,
      medium: profileData.filter((p: any) => p.detectionRisk === 'medium').length,
      high: profileData.filter((p: any) => p.detectionRisk === 'high').length,
    };

    // Count device types from device presets
    const deviceTypes: Record<string, number> = {};
    profileData.forEach((profile: any) => {
      const deviceType = this.getDeviceTypeFromPreset(profile.devicePreset);
      deviceTypes[deviceType] = (deviceTypes[deviceType] || 0) + 1;
    });

    return {
      totalProfiles,
      averageScore: Math.round(averageScore),
      riskDistribution,
      deviceTypes,
    };
  }

  /**
   * Helper method to determine device type from preset name
   */
  private getDeviceTypeFromPreset(presetName?: string): string {
    if (!presetName) return 'Unknown';

    if (presetName.includes('MacBook')) return 'macOS Desktop';
    if (presetName.includes('Windows')) return 'Windows Desktop';
    if (presetName.includes('iPhone') || presetName.includes('iPad')) return 'iOS';
    if (presetName.includes('Samsung') || presetName.includes('Pixel') || presetName.includes('Android'))
      return 'Android';

    return 'Unknown';
  }

  /**
   * Bulk validate multiple profiles
   */
  async bulkValidateFingerprints(profileIds: string[]): Promise<{
    results: Array<{
      profileId: string;
      validation: ValidationResult;
      success: boolean;
    }>;
  }> {
    const results = await Promise.allSettled(
      profileIds.map(async (profileId) => {
        try {
          const validation = await this.validateFingerprint(profileId);
          return {
            profileId,
            validation: validation.validation,
            success: true,
          };
        } catch (error) {
          return {
            profileId,
            validation: {
              isValid: false,
              issues: ['Validation failed'],
              score: 0,
              warnings: [],
            },
            success: false,
          };
        }
      })
    );

    return {
      results: results.map((result) =>
        result.status === 'fulfilled'
          ? result.value
          : {
              profileId: 'unknown',
              validation: {
                isValid: false,
                issues: ['Bulk validation failed'],
                score: 0,
                warnings: [],
              },
              success: false,
            }
      ),
    };
  }

  /**
   * Get fingerprint health status
   */
  async getFingerprintHealth(): Promise<{
    healthy: number;
    warning: number;
    critical: number;
    total: number;
    recommendations: string[];
  }> {
    const profiles = await api.get('/profiles');
    const profileData = profiles.data.data?.profiles || [];

    let healthy = 0;
    let warning = 0;
    let critical = 0;
    const recommendations: string[] = [];

    profileData.forEach((profile: any) => {
      const score = profile.validationScore || 0;
      const risk = profile.detectionRisk;

      if (score >= 80 && risk === 'low') {
        healthy++;
      } else if (score >= 60 && risk !== 'high') {
        warning++;
      } else {
        critical++;
      }
    });

    // Generate recommendations
    if (critical > healthy) {
      recommendations.push('Consider regenerating fingerprints for profiles with low scores');
    }
    if (warning > healthy / 2) {
      recommendations.push('Review profiles with medium detection risk');
    }
    if (healthy === 0) {
      recommendations.push('All profiles need fingerprint regeneration');
    }

    return {
      healthy,
      warning,
      critical,
      total: profileData.length,
      recommendations,
    };
  }
}

export const fingerprintAPI = new FingerprintAPI();
