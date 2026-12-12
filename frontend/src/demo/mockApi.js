// ─────────────────────────────────────────────────────────────────────────────
// DEMO MODE — an in-browser mock of the FastAPI backend.
// Enabled only when the app is built with VITE_DEMO=true (GitHub Pages build).
// All companies, people and emails below are fictional sample data.
// ─────────────────────────────────────────────────────────────────────────────
import axios from 'axios';

const now = () => new Date().toISOString();
const ago = (min) => new Date(Date.now() - min * 60000).toISOString();
const uid = () => 'wf_' + Math.random().toString(36).slice(2, 10);

/* ── Sample data ──────────────────────────────────────────────────────────── */
const B2B_PROSPECTS = [
  { name: 'Suryakiran Hospitals', sector: 'Healthcare', employee_count: 850, org_type: 'Multi-specialty hospital', icp_score: 0.92, location: 'Hyderabad, IN',
    matching_reason: 'Large flat terrace (~18,000 sq ft), 24×7 power load and a public sustainability goal for 2028.',
    contact: { name: 'Anita Rao', title: 'Director of Facilities', email: 'anita.rao@suryakiran-demo.example' } },
  { name: 'Greenfield Engineering College', sector: 'Education', employee_count: 420, org_type: 'Private college', icp_score: 0.88, location: 'Secunderabad, IN',
    matching_reason: 'Campus of 3 academic blocks with open rooftops; recently tendered for energy-cost reduction.',
    contact: { name: 'Prakash Menon', title: 'Registrar', email: 'registrar@greenfield-demo.example' } },
  { name: 'Deccan Cold Storage Pvt Ltd', sector: 'Logistics', employee_count: 260, org_type: 'Cold-chain warehouse', icp_score: 0.84, location: 'Medchal, IN',
    matching_reason: 'High daytime electricity usage for refrigeration; 2 warehouses with metal-sheet roofs suitable for mounting.',
    contact: { name: 'Ravi Kumar', title: 'Operations Head', email: 'ravi.k@deccancold-demo.example' } },
  { name: 'Lotus Textiles', sector: 'Manufacturing', employee_count: 610, org_type: 'Textile mill', icp_score: 0.79, location: 'Shamshabad, IN',
    matching_reason: 'Expanding a second production unit; plant head publicly discussed rising power tariffs.',
    contact: { name: 'Meera Iyer', title: 'Plant Head', email: 'meera.iyer@lotustex-demo.example' } },
  { name: 'Skyline Business Park', sector: 'Real Estate', employee_count: 140, org_type: 'Commercial office park', icp_score: 0.74, location: 'Gachibowli, IN',
    matching_reason: '6 towers with shared rooftop area; tenants requesting green-building certification.',
    contact: { name: 'Sandeep Varma', title: 'Asset Manager', email: 'sandeep.v@skylinepark-demo.example' } },
];

const HR_CANDIDATES = [
  { name: 'Aarav Sharma', role: 'Backend Engineer', experience_years: 4, match_score: 0.93, skills: ['Python', 'FastAPI', 'PostgreSQL', 'Docker'], location: 'Hyderabad', availability: '30 days',
    match_explanation: 'Built REST APIs at scale with FastAPI; strong system-design fundamentals.' },
  { name: 'Priya Nair', role: 'Full-Stack Developer', experience_years: 3, match_score: 0.89, skills: ['React', 'Node.js', 'MongoDB', 'AWS'], location: 'Bengaluru', availability: 'Immediate',
    match_explanation: 'Shipped two production React + Node apps; comfortable owning features end-to-end.' },
  { name: 'Kiran Reddy', role: 'ML Engineer', experience_years: 2, match_score: 0.85, skills: ['Python', 'PyTorch', 'LLMs', 'RAG'], location: 'Remote', availability: '15 days',
    match_explanation: 'Hands-on RAG pipelines and LLM evaluation; good fit for AI-heavy backend work.' },
  { name: 'Sneha Patel', role: 'Software Engineer', experience_years: 3, match_score: 0.81, skills: ['Java', 'Spring Boot', 'Kafka'], location: 'Pune', availability: '60 days',
    match_explanation: 'Event-driven microservices experience; would need ramp-up on Python stack.' },
];

function b2bPluginData() {
  return {
    plugin: 'b2b_sales',
    prospect_list: B2B_PROSPECTS.map((p, i) => ({
      rank: i + 1,
      company: { name: p.name, sector: p.sector, employee_count: p.employee_count, org_type: p.org_type, icp_score: p.icp_score, location: p.location, hq: p.location, matching_reason: p.matching_reason },
      primary_contact: p.contact,
      matching_reason: p.matching_reason,
    })),
    sub_steps: ['research', 'qualification', 'contact_discovery'],
  };
}

