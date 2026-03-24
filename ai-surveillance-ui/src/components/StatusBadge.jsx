import React from 'react';
import { ShieldAlert, CheckCircle2, AlertTriangle } from 'lucide-react';

const StatusBadge = ({ status }) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'NEW':
        return {
          icon: <ShieldAlert className="w-4 h-4 mr-1.5" />,
          classes: 'bg-red-50 text-red-700 border-red-200'
        };
      case 'ACKNOWLEDGED':
        return {
          icon: <AlertTriangle className="w-4 h-4 mr-1.5" />,
          classes: 'bg-yellow-50 text-yellow-700 border-yellow-200'
        };
      case 'RESOLVED':
        return {
          icon: <CheckCircle2 className="w-4 h-4 mr-1.5" />,
          classes: 'bg-green-50 text-green-700 border-green-200'
        };
      default:
        return {
          icon: null,
          classes: 'bg-gray-50 text-gray-700 border-gray-200'
        };
    }
  };

  const { icon, classes } = getStatusConfig();

  return (
    <span className={`inline-flex items-center px-2.5 py-1.5 rounded-full text-xs font-semibold border ${classes}`}>
      {icon}
      {status}
    </span>
  );
};

export default StatusBadge;
