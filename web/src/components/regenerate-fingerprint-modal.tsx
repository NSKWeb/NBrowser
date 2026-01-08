// Regenerate Fingerprint Modal Component
import React, { useState, useEffect } from 'react';
import { fingerprintAPI, DevicePreset } from '@/lib/fingerprint-api';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  RefreshCw, 
  Monitor, 
  Smartphone, 
  Tablet,
  Globe, 
  Settings,
  Shuffle,
  Zap,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';

interface RegenerateFingerprintModalProps {
  profile: {
    id: string;
    name: string;
  };
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (fingerprint: any) => void;
}

interface RegenerationOptions {
  devicePreset?: string;
  os?: string;
  browser?: string;
  device?: string;
  language?: string;
  timezone?: string;
  customFonts?: string[];
  keepExistingSettings?: boolean;
}

export function RegenerateFingerprintModal({
  profile,
  isOpen,
  onClose,
  onSuccess
}: RegenerateFingerprintModalProps) {
  const [devicePresets, setDevicePresets] = useState<Record<string, DevicePreset>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');
  const [options, setOptions] = useState<RegenerationOptions>({
    keepExistingSettings: true
  });

  useEffect(() => {
    if (isOpen) {
      loadDevicePresets();
    }
  }, [isOpen]);

  const loadDevicePresets = async () => {
    try {
      const response = await fingerprintAPI.getDevicePresets();
      setDevicePresets(response.devicePresets);
    } catch (error) {
      console.error('Failed to load device presets:', error);
    }
  };

  const handleRegenerate = async () => {
    setIsLoading(true);
    setProgress(0);
    
    try {
      // Simulate progress steps
      const steps = [
        { step: 'Analyzing current settings...', progress: 20 },
        { step: 'Generating device configuration...', progress: 40 },
        { step: 'Creating browser fingerprint...', progress: 60 },
        { step: 'Validating fingerprint integrity...', progress: 80 },
        { step: 'Applying protection mechanisms...', progress: 100 }
      ];

      for (const { step, progress: stepProgress } of steps) {
        setCurrentStep(step);
        setProgress(stepProgress);
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // Generate the fingerprint
      const response = await fingerprintAPI.generateFingerprint(profile.id, options);
      onSuccess(response.fingerprint);
      
      setProgress(100);
      setCurrentStep('Fingerprint generated successfully!');
      
      // Close modal after a short delay
      setTimeout(() => {
        onClose();
        onSuccess(response.fingerprint);
      }, 1000);

    } catch (error) {
      console.error('Failed to generate fingerprint:', error);
      setCurrentStep('Failed to generate fingerprint');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOptionChange = (key: keyof RegenerationOptions, value: any) => {
    setOptions(prev => ({ ...prev, [key]: value }));
  };

  const getDeviceIcon = (presetName: string) => {
    if (presetName.includes('MacBook') || presetName.includes('Windows')) {
      return <Monitor className="h-4 w-4" />;
    } else if (presetName.includes('iPhone') || presetName.includes('Galaxy S') || presetName.includes('Pixel')) {
      return <Smartphone className="h-4 w-4" />;
    } else if (presetName.includes('iPad') || presetName.includes('Galaxy Tab')) {
      return <Tablet className="h-4 w-4" />;
    }
    return <Monitor className="h-4 w-4" />;
  };

  const popularPresets = Object.entries(devicePresets)
    .filter(([name]) => 
      name.includes('MacBook Pro 14') ||
      name.includes('Windows Desktop') ||
      name.includes('iPhone 15') ||
      name.includes('Samsung Galaxy S24') ||
      name.includes('Google Pixel 8')
    );

  const formatDeviceInfo = (preset: DevicePreset) => {
    return `${preset.screenWidth}×${preset.screenHeight}, ${preset.hardwareConcurrency}cores, ${preset.deviceMemory}GB RAM`;
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-2">
            Regenerate Fingerprint
          </h2>
          <p className="text-gray-400">
            Generate a new unique fingerprint for <span className="text-white font-medium">{profile.name}</span>
          </p>
        </div>

        {isLoading ? (
          /* Loading State */
          <Card>
            <CardContent className="py-8">
              <div className="text-center space-y-4">
                <Loader2 className="h-12 w-12 text-blue-500 mx-auto animate-spin" />
                <div>
                  <h3 className="text-lg font-semibold text-white">{currentStep}</h3>
                  <p className="text-gray-400">This may take a few moments...</p>
                </div>
                <div className="max-w-xs mx-auto">
                  <Progress value={progress} className="h-2" />
                  <p className="text-sm text-gray-400 mt-2">{progress}% complete</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Quick Options */}
            <Tabs defaultValue="quick" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="quick">Quick Setup</TabsTrigger>
                <TabsTrigger value="advanced">Advanced</TabsTrigger>
              </TabsList>

              {/* Quick Setup Tab */}
              <TabsContent value="quick" className="space-y-4">
                {/* Popular Devices */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Zap className="h-5 w-5 mr-2" />
                      Popular Device Presets
                    </CardTitle>
                    <CardDescription>
                      Choose from commonly used device configurations
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {popularPresets.map(([name, preset]) => (
                        <div
                          key={name}
                          className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                            options.devicePreset === name
                              ? 'border-blue-500 bg-blue-500/10'
                              : 'border-gray-700 hover:border-gray-600 hover:bg-gray-800/50'
                          }`}
                          onClick={() => handleOptionChange('devicePreset', name)}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              {getDeviceIcon(name)}
                              <span className="font-medium text-white">{name}</span>
                            </div>
                            {options.devicePreset === name && (
                              <CheckCircle className="h-4 w-4 text-blue-500" />
                            )}
                          </div>
                          <p className="text-xs text-gray-400">
                            {formatDeviceInfo(preset)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Keep Settings Option */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Settings className="h-5 w-5 mr-2" />
                      Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="keepSettings"
                        checked={options.keepExistingSettings}
                        onCheckedChange={(checked) => 
                          handleOptionChange('keepExistingSettings', checked)
                        }
                      />
                      <Label htmlFor="keepSettings" className="text-white">
                        Keep existing language and timezone settings
                      </Label>
                    </div>
                    <p className="text-sm text-gray-400 mt-2">
                      If unchecked, new language and timezone will be randomly selected
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Advanced Tab */}
              <TabsContent value="advanced" className="space-y-4">
                {/* Device Preset Selection */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Monitor className="h-5 w-5 mr-2" />
                      Device Configuration
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="devicePreset">Device Preset</Label>
                      <Select
                        value={options.devicePreset || ''}
                        onValueChange={(value) => handleOptionChange('devicePreset', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a device preset" />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(devicePresets).map(([name, preset]) => (
                            <SelectItem key={name} value={name}>
                              <div className="flex items-center space-x-2">
                                {getDeviceIcon(name)}
                                <span>{name}</span>
                                <Badge variant="secondary" className="ml-auto">
                                  {formatDeviceInfo(preset)}
                                </Badge>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>

                {/* Browser & OS */}
                <Card>
                  <CardHeader>
                    <CardTitle>Browser & OS Configuration</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="os">Operating System</Label>
                        <Select
                          value={options.os || ''}
                          onValueChange={(value) => handleOptionChange('os', value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select OS" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="windows">Windows</SelectItem>
                            <SelectItem value="macos">macOS</SelectItem>
                            <SelectItem value="linux">Linux</SelectItem>
                            <SelectItem value="ios">iOS</SelectItem>
                            <SelectItem value="android">Android</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="browser">Browser</Label>
                        <Select
                          value={options.browser || ''}
                          onValueChange={(value) => handleOptionChange('browser', value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select browser" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="chrome">Chrome</SelectItem>
                            <SelectItem value="firefox">Firefox</SelectItem>
                            <SelectItem value="safari">Safari</SelectItem>
                            <SelectItem value="edge">Edge</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Language & Region */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Globe className="h-5 w-5 mr-2" />
                      Language & Region
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="language">Primary Language</Label>
                        <Input
                          id="language"
                          placeholder="e.g., en-US"
                          value={options.language || ''}
                          onChange={(e) => handleOptionChange('language', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="timezone">Timezone</Label>
                        <Input
                          id="timezone"
                          placeholder="e.g., America/New_York"
                          value={options.timezone || ''}
                          onChange={(e) => handleOptionChange('timezone', e.target.value)}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Generation Preview */}
            {options.devicePreset && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Shuffle className="h-5 w-5 mr-2" />
                    Generation Preview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-gray-800 rounded-lg p-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Device:</span>
                      <span className="text-white">{options.devicePreset}</span>
                    </div>
                    {options.os && (
                      <div className="flex justify-between">
                        <span className="text-gray-400">OS:</span>
                        <span className="text-white">{options.os}</span>
                      </div>
                    )}
                    {options.browser && (
                      <div className="flex justify-between">
                        <span className="text-gray-400">Browser:</span>
                        <span className="text-white">{options.browser}</span>
                      </div>
                    )}
                    {options.language && (
                      <div className="flex justify-between">
                        <span className="text-gray-400">Language:</span>
                        <span className="text-white">{options.language}</span>
                      </div>
                    )}
                    {options.timezone && (
                      <div className="flex justify-between">
                        <span className="text-gray-400">Timezone:</span>
                        <span className="text-white">{options.timezone}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Actions */}
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={onClose} disabled={isLoading}>
                Cancel
              </Button>
              <Button
                onClick={handleRegenerate}
                disabled={isLoading}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4 mr-2" />
                )}
                Generate Fingerprint
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}