function hrPluginData() {
  return { plugin: 'hr_recruitment', shortlist: HR_CANDIDATES, total_candidates: 37 };
}

function isHRRequest(text = '', plugin) {
  if (plugin === 'hr_recruitment') return true;
  if (plugin === 'b2b_sales') return false;
  return /hire|hiring|candidate|recruit|developer|engineer|resume|talent|job/i.test(text);
}

function reportSummary(req, hr) {
  return hr
    ? `Workflow Summary\n\nRequest: ${req}\n\nThe HR Recruitment plugin screened 37 candidate profiles and shortlisted 4 who best match the requirements. Top match: Aarav Sharma (93%) — 4 years of FastAPI/PostgreSQL backend experience.\n\nRecommended next step: schedule technical interviews with the top 3 candidates this week.`
    : `Workflow Summary\n\nRequest: ${req}\n\nThe B2B plugin researched organizations matching your criteria, qualified 5 prospects against the custom requirements, and discovered a decision-maker contact for each.\n\nTop prospect: Suryakiran Hospitals (92% match) — large flat terrace and a public sustainability target.\n\nRecommended next step: approve the shortlist in HITL Approvals and start outreach to the top 3 contacts.`;
}

function buildSteps(req, hr, upTo = 4, baseTime = Date.now()) {
  const t = (s) => new Date(baseTime + s * 1000).toISOString();
  const steps = [
    { step: 'PlannerAgent', agent: 'PlannerAgent', success: true, confidence: 0.94, timestamp: t(2),
      data: { plan: ['research', 'qualify', 'discover_contacts', 'validate', 'report'], selected_plugin: hr ? 'hr_recruitment' : 'b2b_sales' } },
    { step: 'plugin_execution', agent: hr ? 'hr_recruitment' : 'b2b_sales', success: true, confidence: 0.88, timestamp: t(8),
      data: hr ? hrPluginData() : b2bPluginData() },
    { step: 'validation', agent: 'ValidationAgent', success: true, confidence: 0.91, timestamp: t(11), data: { valid: true } },
    { step: 'reflection', agent: 'ReflectionAgent', success: true, confidence: 0.9, timestamp: t(13), data: { retry: false, quality: 'good' } },
    { step: 'ReportGenerator', agent: 'ReportGenerator', success: true, confidence: 1, timestamp: t(15),
      data: { report: { summary: reportSummary(req, hr), metadata: { llm_active: true, plugin_active: true, execution_time: 15.2, status: 'completed' } } } },
  ];
  return steps.slice(0, upTo + 1);
}

const HITL_MESSAGE = 'The B2B plugin has qualified the prospects. Review and approve them in HITL Approvals before outreach.';

/* ── In-memory state (persisted per browser session) ─────────────────────── */
const KEY = 'demo_state_v2';
function seed() {
  const r1 = 'Find hospitals and colleges in Hyderabad with large rooftops suitable for solar installation';
  const r2 = 'Shortlist backend developers with FastAPI and cloud experience for a startup';
  const mk = (id, req, hr, minAgo) => {
    const base = Date.now() - minAgo * 60000;
    return { workflow_id: id, user_request: req, status: 'completed', steps: buildSteps(req, hr, 4, base), errors: [], execution_time: 15.2,
      created_at: new Date(base).toISOString(), completed_at: new Date(base + 15200).toISOString() };
  };
  const b2b = mk('wf_demo0001', r1, false, 95);
  b2b.hitl_status = 'pending';
  b2b.hitl_message = HITL_MESSAGE;
  return {
    workflows: [mk('wf_demo0002', r2, true, 42), b2b],
    running: {},
    approvals: { wf_demo0001: { status: 'pending', created_at: b2b.completed_at } },
    customPlugins: [],
    config: null,
  };
}
let state;
try { state = JSON.parse(sessionStorage.getItem(KEY)) || seed(); } catch { state = seed(); }
if (!state.approvals) state.approvals = {};
const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ } };

function liveWorkflow(id) {
  const wf = state.workflows.find(w => w.workflow_id === id);
  if (!wf) return null;
  const run = state.running[id];
  if (run && wf.status !== 'completed') {
    const secs = (Date.now() - run.started) / 1000;
    const hr = run.hr;
    let upTo = -1;
    if (secs > 3) upTo = 0;
    if (secs > 9) upTo = 1;
    if (secs > 12) upTo = 3;
    if (secs > 15) upTo = 4;
    wf.steps = upTo >= 0 ? buildSteps(wf.user_request, hr, upTo, run.started) : [];
    if (upTo === 4) {
      wf.status = 'completed';
      wf.execution_time = 15.2;
      wf.completed_at = now();
      if (!hr) {
        // B2B results need a human to approve the prospects before outreach.
        wf.hitl_status = 'pending';
        wf.hitl_message = HITL_MESSAGE;
        state.approvals[id] = { status: 'pending', created_at: wf.completed_at };
      }
      delete state.running[id];
    }
    save();
  }
  return wf;
}

