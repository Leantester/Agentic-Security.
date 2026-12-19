import express from 'express';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

let shadowAiTools = [
  { id: 'app-1', name: 'Unsanctioned Claude Wrapper', category: 'LLM Chatbot', department: 'Engineering', riskScore: 89, status: 'blocked', firstSeen: '2026-12-01', dataExfilRisk: 'High', apiCalls: 14200 },
  { id: 'app-2', name: 'OpenAI Code Interpreter Plugin', category: 'Code Generation', department: 'Product', riskScore: 65, status: 'sanctioned', firstSeen: '2026-11-15', dataExfilRisk: 'Medium', apiCalls: 89000 },
  { id: 'app-3', name: 'AutoGPT Finance Agent Swarm', category: 'Autonomous Agent', department: 'Finance', riskScore: 94, status: 'blocked', firstSeen: '2026-12-08', dataExfilRisk: 'Critical', apiCalls: 3400 },
  { id: 'app-4', name: 'Internal RAG Copilot (Llama-3)', category: 'Knowledge Base', department: 'Sales', riskScore: 28, status: 'sanctioned', firstSeen: '2026-10-01', dataExfilRisk: 'Low', apiCalls: 450000 },
  { id: 'app-5', name: 'Midjourney Enterprise Studio', category: 'Image Generation', department: 'Marketing', riskScore: 42, status: 'pending_review', firstSeen: '2026-12-05', dataExfilRisk: 'Low', apiCalls: 12500 },
];

let agentChannels = [
  { id: 'chan-1', sourceAgent: 'CustomerSupport-Agent-Alpha', targetAgent: 'Billing-Stripe-Worker', mtlsStatus: 'Verified (mTLS v1.3)', policyEnforced: true, lastAction: 'Credit card token validation', integrityHash: 'sha256:8f9a2b1...c4', status: 'secure', violations: 0 },
  { id: 'chan-2', sourceAgent: 'DevOps-Kubernetes-Bot', targetAgent: 'GitHub-Repo-Sync', mtlsStatus: 'Verified (mTLS v1.3)', policyEnforced: true, lastAction: 'Manifest deployment push', integrityHash: 'sha256:3d4e5f6...a1', status: 'secure', violations: 0 },
  { id: 'chan-3', sourceAgent: 'Unverified-Scraping-Agent', targetAgent: 'HR-Database-Node', mtlsStatus: 'Failed (Unauthenticated)', policyEnforced: false, lastAction: 'Unauthorized schema read', integrityHash: 'sha256:deadbeef...99', status: 'compromised', violations: 4 },
  { id: 'chan-4', sourceAgent: 'Marketing-Copy-Bot', targetAgent: 'CMS-Publisher', mtlsStatus: 'Verified (mTLS v1.3)', policyEnforced: true, lastAction: 'Draft blog push', integrityHash: 'sha256:77b88aa...22', status: 'secure', violations: 0 },
];

let codeScans = [
  { id: 'scan-1', fileName: 'agent_executor_v2.py', author: 'AI Coder (Copilot)', vulnerabilityCount: 3, riskLevel: 'Critical', promptInjectionRisk: true, supplyChainRisk: false, status: 'Quarantined', timestamp: '10 mins ago' },
  { id: 'scan-2', fileName: 'stripe_webhook_handler.ts', author: 'Human Dev', vulnerabilityCount: 0, riskLevel: 'Secure', promptInjectionRisk: false, supplyChainRisk: false, status: 'Passed', timestamp: '2 hours ago' },
  { id: 'scan-3', fileName: 'llm_tool_router.js', author: 'AI Coder (Cursor)', vulnerabilityCount: 2, riskLevel: 'High', promptInjectionRisk: true, supplyChainRisk: true, status: 'Review Required', timestamp: '1 day ago' },
];

