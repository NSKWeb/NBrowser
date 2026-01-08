// Fingerprint Details Modal Component
import React, { useState, useEffect } from 'react';
import { BrowserFingerprint, ValidationResult, TestResults, fingerprintAPI } from '@/lib/fingerprint-api';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Shield, 
  ShieldCheck, 
  ShieldAlert, 
  RefreshCw, 
  TestTube, 
  Monitor, 
  Globe, 
  Cpu, 
  HardDrive,
  Smartphone,
  Eye,
  EyeOff,
  Copy,
  CheckCircle,
  AlertTriangle,
  XCircle
} from 'lucide-react';

interface FingerprintDetailsModalProps {
  profile: BrowserFingerprint;
  isOpen: boolean;
  onClose: () => void;
  onRegenerate?: () => void;
}

export function FingerprintDetailsModal({ 
  profile, 
  isOpen, 
  onClose, 
  onRegenerate 
}: FingerprintDetailsModalProps) {
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [testResults, setTestResults] = useState<TestResults | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadValidationData();
    }
  }, [isOpen, profile.id]);

  const loadValidationData = async () => {
    try {
      const [validationResult, testResult] = await Promise.all([
        fingerprintAPI.validateFingerprint(profile.id),
        fingerprintAPI.testFingerprint(profile.id)
      ]);
      
      setValidation(validationResult.validation);
      setTestResults(testResult.testResults);
    } catch (error) {
      console.error('Failed to load validation data:', error);
    }
  };

  const handleValidate = async () => {
    setIsValidating(true);
    try {
      const result = await fingerprintAPI.validateFingerprint(profile.id);
      setValidation(result.validation);
    } catch (error) {
      console.error('Validation failed:', error);
    } finally {
      setIsValidating(false);
    }
  };

  const handleTest = async () => {
    setIsTesting(true);
    try {
      const result = await fingerprintAPI.testFingerprint(profile.id);
      setTestResults(result.testResults);
    } catch (error) {
      console.error('Testing failed:', error);
    } finally {
      setIsTesting(false);
    }
  };

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  const getRiskColor = (risk: 'low' | 'medium' | 'high') => {
    switch (risk) {
      case 'low': return 'text-green-500';
      case 'medium': return 'text-yellow-500';
      case 'high': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getRiskIcon = (risk: 'low' | 'medium' | 'high') => {
    switch (risk) {
      case 'low': return <ShieldCheck className="h-4 w-4" />;
      case 'medium': return <ShieldAlert className="h-4 w-4" />;
      case 'high': return <XCircle className="h-4 w-4" />;
      default: return <Shield className="h-4 w-4" />;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="4xl">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">{profile.name}</h2>
            <p className="text-gray-400">Fingerprint Details & Analysis</p>
          </div>
          <div className="flex items-center space-x-2">
            {validation && (
              <Badge variant="outline" className={`${getScoreColor(validation.score)} border-current`}>
                Score: {validation.score}/100
              </Badge>
            )}
            {testResults && (
              <Badge variant="outline" className={`${getRiskColor(testResults.detectionRisk)} border-current`}>
                {getRiskIcon(testResults.detectionRisk)}
                {testResults.detectionRisk.toUpperCase()} RISK
              </Badge>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center space-x-2">
          <Button
            onClick={handleValidate}
            disabled={isValidating}
            variant="outline"
            size="sm"
          >
            {isValidating ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Shield className="h-4 w-4 mr-2" />
            )}
            Validate
          </Button>
          
          <Button
            onClick={handleTest}
            disabled={isTesting}
            variant="outline"
            size="sm"
          >
            {isTesting ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <TestTube className="h-4 w-4 mr-2" />
            )}
            Run Tests
          </Button>
          
          {onRegenerate && (
            <Button
              onClick={onRegenerate}
              variant="outline"
              size="sm"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Regenerate
            </Button>
          )}
        </div>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="technical">Technical</TabsTrigger>
            <TabsTrigger value="validation">Validation</TabsTrigger>
            <TabsTrigger value="tests">Tests</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Device Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Monitor className="h-5 w-5 mr-2" />
                    Device Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Device Type</span>
                    <span className="text-white">{profile.devicePreset || 'Unknown'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Screen Resolution</span>
                    <span className="text-white">{profile.screenWidth} × {profile.screenHeight}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Pixel Ratio</span>
                    <span className="text-white">{profile.devicePixelRatio}x</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">CPU Cores</span>
                    <span className="text-white">{profile.hardwareConcurrency}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Memory</span>
                    <span className="text-white">{profile.deviceMemory} GB</span>
                  </div>
                </CardContent>
              </Card>

              {/* Locale Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Globe className="h-5 w-5 mr-2" />
                    Locale & Region
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Language</span>
                    <span className="text-white">{profile.language}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Timezone</span>
                    <span className="text-white">{profile.timezone}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Timezone Offset</span>
                    <span className="text-white">{profile.timezoneOffset} minutes</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Languages</span>
                    <span className="text-white">{profile.languages?.join(', ') || 'Unknown'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Platform</span>
                    <span className="text-white">{profile.platform}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* User Agent */}
            <Card>
              <CardHeader>
                <CardTitle>User Agent</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-gray-800 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <code className="text-sm text-green-400 flex-1 truncate">
                      {profile.userAgent}
                    </code>
                    <Button
                      onClick={() => copyToClipboard(profile.userAgent, 'userAgent')}
                      variant="ghost"
                      size="sm"
                      className="ml-2"
                    >
                      {copiedField === 'userAgent' ? (
                        <CheckCircle className="h-4 w-4 text-green-400" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Technical Tab */}
          <TabsContent value="technical" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* WebGL Info */}
              <Card>
                <CardHeader>
                  <CardTitle>WebGL Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Vendor</span>
                    <span className="text-white text-right text-xs">
                      {profile.webgl?.vendor || 'Not available'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Renderer</span>
                    <span className="text-white text-right text-xs">
                      {profile.webgl?.renderer || 'Not available'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Extensions</span>
                    <span className="text-white">
                      {profile.webgl?.extensions?.length || 0}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Hardware Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Cpu className="h-5 w-5 mr-2" />
                    Hardware
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Touch Points</span>
                    <span className="text-white">{profile.maxTouchPoints}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Screen Color Depth</span>
                    <span className="text-white">{profile.screenColorDepth} bit</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Color Depth</span>
                    <span className="text-white">{profile.screenColorDepth} bit</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Fonts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Fonts ({profile.fonts?.length || 0})</span>
                  <Button
                    onClick={() => copyToClipboard(profile.fonts?.join(', ') || '', 'fonts')}
                    variant="ghost"
                    size="sm"
                  >
                    {copiedField === 'fonts' ? (
                      <CheckCircle className="h-4 w-4 text-green-400" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="max-h-40 overflow-y-auto">
                  <div className="flex flex-wrap gap-2">
                    {profile.fonts?.map((font, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {font}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Canvas Fingerprint */}
            <Card>
              <CardHeader>
                <CardTitle>Canvas Fingerprint</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-gray-800 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <code className="text-sm text-purple-400 flex-1 truncate">
                      {profile.canvasFingerprint || 'Not generated'}
                    </code>
                    {profile.canvasFingerprint && (
                      <Button
                        onClick={() => copyToClipboard(profile.canvasFingerprint!, 'canvas')}
                        variant="ghost"
                        size="sm"
                        className="ml-2"
                      >
                        {copiedField === 'canvas' ? (
                          <CheckCircle className="h-4 w-4 text-green-400" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Validation Tab */}
          <TabsContent value="validation" className="space-y-4">
            {validation ? (
              <>
                {/* Validation Score */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Validation Score</span>
                      <span className={`text-2xl font-bold ${getScoreColor(validation.score)}`}>
                        {validation.score}/100
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Progress value={validation.score} className="mb-4" />
                    <div className="flex items-center space-x-2">
                      {validation.isValid ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-500" />
                      )}
                      <span className={validation.isValid ? 'text-green-500' : 'text-red-500'}>
                        {validation.isValid ? 'Valid Fingerprint' : 'Invalid Fingerprint'}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {/* Issues */}
                {validation.issues.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center text-red-400">
                        <AlertTriangle className="h-5 w-5 mr-2" />
                        Issues ({validation.issues.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {validation.issues.map((issue, index) => (
                          <li key={index} className="flex items-center text-red-300">
                            <XCircle className="h-4 w-4 mr-2 flex-shrink-0" />
                            {issue}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {/* Warnings */}
                {validation.warnings.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center text-yellow-400">
                        <AlertTriangle className="h-5 w-5 mr-2" />
                        Warnings ({validation.warnings.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {validation.warnings.map((warning, index) => (
                          <li key={index} className="flex items-center text-yellow-300">
                            <AlertTriangle className="h-4 w-4 mr-2 flex-shrink-0" />
                            {warning}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}
              </>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-400">No validation data available</p>
                  <Button onClick={handleValidate} variant="outline" className="mt-4">
                    Run Validation
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Tests Tab */}
          <TabsContent value="tests" className="space-y-4">
            {testResults ? (
              <>
                {/* Test Summary */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Test Results</span>
                      <Badge variant="outline" className={`${getRiskColor(testResults.detectionRisk)} border-current`}>
                        {getRiskIcon(testResults.detectionRisk)}
                        {testResults.detectionRisk.toUpperCase()} RISK
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4 mb-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-500">
                          {testResults.passedTests.length}
                        </div>
                        <div className="text-sm text-gray-400">Passed</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-red-500">
                          {testResults.failedTests.length}
                        </div>
                        <div className="text-sm text-gray-400">Failed</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-500">
                          {testResults.overallScore}
                        </div>
                        <div className="text-sm text-gray-400">Score</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Individual Tests */}
                <Card>
                  <CardHeader>
                    <CardTitle>Test Details</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {testResults.tests.map((test, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                          <div className="flex items-center space-x-3">
                            {test.passed ? (
                              <CheckCircle className="h-5 w-5 text-green-500" />
                            ) : (
                              <XCircle className="h-5 w-5 text-red-500" />
                            )}
                            <div>
                              <div className="text-white font-medium">{test.name}</div>
                              {test.details && (
                                <div className="text-sm text-gray-400">{test.details}</div>
                              )}
                            </div>
                          </div>
                          <Badge variant="outline" className={`${getRiskColor(test.risk)} border-current`}>
                            {test.risk.toUpperCase()}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <TestTube className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-400">No test results available</p>
                  <Button onClick={handleTest} variant="outline" className="mt-4">
                    Run Tests
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="flex justify-end space-x-2">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}