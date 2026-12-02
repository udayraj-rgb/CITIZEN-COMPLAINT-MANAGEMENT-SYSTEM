import { useState } from 'react';
import { Database, RefreshCw, Server, X } from 'lucide-react';
import { getApiBaseUrl, setApiBaseUrl } from '../api/ccmsClient';
import type { ConnectionMode } from '../types/ccms';

interface SettingsModalProps {
  mode: ConnectionMode;
  backendReachable: boolean;
  onSelectMode: (mode: ConnectionMode) => Promise<void>;
  onResetDemo: () => Promise<void>;
  onClose: () => void;
}

export function SettingsModal({
  mode,
  backendReachable,
  onSelectMode,
  onResetDemo,
  onClose,
}: SettingsModalProps) {
  const [baseUrl, setBaseUrlState] = useState(getApiBaseUrl());
  const [testing, setTesting] = useState(false);

  const handleSaveLive = async () => {
    setTesting(true);
    setApiBaseUrl(baseUrl);
    try {
      await onSelectMode('live');
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Backend Connection & Mode
            </h2>
            <p className="text-xs text-slate-500">
              Switch between Spring Boot REST API (:8081) and Local Demo Sandbox
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => void onSelectMode('live')}
              className={`rounded-xl border p-4 text-left transition ${
                mode === 'live'
                  ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/15'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <Server className="h-5 w-5 text-blue-700" />
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    backendReachable
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {backendReachable ? 'Online' : 'Offline'}
                </span>
              </div>
              <p className="mt-2.5 text-sm font-bold text-slate-900">
                Live Spring Boot API
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Connects to Java backend + MongoDB on port 8081
              </p>
            </button>

            <button
              type="button"
              onClick={() => void onSelectMode('demo')}
              className={`rounded-xl border p-4 text-left transition ${
                mode === 'demo'
                  ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/15'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <Database className="h-5 w-5 text-emerald-700" />
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                  Browser Local
                </span>
              </div>
              <p className="mt-2.5 text-sm font-bold text-slate-900">
                Demo Sandbox Mode
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Pre-seeded with CCMS report records in localStorage
              </p>
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Custom Backend Base URL (Optional)
            </label>
            <p className="mb-2 text-xs text-slate-500">
              Leave blank to use Vite dev proxy (<code className="font-mono">/api</code> →{' '}
              <code className="font-mono">http://localhost:8081</code>).
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={baseUrl}
                onChange={(e) => setBaseUrlState(e.target.value)}
                placeholder="http://localhost:8081"
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs focus:border-blue-600 focus:outline-none"
              />
              <button
                type="button"
                disabled={testing}
                onClick={handleSaveLive}
                className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                {testing ? 'Checking…' : 'Connect'}
              </button>
            </div>
          </div>

          {mode === 'demo' && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-slate-800">
                  Reset Demo Database
                </p>
                <p className="text-[11px] text-slate-500">
                  Restore original 6 complaints, 5 departments, 5 officers & 7 citizens
                </p>
              </div>
              <button
                type="button"
                onClick={() => void onResetDemo()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
