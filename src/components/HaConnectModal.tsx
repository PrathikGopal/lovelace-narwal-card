import React, { useState } from 'react';
import { X, Copy, Check, Link2, Unlink } from 'lucide-react';
import { HaConnectionConfig } from '../lib/haClient';
import { generateHomeAssistantYaml } from '../lib/narwalEngine';

interface HaConnectModalProps {
  isOpen: boolean;
  config: HaConnectionConfig;
  haConnected: boolean;
  haError: string | null;
  isConnecting: boolean;
  onClose: () => void;
  onConnect: (nextConfig: HaConnectionConfig) => void;
  onDisconnect: () => void;
}

export const HaConnectModal: React.FC<HaConnectModalProps> = ({
  isOpen,
  config,
  haConnected,
  haError,
  isConnecting,
  onClose,
  onConnect,
  onDisconnect,
}) => {
  const [baseUrl, setBaseUrl] = useState(config.baseUrl);
  const [token, setToken] = useState(config.token);
  const [entityPrefix, setEntityPrefix] = useState(config.entityPrefix);
  const [copied, setCopied] = useState(false);

  if (!isOpen) {
    return null;
  }

  const yamlText = generateHomeAssistantYaml(entityPrefix || 'narwal_flow_2');

  const handleCopyYaml = async () => {
    try {
      await navigator.clipboard.writeText(yamlText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConnect({
      baseUrl: baseUrl.trim(),
      token: token.trim(),
      entityPrefix: entityPrefix.trim() || 'narwal_flow_2',
      matterEntityPrefix: `${entityPrefix.trim() || 'narwal_flow_2'}_matter`,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ha-modal-title"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-white/15 bg-[#1b1714] text-stone-100 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div>
            <h2 id="ha-modal-title" className="font-display text-base font-semibold text-white">
              Home Assistant Connection &amp; Card YAML
            </h2>
            <p className="text-xs text-stone-400 mt-0.5">
              Connect your live Home Assistant instance or copy the Lovelace dashboard YAML.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Home Assistant dialog"
            className="p-2 rounded-xl hover:bg-white/10 text-stone-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto ha-scroll space-y-5">
          {/* Live Connection Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-xs">
                <span className="text-stone-300 font-medium block mb-1">Home Assistant URL</span>
                <input
                  type="url"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="https://homeassistant.local:8123"
                  className="w-full rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-white placeholder:text-stone-500 focus:outline-none focus:border-sky-400"
                />
              </label>

              <label className="block text-xs">
                <span className="text-stone-300 font-medium block mb-1">Entity Prefix</span>
                <input
                  type="text"
                  value={entityPrefix}
                  onChange={(e) => setEntityPrefix(e.target.value)}
                  placeholder="narwal_flow_2"
                  className="w-full rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs font-mono text-white placeholder:text-stone-500 focus:outline-none focus:border-sky-400"
                />
              </label>
            </div>

            <label className="block text-xs">
              <span className="text-stone-300 font-medium block mb-1">
                Long-Lived Access Token
              </span>
              <input
                type="password"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                className="w-full rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs font-mono text-white placeholder:text-stone-500 focus:outline-none focus:border-sky-400"
              />
            </label>

            {haError && (
              <div className="rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                {haError}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-stone-400">
                {haConnected
                  ? 'Connected: polling /api/states every 4s'
                  : 'Leave empty to run with live interactive Narwal Flow 2 telemetry.'}
              </span>

              <div className="flex items-center gap-2">
                {haConnected && (
                  <button
                    type="button"
                    onClick={onDisconnect}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] text-xs text-stone-200 cursor-pointer"
                  >
                    <Unlink className="w-3.5 h-3.5" />
                    <span>Disconnect</span>
                  </button>
                )}

                <button
                  type="submit"
                  disabled={isConnecting || !baseUrl.trim() || !token.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-45 disabled:cursor-not-allowed text-xs font-medium text-white transition-colors cursor-pointer"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>{isConnecting ? 'Connecting...' : 'Connect Live HA'}</span>
                </button>
              </div>
            </div>
          </form>

          {/* Copyable Lovelace YAML */}
          <div className="pt-4 border-t border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-white">
                Lovelace Card YAML (Matter + sjmotew/NarwalIntegration)
              </h3>
              <button
                type="button"
                onClick={handleCopyYaml}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-xs text-stone-100 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied YAML' : 'Copy YAML'}</span>
              </button>
            </div>

            <pre className="rounded-xl bg-black/50 border border-white/10 p-3.5 text-[11px] font-mono text-stone-300 overflow-x-auto max-h-[220px] ha-scroll leading-relaxed">
              {yamlText}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
