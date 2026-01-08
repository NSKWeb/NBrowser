// Fingerprint Status Badge Component
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Shield, 
  ShieldCheck, 
  ShieldAlert, 
  XCircle, 
  RefreshCw, 
  TestTube,
  Eye,
  EyeOff,
  AlertTriangle
} from 'lucide-react';

interface FingerprintStatusProps {
  validationScore?: number;
  detectionRisk?: 'low' | 'medium' | 'high';
  hasFingerprint?: boolean;
  lastUpdate?: string;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
  showProgress?: boolean;
  className?: string;
}

export function FingerprintStatus({
  validationScore,
  detectionRisk,
  hasFingerprint,
  lastUpdate,
  onClick,
  size = 'md',
  showProgress = true,
  className = ''
}: FingerprintStatusProps) {
  const getStatusIcon = () => {
    if (!hasFingerprint) {
      return <RefreshCw className="h-3 w-3" />;
    }
    
    if (!validationScore) {
      return <TestTube className="h-3 w-3" />;
    }
    
    if (validationScore >= 80) {
      return <ShieldCheck className="h-3 w-3" />;
    } else if (validationScore >= 60) {
      return <ShieldAlert className="h-3 w-3" />;
    } else {
      return <XCircle className="h-3 w-3" />;
    }
  };

  const getStatusColor = () => {
    if (!hasFingerprint) return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
    if (!validationScore) return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
    
    if (validationScore >= 80) return 'text-green-500 bg-green-500/10 border-green-500/20';
    if (validationScore >= 60) return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
    return 'text-red-500 bg-red-500/10 border-red-500/20';
  };

  const getRiskColor = () => {
    switch (detectionRisk) {
      case 'low': return 'text-green-500';
      case 'medium': return 'text-yellow-500';
      case 'high': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getStatusText = () => {
    if (!hasFingerprint) return 'No Fingerprint';
    if (!validationScore) return 'Untested';
    if (validationScore >= 80) return 'Secure';
    if (validationScore >= 60) return 'Moderate';
    return 'Weak';
  };

  const formatLastUpdate = (dateString?: string) => {
    if (!dateString) return '';
    
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      
      if (diffDays === 0) {
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        if (diffHours === 0) {
          const diffMinutes = Math.floor(diffMs / (1000 * 60));
          return `${diffMinutes}m ago`;
        }
        return `${diffHours}h ago`;
      } else if (diffDays < 7) {
        return `${diffDays}d ago`;
      } else {
        return date.toLocaleDateString();
      }
    } catch {
      return '';
    }
  };

  if (size === 'sm') {
    return (
      <Badge
        variant="outline"
        className={`${getStatusColor()} ${onClick ? 'cursor-pointer hover:opacity-80' : ''} ${className}`}
        onClick={onClick}
      >
        <div className="flex items-center space-x-1">
          {getStatusIcon()}
          <span className="text-xs">{getStatusText()}</span>
          {validationScore && (
            <span className="text-xs font-mono">({validationScore})</span>
          )}
        </div>
      </Badge>
    );
  }

  return (
    <div className={`space-y-2 ${className}`}>
      <div 
        className={`flex items-center justify-between ${onClick ? 'cursor-pointer hover:bg-gray-800/50 rounded-lg p-2 -m-2 transition-colors' : ''}`}
        onClick={onClick}
      >
        <div className="flex items-center space-x-2">
          <div className={`${getStatusColor()} rounded-lg p-1`}>
            {getStatusIcon()}
          </div>
          <div>
            <div className="text-sm font-medium text-white">
              {getStatusText()}
            </div>
            {lastUpdate && (
              <div className="text-xs text-gray-400">
                Updated {formatLastUpdate(lastUpdate)}
              </div>
            )}
          </div>
        </div>
        
        {detectionRisk && (
          <Badge 
            variant="outline" 
            className={`${getRiskColor()} border-current text-xs`}
          >
            {detectionRisk.toUpperCase()}
          </Badge>
        )}
      </div>
      
      {showProgress && validationScore && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-gray-400">Security Score</span>
            <span className={`font-mono ${getStatusColor().split(' ')[0]}`}>
              {validationScore}/100
            </span>
          </div>
          <Progress 
            value={validationScore} 
            className="h-1"
          />
        </div>
      )}
      
      {!hasFingerprint && (
        <div className="flex items-center space-x-1 text-xs text-yellow-400">
          <AlertTriangle className="h-3 w-3" />
          <span>Generate fingerprint to improve security</span>
        </div>
      )}
      
      {validationScore && validationScore < 60 && (
        <div className="flex items-center space-x-1 text-xs text-red-400">
          <AlertTriangle className="h-3 w-3" />
          <span>Low security score - consider regenerating</span>
        </div>
      )}
    </div>
  );
}

interface FingerprintHealthOverviewProps {
  profiles: Array<{
    id: string;
    name: string;
    validationScore?: number;
    detectionRisk?: 'low' | 'medium' | 'high';
    hasFingerprint?: boolean;
    lastFingerprintUpdate?: string;
  }>;
  className?: string;
}

export function FingerprintHealthOverview({ 
  profiles, 
  className = '' 
}: FingerprintHealthOverviewProps) {
  const totalProfiles = profiles.length;
  const healthyProfiles = profiles.filter(p => 
    p.hasFingerprint && p.validationScore && p.validationScore >= 80
  ).length;
  const warningProfiles = profiles.filter(p => 
    p.hasFingerprint && p.validationScore && p.validationScore >= 60 && p.validationScore < 80
  ).length;
  const criticalProfiles = profiles.filter(p => 
    !p.hasFingerprint || (p.validationScore && p.validationScore < 60)
  ).length;

  const overallHealthScore = totalProfiles > 0 
    ? Math.round((healthyProfiles * 100 + warningProfiles * 60 + criticalProfiles * 20) / totalProfiles)
    : 0;

  const getHealthColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getHealthIcon = (score: number) => {
    if (score >= 80) return <ShieldCheck className="h-5 w-5 text-green-500" />;
    if (score >= 60) return <ShieldAlert className="h-5 w-5 text-yellow-500" />;
    return <XCircle className="h-5 w-5 text-red-500" />;
  };

  return (
    <div className={`bg-gray-900/50 rounded-lg p-4 border border-gray-800 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white flex items-center">
          <Shield className="h-5 w-5 mr-2" />
          Fingerprint Health
        </h3>
        <div className="flex items-center space-x-2">
          {getHealthIcon(overallHealthScore)}
          <span className={`text-lg font-bold ${getHealthColor(overallHealthScore)}`}>
            {overallHealthScore}%
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-green-500">{healthyProfiles}</div>
          <div className="text-xs text-gray-400">Healthy</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-yellow-500">{warningProfiles}</div>
          <div className="text-xs text-gray-400">Warning</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-red-500">{criticalProfiles}</div>
          <div className="text-xs text-gray-400">Critical</div>
        </div>
      </div>

      <div className="space-y-2">
        <Progress value={overallHealthScore} className="h-2" />
        <div className="flex justify-between text-xs text-gray-400">
          <span>Overall Security</span>
          <span>{totalProfiles} profiles</span>
        </div>
      </div>

      {criticalProfiles > 0 && (
        <div className="mt-3 p-2 bg-red-500/10 border border-red-500/20 rounded text-red-300 text-xs">
          <div className="flex items-center space-x-1">
            <AlertTriangle className="h-3 w-3" />
            <span>{criticalProfiles} profiles need attention</span>
          </div>
        </div>
      )}
    </div>
  );
}