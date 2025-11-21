import React from 'react';


export interface RouteGuardProps {
  children: React.ReactNode;
  requiredPath?: string; 
  fallbackPath?: string; 
  showAlert?: boolean; 
  alertTitle?: string; 
  alertMessage?: string; 
}