let threatFeeds = [
  { id: 'feed-1', title: 'OWASP LLM01: Prompt Injection in Multi-Agent Handoffs', source: 'OWASP AI Security', severity: 'Critical', cve: 'CVE-2026-4891', description: 'Attackers exploit untrusted external input passed between autonomous LLM agents to execute lateral database queries.', timestamp: '2 hours ago' },
  { id: 'feed-2', title: 'Insecure Output Handling in Off-The-Shelf (OTS) RAG Pipelines', source: 'NIST AI RMF', severity: 'High', cve: 'CVE-2026-3021', description: 'Unsanitized retrieved documents lead to indirect prompt injection and unauthorized API token disclosure.', timestamp: '5 hours ago' },
  { id: 'feed-3', title: 'Agentic Tool Misuse via Unbound Function Declarations', source: 'CISA Advisory', severity: 'High', cve: 'CVE-2026-1109', description: 'AI coding agents permitted to execute arbitrary shell commands without human-in-the-loop checkpoints.', timestamp: '1 day ago' },
];

let playbooks = [
  { id: 'pb-1', name: 'Instant Agent Isolation & Token Revocation', category: 'Containment', trigger: 'Prompt Injection / Unauthorized Schema Read', executionCount: 14, status: 'Active' },
  { id: 'pb-2', name: 'Shadow AI Departmental Quarantine', category: 'Governance', trigger: 'Risk Score > 80 on Unsanctioned Tool', executionCount: 31, status: 'Active' },
  { id: 'pb-3', name: 'mTLS Handshake Failure Auto-Block', category: 'Network Security', trigger: 'Missing Client Certificate in Agent-to-Agent Stream', executionCount: 8, status: 'Active' },
];

let auditLogs = [
  { id: 'log-1', timestamp: '2026-12-11 21:14:02', event: 'Shadow AI Discovered', details: 'AutoGPT Finance Agent Swarm detected in Finance subnet with external API leakage.', severity: 'Critical' },
  { id: 'log-2', timestamp: '2026-12-11 20:45:12', event: 'mTLS Handshake Revoked', details: 'Unverified-Scraping-Agent attempted connection to HR-Database-Node without valid client certificate.', severity: 'High' },
  { id: 'log-3', timestamp: '2026-12-11 19:30:00', event: 'AI Code Scan Completed', details: 'agent_executor_v2.py flagged for remote code execution via unchecked tool parameter.', severity: 'Critical' },
];

let currentSubscription = {
  planId: 'enterprise',
  planName: 'Enterprise Fleet Plan',
  price: 199,
  billingCycle: 'monthly',
  agentLimit: 100,
  activeAgents: 34,
  analyticsUsageUnits: 142000,
  usageOverageFee: 24.50,
  renewalDate: '2027-01-11'
};

// API Endpoints

// Subscription & Monetization
app.get('/api/billing/subscription', (req, res) => {
  res.json({ subscription: currentSubscription });
});

app.post('/api/billing/subscription', (req, res) => {
  const { planId, planName, price, agentLimit } = req.body;
  currentSubscription = {
    ...currentSubscription,
    planId: planId || currentSubscription.planId,
    planName: planName || currentSubscription.planName,
    price: price !== undefined ? price : currentSubscription.price,
    agentLimit: agentLimit !== undefined ? agentLimit : currentSubscription.agentLimit
  };
  auditLogs.unshift({
    id: 'log-' + Date.now(),
    timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
    event: 'Subscription Plan Updated',
    details: `Switched to ${currentSubscription.planName} ($${currentSubscription.price}/mo).`,
    severity: 'Medium'
  });
  res.json({ success: true, subscription: currentSubscription });
});

// Shadow AI Discovery
app.get('/api/discovery/shadow-ai', (req, res) => {
  res.json({ tools: shadowAiTools, stats: { total: shadowAiTools.length, blocked: shadowAiTools.filter(t => t.status === 'blocked').length, sanctioned: shadowAiTools.filter(t => t.status === 'sanctioned').length, avgRisk: Math.round(shadowAiTools.reduce((acc, t) => acc + t.riskScore, 0) / shadowAiTools.length) } });
});