const BUILTIN_PLUGINS = () => [
  { name: 'b2b_sales', version: '1.0.0', description: 'B2B lead discovery, qualification and contact enrichment for any domain.', state: 'enabled', enabled: true,
    capabilities: { capabilities: ['ResearchAgent', 'QualificationAgent', 'ContactDiscoveryAgent'], description: 'B2B Sales Intelligence', version: '1.0.0', workflow_steps: 6, requires_hitl: true }, metadata: {} },
  { name: 'hr_recruitment', version: '1.0.0', description: 'Extracts job requirements and ranks candidates with explainable match scores.', state: 'enabled', enabled: true,
    capabilities: { capabilities: ['RequirementExtractionAgent', 'CandidateMatchExplanationAgent'], description: 'HR Recruitment', version: '1.0.0', workflow_steps: 4, requires_hitl: false }, metadata: {} },
];

const CAPABILITIES = [
  { name: 'planning', description: 'Plan workflows based on user requests', category: 'planning', agent: 'PlannerAgent' },
  { name: 'validation', description: 'Validate workflow outputs', category: 'validation', agent: 'ValidationAgent' },
  { name: 'reflection', description: 'Evaluate workflow quality and decide retries', category: 'analysis', agent: 'ReflectionAgent' },
  { name: 'reporting', description: 'Generate workflow reports', category: 'reporting', agent: 'ReportGenerator' },
  { name: 'lead_research', description: 'Discover organizations matching an ideal customer profile', category: 'research', agent: 'ResearchAgent' },
  { name: 'candidate_matching', description: 'Rank candidates against job requirements', category: 'analysis', agent: 'CandidateMatchExplanationAgent' },
];

function listApprovals(onlyPending = false) {
  state.workflows.forEach(w => liveWorkflow(w.workflow_id));
  return state.workflows
    .filter(w => state.approvals[w.workflow_id])
    .map(w => {
      const a = state.approvals[w.workflow_id];
      const pd = w.steps.find(s => s.step === 'plugin_execution')?.data || b2bPluginData();
      return { workflow_id: w.workflow_id, status: a.status, review_type: 'b2b_prospects', created_at: a.created_at || ago(5),
        decided_at: a.decided_at, notes: a.notes, user_request: w.user_request, review_items: pd.prospect_list || [] };
    })
    .filter(a => !onlyPending || a.status === 'pending');
}

function decideApproval(body = {}) {
  const id = body.workflow_id;
  const a = state.approvals[id];
  if (!a) throw { status: 404, data: { detail: 'No approval found for this workflow' } };
  a.status = body.action === 'reject' ? 'rejected' : 'approved';
  a.decided_at = now();
  a.notes = body.notes || null;
  const wf = state.workflows.find(w => w.workflow_id === id);
  if (wf) wf.hitl_status = a.status;
  save();
  const n = (body.approved_item_ids || []).length;
  return { success: true, message: a.status === 'approved' ? `Approved ${n} prospect(s) for outreach (demo)` : 'Rejected (demo)' };
}

function chatbotAnswer(q = '') {
  const last = state.workflows.find(w => w.status === 'completed');
  if (/why|reason|top|best/i.test(q)) {
    return 'Suryakiran Hospitals ranked #1 (92% match) because it has a large flat terrace, a 24×7 power load and a public 2028 sustainability goal — all strong signals for a rooftop solar project.';
  }
  if (/how|work|agent/i.test(q)) {
    return 'The Planner Agent reads your request and picks a domain plugin. The plugin\'s agents research, qualify and enrich results, then the Validation and Reflection agents check quality before the Report Generator writes the summary.';
  }
  return `In this demo, your latest workflow was: “${last?.user_request || 'none yet'}”. Ask me why a prospect was ranked highly, or how the agents work.`;
}

