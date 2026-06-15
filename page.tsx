'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Shield,
  Search,
  Activity,
  Settings,
  HardDrive,
  Skull,
  AlertTriangle,
  LayoutDashboard,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// --- Scan History Mock Data ---
const SCAN_HISTORY = [
  { date: 'Jun 8', threats: 0, files: 1240 },
  { date: 'Jun 9', threats: 1, files: 1380 },
  { date: 'Jun 10', threats: 0, files: 1190 },
  { date: 'Jun 11', threats: 3, files: 1450 },
  { date: 'Jun 12', threats: 0, files: 1300 },
  { date: 'Jun 13', threats: 2, files: 1520 },
  { date: 'Jun 14', threats: 0, files: 1410 },
];

// --- Components ---

const CircularProgress = ({
  progress,
  size = 64,
  strokeWidth = 4,
}: {
  progress: number;
  size?: number;
  strokeWidth?: number;
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#3f1111"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#ef4444"
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-300 ease-in-out"
        />
      </svg>
      <span className="absolute text-xs font-semibold text-white">{Math.round(progress)}%</span>
    </div>
  );
};

const StatusPill = ({ status }: { status: 'healthy' | 'warning' | 'scanning' }) => {
  const styles = {
    healthy: 'border-green-800 bg-green-950 text-green-400',
    warning: 'border-red-800 bg-red-950 text-red-400',
    scanning: 'border-blue-800 bg-blue-950 text-blue-400',
  };
  const dotColors = {
    healthy: 'bg-green-400',
    warning: 'bg-red-400',
    scanning: 'bg-blue-400 animate-pulse',
  };
  const labels = {
    healthy: 'System Protected',
    warning: 'Action Required',
    scanning: 'Scanning Files...',
  };

  return (
    <div
      className={cn(
        'border rounded-full px-3 py-1 text-xs inline-flex items-center gap-1.5 font-medium',
        styles[status]
      )}
    >
      <div className={cn('w-1.5 h-1.5 rounded-full', dotColors[status])} />
      {labels[status]}
    </div>
  );
};

const SoftActionPill = ({ children, icon: Icon }: { children: React.ReactNode; icon?: any }) => (
  <button className="bg-red-950 text-red-400 border border-red-800 rounded-full px-3 py-1.5 text-sm font-medium inline-flex items-center gap-1.5 hover:bg-red-900 transition-colors">
    {Icon && <Icon size={14} />}
    {children}
  </button>
);

const MetaPill = ({ children }: { children: React.ReactNode }) => (
  <div className="bg-zinc-800 border border-zinc-700 rounded-full px-3 py-1 text-xs text-zinc-400 inline-flex items-center gap-1.5 font-medium">
    {children}
  </div>
);

// --- Page Logic ---

const MOCK_FILES = [
  '/System/Library/CoreServices/SystemVersion.plist',
  '/Users/admin/Documents/confidential_report.pdf',
  '/private/var/db/diagnostics/persist/00000001.trace',
  '/Applications/WebBrowser.app/Contents/MacOS/WebBrowser',
  '/Library/Application Support/Security/daemon.db',
  '/usr/local/bin/node',
  '/System/Volumes/Data/private/etc/hosts',
  '/Users/admin/Downloads/patch_v2.0.1.zip',
  '/Library/LaunchDaemons/com.apple.security.plist',
  '/System/Library/Extensions/AppleKext.kext',
];

const getFileAtStep = (step: number) => {
  const index = step % MOCK_FILES.length;
  return MOCK_FILES[index];
};

const getThreatAtStep = (step: number, currentThreatCount: number) => {
  if (currentThreatCount < 3) {
    if (step === 24) return 'Trojan.Generic.X90';
    if (step === 58) return 'Adware.Helper.B12';
    if (step === 82) return 'Spyware.Tracker.M45';
  }
  return null;
};

