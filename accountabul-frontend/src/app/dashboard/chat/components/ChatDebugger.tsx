/* eslint-disable */
"use client";
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle, Info, RefreshCw } from 'lucide-react';
import { useACSToken } from '@/hooks/useACSToken';
import { getUserRoleData, getEffectiveRole } from '@/app/auth/useSupabaseAuth';
import { chatService } from '@/services/ChatService';

interface ValidationResult {
  isValid: boolean;
  message: string;
  details?: any;
}

const ChatDebugger: React.FC = () => {
  const { acsToken, acsUserId, hasValidACSToken, isLoadingACS } = useACSToken();
  const [acsValidation, setAcsValidation] = useState<ValidationResult | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  const { vendor, buyer } = getUserRoleData();
  const effectiveRole = getEffectiveRole();

  const validateACSAccess = async () => {
    setIsValidating(true);
    try {
      const result = await chatService.validateACSAccess();
      setAcsValidation(result);
    } catch (error) {
      setAcsValidation({
        isValid: false,
        message: `Validation failed: ${error}`,
      });
    } finally {
      setIsValidating(false);
    }
  };

  useEffect(() => {
    if (hasValidACSToken) {
      validateACSAccess();
    }
  }, [hasValidACSToken]);

  return (
    <Card className="w-full max-w-4xl mx-auto mt-4 border-yellow-200 bg-yellow-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-yellow-800">
          <Info className="h-5 w-5" />
          Chat Service Debugger
        </CardTitle>
        <CardDescription>
          This component helps diagnose chat access issues. Remove this in production.
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* User Role Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="font-semibold">User Role Information</h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span>Effective Role:</span>
                <Badge variant={effectiveRole ? 'default' : 'destructive'}>
                  {effectiveRole || 'None'}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span>Vendor ID:</span>
                <span className="font-mono text-xs">{vendor?.id || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span>Buyer ID:</span>
                <span className="font-mono text-xs">{buyer?.id || 'N/A'}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold">ACS Token Information</h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between items-center">
                <span>Loading ACS:</span>
                <Badge variant={isLoadingACS ? 'secondary' : 'outline'}>
                  {isLoadingACS ? 'Yes' : 'No'}
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span>Has Valid Token:</span>
                <Badge variant={hasValidACSToken ? 'default' : 'destructive'}>
                  {hasValidACSToken ? 'Yes' : 'No'}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span>ACS User ID:</span>
                <span className="font-mono text-xs truncate max-w-32" title={acsUserId || 'N/A'}>
                  {acsUserId ? `${acsUserId.slice(0, 20)}...` : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Token Present:</span>
                <Badge variant={acsToken ? 'default' : 'destructive'}>
                  {acsToken ? 'Yes' : 'No'}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* ACS Validation Results */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold">ACS Access Validation</h4>
            <Button
              onClick={validateACSAccess}
              disabled={isValidating}
              size="sm"
              variant="outline"
            >
              {isValidating ? (
                <RefreshCw className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <RefreshCw className="h-4 w-4 mr-2" />
              )}
              Validate
            </Button>
          </div>
          
          {acsValidation && (
            <div className={`p-3 rounded border ${
              acsValidation.isValid 
                ? 'border-green-200 bg-green-50' 
                : 'border-red-200 bg-red-50'
            }`}>
              <div className="flex items-start gap-2">
                {acsValidation.isValid ? (
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                )}
                <div className="space-y-2">
                  <p className={`font-medium ${
                    acsValidation.isValid ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {acsValidation.message}
                  </p>
                  
                  {acsValidation.details && (
                    <div className="text-xs space-y-1">
                      <p className="font-semibold">Details:</p>
                      <pre className="bg-white p-2 rounded border text-xs overflow-auto">
                        {JSON.stringify(acsValidation.details, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Troubleshooting Tips */}
        <div className="space-y-2">
          <h4 className="font-semibold">Troubleshooting Tips</h4>
          <div className="text-sm space-y-1 text-gray-700">
            <p>• If &quot;Access denied&quot; errors occur for vendors, ensure the vendor&apos;s ACS token has proper permissions</p>
            <p>• Check that the vendor is properly added as a participant in chat threads initiated by buyers</p>
            <p>• Verify that the backend API recognizes cross-role chat access (vendor accessing buyer-initiated chats)</p>
            <p>• Check browser console for detailed error messages</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ChatDebugger;