/* ── Router ───────────────────────────────────────────────────────────────── */
function route(method, url, body) {
  const path = url.replace(/^https?:\/\/[^/]+/, '').split('?')[0].replace(/\/+$/, '') || '/';
  const m = method.toLowerCase();

  if (path === '/api/auth/login' || path === '/api/auth/signup') {
    const email = body?.email || 'demo@example.com';
    return { access_token: 'demo-token', token_type: 'bearer', user: { id: 'demo', name: body?.name || email.split('@')[0] || 'Demo User', email } };
  }
  if (path === '/api/health' || path === '/health') {
    return { status: 'healthy', agents_registered: 5, capabilities_registered: CAPABILITIES.length,
      agents: ['PlannerAgent', 'ValidationAgent', 'ReflectionAgent', 'ReportGenerator', 'HITLApprovalAgent'], capabilities: CAPABILITIES.map(c => c.name) };
  }
  if (path === '/api/capabilities') return { capabilities: CAPABILITIES, total: CAPABILITIES.length };
  if (path === '/api/agents') return { agents: [], total: 5 };

  if (path === '/api/workflow/start' && m === 'post') {
    const req = body?.user_request || '';
    const hr = isHRRequest(req, body?.plugin);
    const id = uid();
    const wf = { workflow_id: id, user_request: req, status: 'in_progress', steps: [], errors: [], created_at: now() };
    state.workflows.unshift(wf);
    state.running[id] = { started: Date.now(), hr };
    save();
    return { success: true, workflow: { ...wf } };
  }
  if (path === '/api/workflow') {
    state.workflows.forEach(w => liveWorkflow(w.workflow_id));
    return state.workflows;
  }
  const wfMatch = path.match(/^\/api\/workflow\/([^/]+)$/);
  if (wfMatch) {
    if (m === 'delete') {
      state.workflows = state.workflows.filter(w => w.workflow_id !== wfMatch[1]);
      save();
      return { success: true };
    }
    const wf = liveWorkflow(wfMatch[1]);
    if (!wf) throw { status: 404, data: { detail: 'Workflow not found' } };
    return JSON.parse(JSON.stringify(wf));
  }

  if (path === '/api/reports') {
    return state.workflows.filter(w => w.status === 'completed').map(w => ({
      report_id: 'report_' + w.workflow_id, workflow_id: w.workflow_id, user_request: w.user_request,
      generated_at: w.completed_at, summary: w.steps.find(s => s.step === 'ReportGenerator')?.data?.report?.summary || '',
      metadata: { status: 'completed' },
    }));
  }
  if (path === '/api/logs') return [];

  if (path === '/api/plugins') {
    return [...BUILTIN_PLUGINS(), ...state.customPlugins];
  }
  if (path === '/api/plugins/create' && m === 'post') {
    const dn = body?.domainName || body?.name || 'Custom Plugin';
    const cp = { name: dn.toLowerCase().replace(/[^a-z0-9]+/g, '_'), version: '1.0.0', description: body?.description || 'Custom domain plugin',
      enabled: true, is_custom: true, display_name: dn,
      capabilities: { capabilities: ['research_agent', 'qualification_agent', 'contact_discovery_agent'], description: body?.description || '', version: '1.0.0',
        stage: 'Dynamic Custom Domain', custom: true, geography: body?.geography || [], organizationTypes: body?.organizationTypes || [],
        keywords: body?.keywords || [], triggers: body?.businessTriggers || body?.triggers || [], personas: body?.personas || [], requirements: body?.requirements || [] } };
    state.customPlugins.push(cp);
    save();
    return { success: true, plugin: cp };
  }
  if (path === '/api/plugins/enable' || path === '/api/plugins/disable') {
    const on = path.endsWith('enable');
    const cp = state.customPlugins.find(p => p.name === body?.plugin_name);
    if (cp) { cp.enabled = on; save(); }
    return { success: true, state: on ? 'enabled' : 'disabled' };
  }
  const plugDel = path.match(/^\/api\/plugins\/([^/]+)$/);
  if (plugDel && m === 'delete') {
    state.customPlugins = state.customPlugins.filter(p => p.name !== plugDel[1]);
    save();
    return { success: true };
  }

  if (path === '/api/hitl/pending') return listApprovals(true);
  if (path === '/api/hitl') return listApprovals(false);
  if (path === '/api/hitl/action' && m === 'post') return decideApproval(body);

  if (path === '/api/config') {
    if (m === 'post') { state.config = body; save(); return { success: true }; }
    return state.config || {};
  }

  if (path === '/api/chatbot/query') return { success: true, response: chatbotAnswer(body?.query) };

  throw { status: 404, data: { detail: `Not available in demo: ${path}` } };
}

/* ── Install as the axios adapter ────────────────────────────────────────── */
export function installDemoApi() {
  axios.defaults.adapter = (config) => new Promise((resolve, reject) => {
    let body = config.data;
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch { /* keep string */ } }
    const delay = 250 + Math.random() * 350;
    setTimeout(() => {
      try {
        const data = route(config.method || 'get', config.url || '', body);
        resolve({ data, status: 200, statusText: 'OK', headers: {}, config, request: {} });
      } catch (e) {
        const status = e?.status || 500;
        const err = new Error(`Request failed with status code ${status}`);
        err.config = config;
        err.response = { data: e?.data || { detail: String(e) }, status, statusText: 'Error', headers: {}, config };
        reject(err);
      }
    }, delay);
  });

  // Start signed in as a demo user so visitors land straight on the dashboard.
  if (!localStorage.getItem('user')) {
    localStorage.setItem('token', 'demo-token');
    localStorage.setItem('user', JSON.stringify({ id: 'demo', name: 'Demo User', email: 'demo@example.com' }));
  }
}