export default function AntivirusSimulator() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [scanStatus, setScanStatus] = useState<'idle' | 'scanning' | 'finished'>('idle');
  const [progress, setProgress] = useState(0);
  const [currentFile, setCurrentFile] = useState('');
  const [threats, setThreats] = useState<string[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const scanInterval = useRef<NodeJS.Timeout | null>(null);

  const startScan = () => {
    setScanStatus('scanning');
    setProgress(0);
    setThreats([]);
    let currentStep = 0;
    const totalSteps = 100;
    scanInterval.current = setInterval(() => {
      currentStep += 1;
      const newProgress = (currentStep / totalSteps) * 100;
      setProgress(newProgress);
      setCurrentFile(getFileAtStep(currentStep));
      setThreats((prev) => {
        const threat = getThreatAtStep(currentStep, prev.length);
        return threat ? [...prev, threat] : prev;
      });
      if (currentStep >= totalSteps) {
        if (scanInterval.current) clearInterval(scanInterval.current);
        setScanStatus('finished');
      }
    }, 50);
  };

  const stopScan = () => {
    if (scanInterval.current) clearInterval(scanInterval.current);
    setScanStatus('idle');
    setProgress(0);
    setCurrentFile('');
  };

  useEffect(() => {
    return () => {
      if (scanInterval.current) clearInterval(scanInterval.current);
    };
  }, []);

  if (!isMounted) return null;

  return (
    <div className="flex h-screen bg-[#0a0a0a] font-sans selection:bg-red-900">
      {/* Sidebar */}
      <aside
        className={cn(
          'bg-[#111111] border-r border-zinc-800 transition-all duration-300 flex flex-col',
          sidebarOpen ? 'w-64' : 'w-20'
        )}
      >
        <div className="p-6 flex items-center gap-3">
          <div className="bg-red-600 rounded-lg p-2 text-white shadow-lg shadow-red-900/50">
            <Shield size={24} />
          </div>
          {sidebarOpen && (
            <span className="font-bold text-white tracking-tight text-xl">Antivirus Blaster</span>
          )}
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1">
          {[
            { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
            { id: 'scan', icon: Search, label: 'Full Scan' },
            { id: 'threats', icon: ShieldAlert, label: 'Threats Log' },
            { id: 'quarantine', icon: Skull, label: 'Quarantine' },
            { id: 'settings', icon: Settings, label: 'Settings' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group',
                activeTab === item.id
                  ? 'bg-red-950 text-red-400 font-medium border border-red-900'
                  : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800'
              )}
            >
              <item.icon
                size={20}
                className={cn(
                  activeTab === item.id ? 'text-red-400' : 'text-zinc-600 group-hover:text-zinc-400'
                )}
              />
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-zinc-800">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full flex items-center justify-center p-2 rounded-lg text-zinc-600 hover:bg-zinc-800 hover:text-zinc-400"
          >
            {sidebarOpen ? <ArrowRight className="rotate-180" /> : <ArrowRight />}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-[#111111] border-b border-zinc-800 px-8 py-4 flex items-center justify-between">
          <div className="flex flex-col">
            <div className="flex items-center gap-2 text-xs text-zinc-600 mb-1 font-medium uppercase tracking-wider">
              <span>Security</span>
              <span>/</span>
              <span className="text-zinc-300">{activeTab}</span>
            </div>
            <h1 className="text-xl font-semibold text-white">
              {activeTab === 'dashboard' && 'System Overview'}
              {activeTab === 'scan' && 'Threat Analysis'}
              {activeTab === 'threats' && 'Security Incidents'}
              {activeTab === 'quarantine' && 'Isolated Files'}
              {activeTab === 'settings' && 'Engine Configuration'}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <StatusPill
              status={
                threats.length > 0 ? 'warning' : scanStatus === 'scanning' ? 'scanning' : 'healthy'
              }
            />
            <Button
              className="bg-red-600 hover:bg-red-700 text-white rounded-lg px-4 font-medium shadow-none border-0"
              onClick={scanStatus === 'scanning' ? stopScan : startScan}
            >
              {scanStatus === 'scanning' ? 'Cancel Scan' : 'Run Smart Scan'}
            </Button>
          </div>
        </header>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          {/* Dashboard View */}
          {activeTab === 'dashboard' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Health Score */}
                <Card className="bg-[#111111] border-zinc-800 rounded-xl shadow-none p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="space-y-1">
                      <h3 className="font-semibold text-white">Health Score</h3>
                      <p className="text-sm text-zinc-500">Global system integrity</p>
                    </div>
                    <CircularProgress progress={threats.length > 0 ? 72 : 98} />
                  </div>
                  <div className="flex items-center gap-2 mt-4">
                    <MetaPill>Updated 2m ago</MetaPill>
                    <SoftActionPill icon={Activity}>View Logs</SoftActionPill>
                  </div>
                </Card>

                {/* Active Threats */}
                <Card className="bg-[#111111] border-zinc-800 rounded-xl shadow-none p-6 flex flex-col justify-between">
                  <div>
                    <div className="w-10 h-10 rounded-lg bg-red-950 flex items-center justify-center text-red-500 mb-4 border border-red-900">
                      <ShieldAlert size={20} />
                    </div>
                    <h3 className="font-semibold text-white">Active Threats</h3>
                    <p className="text-3xl font-bold text-red-400 mt-2">{threats.length}</p>
                  </div>
                  <p className="text-sm text-zinc-500 mt-4">
                    {threats.length > 0 ? '⚠ Action recommended' : '✓ No threats detected'}
                  </p>
                </Card>

                {/* Protected Storage */}
                <Card className="bg-[#111111] border-zinc-800 rounded-xl shadow-none p-6 flex flex-col justify-between">
                  <div>
                    <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-400 mb-4 border border-zinc-700">
                      <HardDrive size={20} />
                    </div>
                    <h3 className="font-semibold text-white">Protected Storage</h3>
                    <p className="text-3xl font-bold text-white mt-2">1.2 TB</p>
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between text-xs font-medium text-zinc-500">
                      <span>Encryption Active</span>
                      <span className="text-green-400">Secure</span>
                    </div>
                    <Progress
                      value={45}
                      className="h-1 bg-zinc-800 overflow-hidden [&>div]:bg-red-600"
                    />
                  </div>
                </Card>
              </div>

              {/* Scan History Chart */}
              <Card className="bg-[#111111] border-zinc-800 rounded-xl shadow-none p-6">
                <div className="mb-6">
                  <h3 className="font-semibold text-white">Scan History</h3>
                  <p className="text-sm text-zinc-500 mt-1">
                    Threats detected per scan — last 7 days
                  </p>
                </div>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={SCAN_HISTORY} barCategoryGap="35%">
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                      <XAxis
                        dataKey="date"
                        tick={{ fill: '#71717a', fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: '#71717a', fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                        width={24}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1a1a1a',
                          border: '1px solid #3f3f46',
                          borderRadius: 8,
                          color: '#fff',
                          fontSize: 12,
                        }}
                        cursor={{ fill: 'rgba(239,68,68,0.05)' }}
                        formatter={(value: number) => [
                          `${value} threat${value !== 1 ? 's' : ''}`,
                          'Detected',
                        ]}
                      />
                      <Bar dataKey="threats" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex items-center gap-6 mt-4 pt-4 border-t border-zinc-800 text-xs text-zinc-500">
                  <span>
                    <span className="text-white font-semibold">6</span> total threats found this
                    week
                  </span>
                  <span>
                    <span className="text-white font-semibold">7</span> scans completed
                  </span>
                  <span>
                    <span className="text-white font-semibold">9,490</span> files scanned
                  </span>
                </div>
              </Card>
            </>
          )}

          {/* Scan View */}
          {(activeTab === 'scan' || scanStatus === 'scanning' || scanStatus === 'finished') && (
            <Card className="bg-[#111111] border-zinc-800 rounded-xl shadow-none overflow-hidden">
              <div className="p-6 border-b border-zinc-800 bg-zinc-900/50 flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-white">Scan In Progress</h3>
                  <p className="text-sm text-zinc-500">Real-time heuristic analysis active</p>
                </div>
                <StatusPill
                  status={
                    scanStatus === 'scanning'
                      ? 'scanning'
                      : threats.length > 0
                        ? 'warning'
                        : 'healthy'
                  }
                />
              </div>
              <div className="p-8 space-y-8">
                <div className="flex flex-col items-center justify-center py-10 space-y-4">
                  <CircularProgress progress={progress} size={120} strokeWidth={8} />
                  <div className="text-center">
                    <p className="text-sm font-medium text-white">Analyzing System Kernel</p>
                    <p className="text-xs text-zinc-500 mt-1 font-mono max-w-md truncate">
                      {currentFile || 'Preparing engine...'}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-white">Security Events</h4>
                  <div className="border border-zinc-800 rounded-lg overflow-hidden divide-y divide-zinc-800">
                    {threats.length === 0 && scanStatus !== 'scanning' && (
                      <div className="p-4 text-center text-sm text-zinc-500">
                        No events detected during last scan.
                      </div>
                    )}
                    {threats.map((threat, i) => (
                      <div
                        key={i}
                        className="p-4 flex items-center justify-between hover:bg-zinc-900 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="text-red-500">
                            <AlertTriangle size={18} />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-white">{threat}</p>
                            <p className="text-xs text-zinc-500">Detected in Application Memory</p>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 rounded-full text-xs font-medium border-red-900 text-red-400 bg-red-950 hover:bg-red-900"
                        >
                          Quarantine
                        </Button>
                      </div>
                    ))}
                    {scanStatus === 'scanning' && (
                      <div className="p-4 flex items-center gap-3 text-red-500 animate-pulse">
                        <Search size={18} />
                        <span className="text-sm font-medium">Scanning directory clusters...</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Other tabs placeholders */}
          {['threats', 'quarantine', 'settings'].includes(activeTab) && (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-600">
                <Activity size={32} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white capitalize">{activeTab}</h3>
                <p className="text-sm text-zinc-500">
                  Advanced settings and module data will appear here.
                </p>
              </div>
              <SoftActionPill>Enable Expert Mode</SoftActionPill>
            </div>
          )}
        </div>
      </main>

      <style jsx global>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
