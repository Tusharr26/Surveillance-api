import React from 'react';
import AlertRow from './AlertRow';
import { ArchiveX } from 'lucide-react';

const AlertTable = ({ alerts, onUpdateStatus, onDelete, onViewDetails, isLoading }) => {
  if (isLoading && alerts.length === 0) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        <span className="ml-3 text-gray-600 font-medium">Loading alerts...</span>
      </div>
    );
  }

  if (alerts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-500">
        <ArchiveX className="w-12 h-12 mb-3 text-gray-300" />
        <p className="text-lg font-medium text-gray-600">No alerts found</p>
        <p className="text-sm">We couldn't find any alerts matching your criteria.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
              ID
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Camera ID
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Event Type
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Confidence
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Timestamp
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Status
            </th>
            <th scope="col" className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200 relative">
          {alerts.map((alert) => (
            <AlertRow 
              key={alert.id} 
              alert={alert} 
              onUpdateStatus={onUpdateStatus}
              onDelete={onDelete}
              onViewDetails={onViewDetails}
            />
          ))}
          {/* Overlay spinner for refreshing an existing populated list */}
          {isLoading && alerts.length > 0 && (
             <tr className="absolute inset-0 bg-white/50 backdrop-blur-[1px] flex items-center justify-center z-10 w-full h-full">
               <td>
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 shadow-lg"></div>
               </td>
             </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default AlertTable;
