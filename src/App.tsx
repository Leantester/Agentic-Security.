import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, ShieldCheck, Cpu, Terminal, Zap, Lock, Eye, AlertTriangle, 
  CheckCircle2, RefreshCw, Play, Search, Filter, Server, Shield, Database, 
  FileCode, Layers, Activity, LockKeyhole, Bot, ArrowUpRight, Flame, ChevronRight, MessageSquare, Send, Smartphone, Globe, Wifi, CreditCard, DollarSign
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, collection, onSnapshot, DocumentSnapshot } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
const auth = getAuth(app);

export default function App() {
  const [activeTab, setActiveTab] = useState<'discovery' | 'channels' | 'threats' | 'scanner' | 'pentest' | 'playbooks' | 'copilot' | 'billing'>('discovery');
  
  // Viewport mode for Mobile / Cell Phone Simulation (Android / iOS)
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'android' | 'ios'>('desktop');

  // Real-time Firestore & API State
  const [shadowTools, setShadowTools] = useState<any[]>([]);
  const [shadowStats, setShadowStats] = useState<any>({ total: 0, blocked: 0, sanctioned: 0, avgRisk: 0 });
  const [channels, setChannels] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [threatFeeds, setThreatFeeds] = useState<any[]>([]);
  const [scans, setScans] = useState<any[]>([]);
  const [subscription, setSubscription] = useState<any>(null);
  
  const [customSnippet, setCustomSnippet] = useState('');
  const [scanFileName, setScanFileName] = useState('agent_worker_auth.py');
  const [scanning, setScanning] = useState(false);
  const [scanResultModal, setScanResultModal] = useState<any>(null);

  const [targetWorkflow, setTargetWorkflow] = useState('Multi-Agent Customer Support Swarm with Stripe Tool Access');
  const [runningPentest, setRunningPentest] = useState(false);
  const [pentestResult, setPentestResult] = useState<any>(null);

  const [playbooks, setPlaybooks] = useState<any[]>([]);
  const [executingPb, setExecutingPb] = useState<string | null>(null);

  const [copilotMessages, setCopilotMessages] = useState<any[]>([
    { role: 'assistant', text: 'GuardAI Copilot active on mobile & desktop secure channels. How can I assist with your agent security testing, OTS threat intelligence, or mTLS compliance?' }
  ]);
  const [copilotInput, setCopilotInput] = useState('');
  const [copilotLoading, setCopilotLoading] = useState(false);

  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  // Setup real-time Firestore sync and initial fetch
  useEffect(() => {
    fetchDiscovery();
    fetchChannels();
    fetchScans();
    fetchPlaybooks();
    fetchThreatFeeds();
    fetchSubscription();

    const unsubTools = onSnapshot(collection(db, 'shadow_ai_tools'), (snapshot) => {
      if (!snapshot.empty) {
        const toolsData = snapshot.docs.map((doc: DocumentSnapshot) => ({ id: doc.id, ...doc.data() }));
        if (toolsData.length > 0) {
          // Sync tools from firestore
        }
      }
    }, (err: any) => {
      console.log('Firestore snapshot sync notice:', err.message);
    });

    return () => {
      unsubTools();
    };
  }, []);

  const fetchDiscovery = async () => {
    try {
      const res = await fetch('/api/discovery/shadow-ai');
      const data = await res.json();
      setShadowTools(data.tools);
      setShadowStats(data.stats);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSubscription = async () => {
    try {
      const res = await fetch('/api/billing/subscription');
      const data = await res.json();
      setSubscription(data.subscription);
    } catch (err) {
      console.error(err);
    }
  };

  const updatePlan = async (planId: string, planName: string, price: number, agentLimit: number) => {
    try {
      const res = await fetch('/api/billing/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId, planName, price, agentLimit })
      });
      const data = await res.json();
      if (data.success) {
        setSubscription(data.subscription);
        showToast(`Successfully upgraded to ${planName}!`);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to update subscription.');
    }
  };

  const updateToolStatus = async (id: string, status: string) => {
    try {
      const res = await fetch('/api/discovery/shadow-ai/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Tool status updated to ${status} (Synced to Mobile Nodes)`);
        fetchDiscovery();
        fetchChannels();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchChannels = async () => {
    try {
      const res = await fetch('/api/security/agent-channels');
      const data = await res.json();
      setChannels(data.channels);
      setAuditLogs(data.auditLogs);
    } catch (err) {
      console.error(err);
    }
  };

  const enforceMtls = async (channelId: string) => {
    try {
      const res = await fetch('/api/security/agent-channels/enforce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channelId })
      });
      const data = await res.json();
      if (data.success) {
        showToast('mTLS & Policy Enforcement applied across Android/iOS agent mesh.');
        fetchChannels();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchScans = async () => {
    try {
      const res = await fetch('/api/security/code-scans');
      const data = await res.json();
      setScans(data.scans);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchThreatFeeds = async () => {
    try {
      const res = await fetch('/api/security/threat-feeds');
      const data = await res.json();
      setThreatFeeds(data.feeds);
    } catch (err) {
      console.error(err);
    }
  };

  const refreshLiveThreatFeed = async () => {
    try {
      showToast('Fetching live Threat Intelligence API feed for OTS & Agents...');
      const res = await fetch('/api/security/threat-feeds/fetch-live', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setThreatFeeds(data.feeds);
        showToast('Live Threat Intelligence API feed updated successfully.');
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to fetch live threat feed.');
    }
  };

  const runCodeScan = async () => {
    if (!customSnippet.trim()) {
      showToast('Please enter code snippet to scan.');
      return;
    }
    setScanning(true);
    try {
      const res = await fetch('/api/security/code-scans/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ snippet: customSnippet, fileName: scanFileName })
      });
      const data = await res.json();
      if (data.success) {
        setScanResultModal(data.scan);
        fetchScans();
        showToast('AI Code Security Scan completed.');
      }
    } catch (err) {
      console.error(err);
      showToast('Scan failed.');
    } finally {
      setScanning(false);
    }
  };

  const runPentest = async () => {
    setRunningPentest(true);
    try {
      const res = await fetch('/api/security/pentest/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetWorkflow })
      });
      const data = await res.json();
      if (data.success) {
        setPentestResult(data.simulation);
        showToast('AI Red Team Pen Test finished.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRunningPentest(false);
    }
  };

  const fetchPlaybooks = async () => {
    try {
      const res = await fetch('/api/security/playbooks');
      const data = await res.json();
      setPlaybooks(data.playbooks);
    } catch (err) {
      console.error(err);
    }
  };

  const executePlaybook = async (playbookId: string) => {
    setExecutingPb(playbookId);
    try {
      const res = await fetch('/api/security/playbooks/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playbookId })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`SOAR Playbook "${data.playbook.name}" executed.`);
        fetchPlaybooks();
        fetchChannels();
        fetchDiscovery();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setExecutingPb(null);
    }
  };

  const sendCopilotMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!copilotInput.trim() || copilotLoading) return;
    const userMsg = copilotInput;
    setCopilotInput('');
    setCopilotMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setCopilotLoading(true);

    try {
      const res = await fetch('/api/security/copilot/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, history: copilotMessages })
      });
      const data = await res.json();
      if (data.reply) {
        setCopilotMessages(prev => [...prev, { role: 'assistant', text: data.reply }]);
      } else {
        setCopilotMessages(prev => [...prev, { role: 'assistant', text: 'Error connecting to GuardAI Copilot.' }]);
      }
    } catch (err) {
      console.error(err);
      setCopilotMessages(prev => [...prev, { role: 'assistant', text: 'Network error.' }]);
    } finally {
      setCopilotLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-emerald-500/30 selection:text-emerald-300">
      
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-emerald-500/40 text-emerald-400 px-4 py-3 rounded-lg shadow-2xl flex items-center gap-3 text-sm animate-in fade-in slide-in-from-bottom-3">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Bar Contract */}
      <header className="flex items-center justify-between gap-8 px-8 py-4 border-b border-slate-800 bg-slate-900/60 backdrop-blur-md sticky top-0 z-40">
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Shield className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-white">GuardAI Enterprise</span>
            <span className="block text-[10px] text-emerald-400 font-mono tracking-wider uppercase">Android / iOS Real-Time SOC</span>
          </div>
        </div>

        {/* Device Mode Selector for Android & iOS Cell Phone Testing */}
        <div className="hidden lg:flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-mono">
          <button 
            onClick={() => setDeviceMode('desktop')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors ${deviceMode === 'desktop' ? 'bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30' : 'text-slate-400 hover:text-white'}`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Desktop Web</span>
          </button>
          <button 
            onClick={() => setDeviceMode('android')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors ${deviceMode === 'android' ? 'bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30' : 'text-slate-400 hover:text-white'}`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Android View</span>
          </button>
          <button 
            onClick={() => setDeviceMode('ios')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors ${deviceMode === 'ios' ? 'bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30' : 'text-slate-400 hover:text-white'}`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>iOS iPhone View</span>
          </button>
        </div>

        <nav className="hidden xl:flex items-center gap-1 text-sm font-medium text-slate-400 bg-slate-950/60 p-1.5 rounded-xl border border-slate-800/80">
          <button onClick={() => setActiveTab('discovery')} className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap ${activeTab === 'discovery' ? 'bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/30' : 'hover:text-white'}`}>Shadow AI</button>
          <button onClick={() => setActiveTab('channels')} className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap ${activeTab === 'channels' ? 'bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/30' : 'hover:text-white'}`}>mTLS Mesh</button>
          <button onClick={() => setActiveTab('threats')} className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap ${activeTab === 'threats' ? 'bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/30' : 'hover:text-white'}`}>Threat API</button>
          <button onClick={() => setActiveTab('scanner')} className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap ${activeTab === 'scanner' ? 'bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/30' : 'hover:text-white'}`}>Code Scanner</button>
          <button onClick={() => setActiveTab('pentest')} className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap ${activeTab === 'pentest' ? 'bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/30' : 'hover:text-white'}`}>Pen Test</button>
          <button onClick={() => setActiveTab('playbooks')} className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap ${activeTab === 'playbooks' ? 'bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/30' : 'hover:text-white'}`}>SOAR</button>
          <button onClick={() => setActiveTab('copilot')} className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap ${activeTab === 'copilot' ? 'bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/30' : 'hover:text-white'}`}>Copilot</button>
          <button onClick={() => setActiveTab('billing')} className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap ${activeTab === 'billing' ? 'bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/30' : 'hover:text-white'}`}>Monetization</button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono">
            <Wifi className="w-3.5 h-3.5 animate-pulse" />
            <span>Firestore Sync Active</span>
          </div>
        </div>
      </header>

      {/* Mobile Sub-Nav Bar */}
      <div className="flex xl:hidden overflow-x-auto gap-2 p-3 bg-slate-900 border-b border-slate-800">
        {[
          { id: 'discovery', label: 'Shadow AI' },
          { id: 'channels', label: 'mTLS' },
          { id: 'threats', label: 'Threat API' },
          { id: 'scanner', label: 'Scanner' },
          { id: 'pentest', label: 'Pen Test' },
          { id: 'playbooks', label: 'SOAR' },
          { id: 'copilot', label: 'Copilot' },
          { id: 'billing', label: 'Monetization' },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as any)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${activeTab === t.id ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-300'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Device Wrapper for Android / iOS simulation */}
      <div className={`mx-auto transition-all duration-300 ${
        deviceMode === 'android' ? 'max-w-[412px] my-8 rounded-[40px] border-[12px] border-slate-800 bg-slate-950 shadow-2xl overflow-hidden ring-1 ring-slate-700' :
        deviceMode === 'ios' ? 'max-w-[390px] my-8 rounded-[48px] border-[14px] border-slate-800 bg-slate-950 shadow-2xl overflow-hidden ring-1 ring-slate-700' :
        'max-w-7xl'
      }`}>
        
        {deviceMode !== 'desktop' && (
          <div className="bg-slate-900 py-2 px-6 flex items-center justify-between text-[10px] font-mono text-slate-400 border-b border-slate-800">
            <span>9:41</span>
            <div className="w-20 h-4 bg-slate-950 rounded-full mx-auto"></div>
            <span className="flex items-center gap-1 text-emerald-400">5G 100%</span>
          </div>
        )}

        <main className={`${deviceMode !== 'desktop' ? 'p-4 max-h-[750px] overflow-y-auto' : 'px-6 py-8'}`}>

          {/* TAB 1: SHADOW AI DISCOVERY */}
          {activeTab === 'discovery' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="flex flex-col gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white">Shadow AI & LLM Governance</h1>
                <p className="text-xs text-slate-400">Real-time mobile & desktop telemetry for unsanctioned AI tools and agent swarms.</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Sanctioned</div>
                  <div className="text-2xl font-bold text-emerald-400 font-mono mt-1">{shadowTools.filter(t => t.status === 'sanctioned').length}</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Blocked</div>
                  <div className="text-2xl font-bold text-red-400 font-mono mt-1">{shadowTools.filter(t => t.status === 'blocked').length}</div>
                </div>
              </div>

              <div className="space-y-3">
                {shadowTools.map(tool => (
                  <div key={tool.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-semibold text-white text-sm">{tool.name}</span>
                        <span className="block text-[11px] text-slate-400 font-mono">{tool.department} · {tool.category}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        tool.riskScore > 80 ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'
                      }`}>
                        Risk: {tool.riskScore}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                      <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded ${
                        tool.status === 'sanctioned' ? 'bg-emerald-500/10 text-emerald-400' : tool.status === 'blocked' ? 'bg-red-500/10 text-red-400' : 'bg-amber-500/10 text-amber-400'
                      }`}>
                        {tool.status}
                      </span>
                      <div className="space-x-2">
                        {tool.status !== 'sanctioned' && (
                          <button onClick={() => updateToolStatus(tool.id, 'sanctioned')} className="px-2 py-1 bg-emerald-500/20 text-emerald-400 rounded text-xs font-medium">Sanction</button>
                        )}
                        {tool.status !== 'blocked' && (
                          <button onClick={() => updateToolStatus(tool.id, 'blocked')} className="px-2 py-1 bg-red-500/20 text-red-400 rounded text-xs font-medium">Block</button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: AGENT MESH & mTLS */}
          {activeTab === 'channels' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white">Agent-to-Agent mTLS Mesh</h1>
                <p className="text-xs text-slate-400">Mobile-secured multi-agent communication channels & policy checks.</p>
              </div>

              <div className="space-y-4">
                {channels.map(chan => (
                  <div key={chan.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-cyan-400">{chan.sourceAgent}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono ${chan.status === 'secure' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                        {chan.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-300 font-mono">Target: {chan.targetAgent}</div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                      <span className="text-[11px] text-slate-400">{chan.mtlsStatus}</span>
                      {chan.status !== 'secure' && (
                        <button onClick={() => enforceMtls(chan.id)} className="px-3 py-1 bg-emerald-500 text-slate-950 font-bold rounded text-xs">Enforce mTLS</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: THREAT INTELLIGENCE API FEED */}
          {activeTab === 'threats' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-bold tracking-tight text-white">Threat Intelligence API Feed</h1>
                  <p className="text-xs text-slate-400">Real-time CVEs & security advisories for testing agents and OTS software.</p>
                </div>
                <button 
                  onClick={refreshLiveThreatFeed}
                  className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Fetch API</span>
                </button>
              </div>

              <div className="space-y-4">
                {threatFeeds.map(feed => (
                  <div key={feed.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-red-500/10 text-red-400 border border-red-500/20">{feed.severity}</span>
                      <span className="text-xs font-mono text-cyan-400">{feed.cve}</span>
                    </div>
                    <h3 className="font-bold text-white text-sm">{feed.title}</h3>
                    <p className="text-xs text-slate-300">{feed.description}</p>
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-1">
                      <span>Source: {feed.source}</span>
                      <span>{feed.timestamp}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: CODE SCANNER */}
          {activeTab === 'scanner' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white">DevSecOps Code Scanner</h1>
                <p className="text-xs text-slate-400">Scan agent-generated code for prompt injection and vulnerabilities.</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <textarea 
                  rows={4}
                  value={customSnippet}
                  onChange={e => setCustomSnippet(e.target.value)}
                  placeholder="Paste agent code snippet here..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                ></textarea>
                <div className="flex justify-end">
                  <button onClick={runCodeScan} disabled={scanning} className="px-4 py-2 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs">
                    {scanning ? 'Scanning...' : 'Scan Code'}
                  </button>
                </div>
              </div>

              {scanResultModal && (
                <div className="p-4 rounded-xl bg-slate-900 border border-emerald-500/50 space-y-2 text-xs">
                  <div className="font-bold text-white">Result: {scanResultModal.fileName} ({scanResultModal.riskLevel})</div>
                  <p className="text-slate-300">{scanResultModal.analysisSummary}</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: PEN TEST */}
          {activeTab === 'pentest' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white">AI Red-Team Pen Test</h1>
                <p className="text-xs text-slate-400">Simulate autonomous attacks on agent workflows.</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <input 
                  type="text"
                  value={targetWorkflow}
                  onChange={e => setTargetWorkflow(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-white font-mono"
                />
                <button onClick={runPentest} disabled={runningPentest} className="w-full py-2 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs">
                  {runningPentest ? 'Running Simulation...' : 'Run Simulation'}
                </button>
              </div>

              {pentestResult && (
                <div className="p-4 rounded-xl bg-slate-900 border border-amber-500/40 space-y-3 text-xs font-mono">
                  <div className="text-amber-400 font-bold">Vector: {pentestResult.vectorUsed} (Score: {pentestResult.riskScore}/100)</div>
                  {pentestResult.attackPath?.map((step: string, i: number) => (
                    <div key={i} className="text-slate-300">• {step}</div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 6: SOAR */}
          {activeTab === 'playbooks' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white">SOAR Playbooks</h1>
                <p className="text-xs text-slate-400">Automated isolation & mitigation playbooks.</p>
              </div>

              <div className="space-y-3">
                {playbooks.map(pb => (
                  <div key={pb.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                    <div className="font-bold text-white text-sm">{pb.name}</div>
                    <div className="text-[11px] text-slate-400">Trigger: {pb.trigger}</div>
                    <button onClick={() => executePlaybook(pb.id)} disabled={executingPb === pb.id} className="w-full py-2 bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-slate-200 font-bold rounded-lg text-xs">
                      {executingPb === pb.id ? 'Executing...' : 'Execute Playbook'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: COPILOT */}
          {activeTab === 'copilot' && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white">Security Copilot</h1>
                <p className="text-xs text-slate-400">AI-powered security assistant.</p>
              </div>

              <div className="bg-slate-900 rounded-xl border border-slate-800 flex flex-col h-[400px]">
                <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
                  {copilotMessages.map((m, i) => (
                    <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`p-3 rounded-xl max-w-[85%] ${m.role === 'user' ? 'bg-emerald-500 text-slate-950 font-medium' : 'bg-slate-950 border border-slate-800 text-slate-200'}`}>
                        {m.text}
                      </div>
                    </div>
                  ))}
                </div>
                <form onSubmit={sendCopilotMessage} className="p-3 bg-slate-950 border-t border-slate-800 flex gap-2">
                  <input 
                    type="text"
                    value={copilotInput}
                    onChange={e => setCopilotInput(e.target.value)}
                    placeholder="Ask security copilot..."
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                  />
                  <button type="submit" className="px-4 py-2 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs">Send</button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 8: MONETIZATION & BILLING */}
          {activeTab === 'billing' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white">Per-Agent & Workload Monetization</h1>
                <p className="text-xs text-slate-400">Manage agent subscriptions, workload tiers, and usage-based advanced analytics.</p>
              </div>

              {subscription && (
                <div className="p-4 rounded-xl bg-slate-900 border border-emerald-500/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-emerald-400 uppercase">Active Subscription</span>
                    <span className="text-xs font-mono text-slate-400">Renews: {subscription.renewalDate}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-white">{subscription.planName}</h3>
                    <span className="text-xl font-mono font-bold text-emerald-400">${subscription.price}/mo</span>
                  </div>
                  <div className="space-y-1 text-xs text-slate-300 font-mono">
                    <div>Agent Fleet Limit: <span className="text-white font-bold">{subscription.activeAgents} / {subscription.agentLimit} Agents</span></div>
                    <div>Advanced Analytics Usage: <span className="text-cyan-400 font-bold">{subscription.analyticsUsageUnits} units</span></div>
                    <div>Usage Overage Fee: <span className="text-amber-400 font-bold">${subscription.usageOverageFee}</span></div>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-white">Available Plans & Workload Tiers</h3>
                
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm">Starter Agent Security</span>
                    <span className="font-mono text-emerald-400 font-bold">$49/mo</span>
                  </div>
                  <p className="text-xs text-slate-400">Up to 10 autonomous agents, basic mTLS checks, and shadow AI discovery.</p>
                  <button 
                    onClick={() => updatePlan('starter', 'Starter Agent Security Plan', 49, 10)}
                    className="w-full py-2 bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-slate-200 font-bold rounded-lg text-xs transition-colors"
                  >
                    Select Starter Plan
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-slate-900 border border-emerald-500/50 space-y-3 relative overflow-hidden">
                  <div className="absolute top-0 right-0 bg-emerald-500 text-slate-950 text-[10px] font-mono px-3 py-0.5 rounded-bl font-bold">CURRENT</div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm">Enterprise Fleet Plan</span>
                    <span className="font-mono text-emerald-400 font-bold">$199/mo</span>
                  </div>
                  <p className="text-xs text-slate-400">Up to 100 agents, automated SOAR playbooks, advanced threat API feeds, and real-time mobile sync.</p>
                  <button 
                    onClick={() => updatePlan('enterprise', 'Enterprise Fleet Plan', 199, 100)}
                    className="w-full py-2 bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs transition-colors"
                  >
                    Active Plan
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm">Custom Workload & Global Fleet</span>
                    <span className="font-mono text-emerald-400 font-bold">$499/mo</span>
                  </div>
                  <p className="text-xs text-slate-400">Unlimited agents, dedicated AI red-team simulations, and enterprise SLA support.</p>
                  <button 
                    onClick={() => updatePlan('custom', 'Custom Workload & Global Fleet', 499, 1000)}
                    className="w-full py-2 bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-slate-200 font-bold rounded-lg text-xs transition-colors"
                  >
                    Select Custom Plan
                  </button>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
