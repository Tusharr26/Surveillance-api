import React, { useState } from 'react';
import { format } from 'date-fns';
import { Trash2, Eye, ChevronDown, ShieldAlert, Clock, CheckCircle2 } from 'lucide-react';
import StatusBadge from './StatusBadge';

const StatusDropdown = ({ currentStatus, onChangeStatus }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const statusConfig = {
    'NEW': { icon: ShieldAlert, color: 'text-red-500', hover: 'hover:bg-red-50 hover:text-red-700' },
    'ACKNOWLEDGED': { icon: Clock, color: 'text-yellow-500', hover: 'hover:bg-yellow-50 hover:text-yellow-700' },
    'RESOLVED': { icon: CheckCircle2, color: 'text-green-500', hover: 'hover:bg-green-50 hover:text-green-700' }
  };

  return (
    <div className="relative">
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="cursor-pointer inline-flex items-center group select-none"
      >
        <StatusBadge status={currentStatus} />
        <div className={`ml-1.5 p-0.5 rounded-full text-gray-400 transition-all duration-200 ${isOpen ? 'bg-indigo-100 text-indigo-600' : 'group-hover:bg-gray-200 group-hover:text-gray-600'}`}>
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </div>
      
      {isOpen && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setIsOpen(false)} />
          <div className="absolute left-0 mt-2 w-48 rounded-xl shadow-xl bg-white ring-1 ring-gray-200 z-40 overflow-hidden transform-gpu animate-in fade-in zoom-in duration-100 origin-top-left">
            <div className="py-1">
              {Object.keys(statusConfig).map(s => {
                const config = statusConfig[s];
                const Icon = config.icon;
                const isCurrent = s === currentStatus;
                
                return (
                  <button
                    key={s}
                    onClick={() => {
                      onChangeStatus(s);
                      setIsOpen(false);
                    }}
                    disabled={isCurrent}
                    className={`w-full text-left px-4 py-2.5 text-sm flex items-center space-x-3 transition-colors ${
                        isCurrent 
                            ? 'bg-gray-50 text-gray-400 cursor-default' 
                            : `text-gray-700 ${config.hover} cursor-pointer`
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isCurrent ? 'text-gray-300' : config.color}`} />
                    <span className="font-medium capitalize">Mark {s.toLowerCase()}</span>
                    {isCurrent && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_4px_rgba(99,102,241,0.5)]"></div>}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

const AlertRow = ({ alert, onUpdateStatus, onDelete, onViewDetails }) => {
  return (
    <tr className="hover:bg-gray-50 transition-colors animate-in fade-in">
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
        #{alert.id}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
        {alert.cameraId}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs border border-blue-100 font-semibold">
          {alert.eventType}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        <div className="flex items-center">
          <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
            <div 
              className={`h-2 rounded-full ${alert.confidence >= 0.8 ? 'bg-red-500' : alert.confidence >= 0.5 ? 'bg-yellow-500' : 'bg-green-500'}`} 
              style={{ width: `${(alert.confidence * 100).toFixed(0)}%` }}
            />
          </div>
          <span>{(alert.confidence * 100).toFixed(1)}%</span>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {format(new Date(alert.timestamp), 'PP pp')}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <StatusDropdown 
          currentStatus={alert.status} 
          onChangeStatus={(newStatus) => onUpdateStatus(alert.id, newStatus)} 
        />
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
        <div className="flex items-center justify-end space-x-2">
          <button
            onClick={() => onViewDetails(alert)}
            className="text-indigo-600 hover:text-indigo-900 p-1.5 rounded-lg hover:bg-indigo-50 transition-colors"
            title="View Details"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to delete this alert?')) {
                onDelete(alert.id);
              }
            }}
            className="text-red-600 hover:text-red-900 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
            title="Delete Alert"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
};

export default AlertRow;
