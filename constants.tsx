
import React from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  Clock, 
  Users, 
  Building,
  CreditCard, 
  CheckCircle,
} from 'lucide-react';

export const COLORS = {
  primary: '#1E293B',
  accent: '#3B82F6',
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444'
};

export const NAVIGATION_ITEMS = {
  ADMIN: [
    { label: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/' },
    { label: 'Clients', icon: <Building size={20} />, path: '/clients' },
    { label: 'Contracts', icon: <FileText size={20} />, path: '/contracts' },
    { label: 'Billing', icon: <CreditCard size={20} />, path: '/billing' },
    { label: 'Talents', icon: <Users size={20} />, path: '/talents' },
  ],
  TALENT: [
    { label: 'My Worksheets', icon: <Clock size={20} />, path: '/' },
    { label: 'Contracts', icon: <FileText size={20} />, path: '/contracts' },
  ],
  CLIENT: [
    { label: 'Approvals', icon: <CheckCircle size={20} />, path: '/' },
    { label: 'Talent List', icon: <Users size={20} />, path: '/talents' },
    { label: 'Billing History', icon: <CreditCard size={20} />, path: '/billing' },
  ]
};