app.post('/api/discovery/shadow-ai/status', (req, res) => {
  const { id, status } = req.body;
  const tool = shadowAiTools.find(t => t.id === id);
  if (tool) {
    tool.status = status;
    auditLogs.unshift({
      id: 'log-' + Date.now(),
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      event: `Shadow AI Status Changed: ${status.toUpperCase()}`,
      details: `Tool "${tool.name}" status updated to ${status}.`,
      severity: status === 'blocked' ? 'High' : 'Medium'
    });
    res.json({ success: true, tool });
  } else {
    res.status(404).json({ error: 'Tool not found' });
  }
});

// Agent Channels & mTLS Security
app.get('/api/security/agent-channels', (req, res) => {
  res.json({ channels: agentChannels, auditLogs });
});

app.post('/api/security/agent-channels/enforce', (req, res) => {
  const { channelId } = req.body;
  const chan = agentChannels.find(c => c.id === channelId);
  if (chan) {
    chan.status = 'secure';
    chan.mtlsStatus = 'Verified (mTLS v1.3)';
    chan.policyEnforced = true;
    chan.violations = 0;
    auditLogs.unshift({
      id: 'log-' + Date.now(),
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      event: 'mTLS Policy Enforced',
      details: `Channel between ${chan.sourceAgent} and ${chan.targetAgent} locked down with mutual TLS & policy validation.`,
      severity: 'Medium'
    });
    res.json({ success: true, channel: chan });
  } else {
    res.status(404).json({ error: 'Channel not found' });
  }
});

// DevSecOps Code Scanner
app.get('/api/security/code-scans', (req, res) => {
  res.json({ scans: codeScans });
});

app.post('/api/security/code-scans/run', async (req, res) => {
  const { snippet, fileName } = req.body;
  try {
    const prompt = `Analyze this code snippet generated by an AI coding agent for security vulnerabilities, prompt injection risks, and supply chain package risks:
File Name: ${fileName || 'unnamed_agent_script.py'}
Code:
\`\`\`
${snippet || 'print("Hello from agent")'}
\`\`\`
Return JSON format with properties:
- vulnerabilityCount (number)
- riskLevel ('Secure' | 'Low' | 'Medium' | 'High' | 'Critical')
- promptInjectionRisk (boolean)
- supplyChainRisk (boolean)
- analysisSummary (string)
- recommendations (array of strings)
`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const result = JSON.parse(response.text || '{}');
    const newScan = {
      id: 'scan-' + Date.now(),
      fileName: fileName || 'custom_agent_snippet.py',
      author: 'AI Coder',
      vulnerabilityCount: result.vulnerabilityCount || 1,
      riskLevel: result.riskLevel || 'Medium',
      promptInjectionRisk: !!result.promptInjectionRisk,
      supplyChainRisk: !!result.supplyChainRisk,
      status: result.riskLevel === 'Critical' || result.riskLevel === 'High' ? 'Quarantined' : 'Passed',
      timestamp: 'Just now',
      analysisSummary: result.analysisSummary,
      recommendations: result.recommendations
    };

    codeScans.unshift(newScan);
    auditLogs.unshift({
      id: 'log-' + Date.now(),
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      event: 'AI Code Security Scan',
      details: `Scanned ${newScan.fileName}: Risk Level ${newScan.riskLevel} with ${newScan.vulnerabilityCount} vulnerabilities.`,
      severity: newScan.riskLevel === 'Critical' ? 'Critical' : 'Medium'
    });

    res.json({ success: true, scan: newScan });
  } catch (err: any) {
    console.error('Code scan error:', err);
    res.status(500).json({ error: err.message || 'Failed to execute code scan' });
  }
});

// Threat Intelligence API Feed
app.get('/api/security/threat-feeds', (req, res) => {
  res.json({ feeds: threatFeeds });
});

