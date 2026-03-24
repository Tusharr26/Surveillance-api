import React, { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { Search, Activity, RefreshCw, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import { alertService } from '../services/api';
import AlertTable from './AlertTable';
import Modal from './Modal';
import StatusBadge from './StatusBadge';

const Dashboard = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filters, setFilters] = useState({ cameraId: '', eventType: '' });
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isAutoRefresh, setIsAutoRefresh] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState(null);
  
  // Stats
  const [stats, setStats] = useState({ total: 0, newAlerts: 0 });
  const lastSeenIdRef = useRef(0);

  const playAlertSound = useCallback(() => {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        const context = new AudioContext();
        const oscillator = context.createOscillator();
        const gainNode = context.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(context.destination);
        
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(800, context.currentTime); 
        oscillator.frequency.setValueAtTime(1200, context.currentTime + 0.1); 
        
        // Volume 10% fading out quickly over ~half a second
        gainNode.gain.setValueAtTime(0.1, context.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.4);
        
        oscillator.start(context.currentTime);
        oscillator.stop(context.currentTime + 0.4);
    } catch(e) {
        console.log("Audio blocked by browser initialization policy", e);
    }
  }, []);

  const fetchAlerts = useCallback(async (showFullLoader = true) => {
    try {
      if (showFullLoader) setLoading(true);
      else setRefreshing(true);
      
      const response = await alertService.getAllAlerts(page, 50, 'timestamp', 'desc');
      if (response.success) {
        const fetchedAlerts = response.data.content;
        
        if (fetchedAlerts.length > 0) {
            const maxId = Math.max(...fetchedAlerts.map(a => a.id));
            
            // Check if there's a new alert greater than the last one we saw
            if (lastSeenIdRef.current !== 0 && maxId > lastSeenIdRef.current) {
                playAlertSound();
                toast('New AI Surveillance Alert!', { icon: '🚨' });
            }
            if (maxId > lastSeenIdRef.current) {
                lastSeenIdRef.current = maxId;
            }
        }

        setAlerts(fetchedAlerts);
        setTotalPages(response.data.totalPages);
        setStats({
          total: response.data.totalElements,
          newAlerts: fetchedAlerts.filter(a => a.status === 'NEW').length
        });
      }
    } catch (error) {
      toast.error('Failed to fetch alerts. Backend might be down.');
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [page]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  useEffect(() => {
    let interval;
    if (isAutoRefresh) {
      interval = setInterval(() => {
        fetchAlerts(false); // background refresh
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [isAutoRefresh, fetchAlerts]);

  const handleUpdateStatus = async (id, status) => {
    try {
      const response = await alertService.updateAlertStatus(id, status);
      if (response.success) {
        toast.success(`Alert #${id} marked as ${status}`);
        fetchAlerts(false);
      }
    } catch (error) {
      toast.error('Failed to update alert status');
    }
  };

  const handleDelete = async (id) => {
    try {
      const response = await alertService.deleteAlert(id);
      if (response.success) {
        toast.success(`Alert #${id} deleted`);
        fetchAlerts(false);
      }
    } catch (error) {
      toast.error('Failed to delete alert');
    }
  };

  // Client-side filtering
  const filteredAlerts = alerts.filter(alert => {
    const matchCamera = alert.cameraId.toLowerCase().includes(filters.cameraId.toLowerCase());
    const matchEvent = alert.eventType.toLowerCase().includes(filters.eventType.toLowerCase());
    return matchCamera && matchEvent;
  });

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* Top Navbar */}
      <nav className="bg-indigo-600 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-3">
              <Activity className="w-6 h-6 text-indigo-200" />
              <h1 className="text-xl font-bold tracking-tight">AI Surveillance Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm font-medium bg-indigo-700 px-3 py-1.5 rounded-lg flex items-center shadow-inner">
                <span className="w-2 h-2 rounded-full bg-red-400 mr-2 animate-pulse"></span>
                {stats.newAlerts} New Alerts
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Controls Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6 flex flex-col sm:flex-row justify-between items-center gap-4 transition-all">
          <div className="flex w-full sm:w-auto space-x-3">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-indigo-500 focus:border-indigo-500 w-full sm:w-64"
                placeholder="Search Camera ID..."
                value={filters.cameraId}
                onChange={(e) => setFilters({ ...filters, cameraId: e.target.value })}
              />
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Filter className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-indigo-500 focus:border-indigo-500 w-full sm:w-64"
                placeholder="Filter Event Type..."
                value={filters.eventType}
                onChange={(e) => setFilters({ ...filters, eventType: e.target.value })}
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <label className="flex items-center cursor-pointer">
              <div className="relative">
                <input 
                  type="checkbox" 
                  className="sr-only" 
                  checked={isAutoRefresh}
                  onChange={() => setIsAutoRefresh(!isAutoRefresh)}
                />
                <div className={`block w-10 h-6 rounded-full transition-colors ${isAutoRefresh ? 'bg-indigo-600' : 'bg-gray-300'}`}></div>
                <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${isAutoRefresh ? 'transform translate-x-4' : ''}`}></div>
              </div>
              <div className="ml-3 text-sm font-medium text-gray-700">
                Auto-refresh (5s)
              </div>
            </label>
            <button 
              onClick={() => fetchAlerts(false)}
              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600 transition-colors focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              title="Manual Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Table Section */}
        <AlertTable 
          alerts={filteredAlerts} 
          isLoading={loading}
          onUpdateStatus={handleUpdateStatus}
          onDelete={handleDelete}
          onViewDetails={setSelectedAlert}
        />

        {/* Pagination Controls */}
        {!loading && filteredAlerts.length > 0 && (
          <div className="flex items-center justify-between mt-6 bg-white px-4 py-3 border border-gray-200 rounded-xl shadow-sm">
            <div className="text-sm text-gray-700 font-medium">
              Showing page <span className="font-semibold text-indigo-600">{page + 1}</span> of <span className="font-semibold">{totalPages}</span>
            </div>
            <div className="flex space-x-2">
              <button
                disabled={page === 0}
                onClick={() => setPage(page - 1)}
                className="p-2 rounded-lg border border-gray-300 text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                disabled={page === totalPages - 1}
                onClick={() => setPage(page + 1)}
                className="p-2 rounded-lg border border-gray-300 text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Modal for viewing details */}
        <Modal 
          isOpen={!!selectedAlert} 
          onClose={() => setSelectedAlert(null)}
          title={`Alert Details #${selectedAlert?.id}`}
        >
          {selectedAlert && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold block mb-1">Camera ID</span>
                  <span className="text-gray-900 font-medium">{selectedAlert.cameraId}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold block mb-1">Event Type</span>
                  <span className="text-gray-900 font-medium">{selectedAlert.eventType}</span>
                </div>
              </div>
              
              <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold block mb-2">Confidence Score</span>
                <div className="flex items-center">
                  <div className="w-full bg-gray-200 rounded-full h-2.5 mr-3">
                    <div 
                      className={`h-2.5 rounded-full ${selectedAlert.confidence >= 0.8 ? 'bg-red-500' : selectedAlert.confidence >= 0.5 ? 'bg-yellow-500' : 'bg-green-500'}`} 
                      style={{ width: `${(selectedAlert.confidence * 100).toFixed(0)}%` }}
                    />
                  </div>
                  <span className="font-semibold text-gray-700">{(selectedAlert.confidence * 100).toFixed(1)}%</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold block mb-1">Timestamp</span>
                  <span className="text-gray-900 text-sm font-medium">{format(new Date(selectedAlert.timestamp), 'PP pp')}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold block mb-1">Status</span>
                  <StatusBadge status={selectedAlert.status} />
                </div>
              </div>
            </div>
          )}
        </Modal>
      </main>
    </div>
  );
};

export default Dashboard;