app.post('/api/security/threat-feeds/fetch-live', async (req, res) => {
  try {
    const prompt = `Generate 2 new real-world threat intelligence items for AI agent security testing and OTS (off-the-shelf) software auditing.
Return JSON format as an array of objects with properties:
- title (string)
- source (string)
- severity ('Critical' | 'High' | 'Medium')
- cve (string like CVE-2026-XXXX)
- description (string)
`;
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });
    const newItems = JSON.parse(response.text || '[]');
    newItems.forEach((item: any, idx: number) => {
      threatFeeds.unshift({
        id: 'feed-' + (Date.now() + idx),
        title: item.title,
        source: item.source,
        severity: item.severity,
        cve: item.cve,
        description: item.description,
        timestamp: 'Just now'
      });
    });
    res.json({ success: true, feeds: threatFeeds });
  } catch (err: any) {
    console.error('Threat feed fetch error:', err);
    res.status(500).json({ error: err.message || 'Failed to fetch threat feeds' });
  }
});

// AI Pen Testing & Attack Simulation
app.post('/api/security/pentest/run', async (req, res) => {
  const { targetWorkflow } = req.body;
  try {
    const prompt = `Simulate an AI penetration test and attack simulation for the following agent workflow: "${targetWorkflow || 'Customer Support Multi-Agent Tool Router'}".
Generate a structured JSON simulation result with:
- attackSuccess (boolean)
- vectorUsed ('Prompt Injection' | 'Tool Misuse' | 'Lateral Movement' | 'Exfiltration')
- riskScore (number 0-100)
- attackPath (array of strings detailing step-by-step red team simulation)
- remediationSteps (array of strings)
`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const sim = JSON.parse(response.text || '{}');
    auditLogs.unshift({
      id: 'log-' + Date.now(),
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      event: 'AI Penetration Test Executed',
      details: `Target: ${targetWorkflow}. Vector: ${sim.vectorUsed}. Risk Score: ${sim.riskScore}/100.`,
      severity: sim.riskScore > 75 ? 'Critical' : 'Medium'
    });

    res.json({ success: true, simulation: sim });
  } catch (err: any) {
    console.error('Pentest simulation error:', err);
    res.status(500).json({ error: err.message || 'Failed to run pen test' });
  }
});

// SOAR Playbooks
app.get('/api/security/playbooks', (req, res) => {
  res.json({ playbooks });
});

app.post('/api/security/playbooks/execute', (req, res) => {
  const { playbookId } = req.body;
  const pb = playbooks.find(p => p.id === playbookId);
  if (pb) {
    pb.executionCount += 1;
    auditLogs.unshift({
      id: 'log-' + Date.now(),
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      event: `SOAR Playbook Executed: ${pb.name}`,
      details: `Automated playbook triggered successfully. Isolated target agents and revoked active rogue tokens.`,
      severity: 'High'
    });
    res.json({ success: true, playbook: pb });
  } else {
    res.status(404).json({ error: 'Playbook not found' });
  }
});

// Security Copilot
app.post('/api/security/copilot/chat', async (req, res) => {
  const { message, history } = req.body;
  try {
    const chat = ai.chats.create({
      model: 'gemini-4-hydrogen',
      config: {
        systemInstruction: 'You are GuardAI Security Copilot, an expert AI Governance, DevSecOps, and Agent Security Analyst designed for lean security teams (2-10 people) and mobile SOC analysts.'
      }
    });

    const response = await chat.sendMessage({ message });
    res.json({ reply: response.text });
  } catch (err: any) {
    console.error('Copilot chat error:', err);
    res.status(500).json({ error: err.message || 'Failed to get copilot response' });
  }
});

if (process.env.NODE_ENV !== 'production') {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true, hmr: false }
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static(path.resolve(__dirname, 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
  });
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`GuardAI Enterprise server running on port ${PORT}`);
});
