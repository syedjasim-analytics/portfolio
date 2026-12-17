import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Copy,
  Download,
  ExternalLink,
  MessageSquare,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import {
  DAILY_LOW_TOKEN_CADENCE,
  REGION_PLAYBOOKS,
  STAGE_LABELS,
  buildSampleProspects,
} from '../data/outreachPlaybook';
import {
  OutreachPersonaType,
  OutreachProspect,
  OutreachRegion,
  OutreachSequenceDraft,
  OutreachStage,
} from '../types/outreach';
import {
  LINKEDIN_CONNECT_NOTE_MAX_CHARS,
  OUTREACH_STORAGE_KEY,
  advanceProspectAfterSend,
  auditSeenMessage,
  computePipelineMetrics,
  filterOutreachProspects,
  generateOutreachSequence,
  parseOutreachBackupJson,
} from '../utils/outreachEngine';

type StudioTab = 'pipeline' | 'writer' | 'playbook';

interface OutreachStudioProps {
  onExit: () => void;
}

const PERSONA_LABELS: Record<OutreachPersonaType, string> = {
  'startup-founder': 'Startup Founder',
  'agency-lead': 'Agency Lead',
  'local-peer': 'Data / AI Peer',
};

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function loadInitialProspects(): OutreachProspect[] {
  if (typeof window === 'undefined') return buildSampleProspects();
  try {
    const raw = window.localStorage.getItem(OUTREACH_STORAGE_KEY);
    if (!raw) return buildSampleProspects();
    const parsed = parseOutreachBackupJson(raw);
    return parsed.length > 0 ? parsed : [];
  } catch {
    return buildSampleProspects();
  }
}

export const OutreachStudio: React.FC<OutreachStudioProps> = ({ onExit }) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('pipeline');
  const [prospects, setProspects] = useState<OutreachProspect[]>(loadInitialProspects);
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState<'ALL' | OutreachRegion>('ALL');
  const [stageFilter, setStageFilter] = useState<'ALL' | OutreachStage>('ALL');

  // Add contact panel state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newRegion, setNewRegion] = useState<OutreachRegion>('NYC');
  const [newPersona, setNewPersona] =
    useState<OutreachPersonaType>('startup-founder');
  const [newHook, setNewHook] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Writer & Audit state
  const [selectedProspectId, setSelectedProspectId] = useState<string>(
    () => prospects[0]?.id ?? ''
  );
  const [draftName, setDraftName] = useState(() => prospects[0]?.name ?? '');
  const [draftRole, setDraftRole] = useState(() => prospects[0]?.role ?? '');
  const [draftCompany, setDraftCompany] = useState(
    () => prospects[0]?.company ?? ''
  );
  const [draftRegion, setDraftRegion] = useState<OutreachRegion>(
    () => prospects[0]?.region ?? 'NYC'
  );
  const [draftPersona, setDraftPersona] = useState<OutreachPersonaType>(
    () => prospects[0]?.personaType ?? 'agency-lead'
  );
  const [draftHook, setDraftHook] = useState(() => prospects[0]?.hook ?? '');

  const [sequence, setSequence] = useState<OutreachSequenceDraft>(() =>
    generateOutreachSequence({
      name: prospects[0]?.name ?? '',
      role: prospects[0]?.role ?? '',
      company: prospects[0]?.company ?? '',
      region: prospects[0]?.region ?? 'NYC',
      personaType: prospects[0]?.personaType ?? 'agency-lead',
      hook: prospects[0]?.hook ?? '',
    })
  );

  const [seenAuditInput, setSeenAuditInput] = useState(
    'Hi sir, I am a Data Analyst from Karachi. I want to move to NYC or Scotland. Can you guide me how to get a visa and job there?'
  );

  const [polishing, setPolishing] = useState(false);
  const [polishNotice, setPolishNotice] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const todayIso = useMemo(() => getTodayIso(), []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        OUTREACH_STORAGE_KEY,
        JSON.stringify(prospects)
      );
    } catch {
      // Ignore storage quota errors in restricted modes
    }
  }, [prospects]);

  const metrics = useMemo(
    () => computePipelineMetrics(prospects, todayIso),
    [prospects, todayIso]
  );

  const filteredProspects = useMemo(
    () =>
      filterOutreachProspects(prospects, {
        search,
        region: regionFilter,
        stage: stageFilter,
      }),
    [prospects, search, regionFilter, stageFilter]
  );

  const seenAudit = useMemo(
    () => auditSeenMessage(seenAuditInput),
    [seenAuditInput]
  );

  const applyZeroTokenDraft = (params: {
    name: string;
    role: string;
    company: string;
    region: OutreachRegion;
    personaType: OutreachPersonaType;
    hook: string;
  }) => {
    setSequence(generateOutreachSequence(params));
    setPolishNotice(null);
  };

  const handleLoadProspectIntoWriter = (prospect: OutreachProspect) => {
    setSelectedProspectId(prospect.id);
    setDraftName(prospect.name);
    setDraftRole(prospect.role);
    setDraftCompany(prospect.company);
    setDraftRegion(prospect.region);
    setDraftPersona(prospect.personaType);
    setDraftHook(prospect.hook);
    applyZeroTokenDraft({
      name: prospect.name,
      role: prospect.role,
      company: prospect.company,
      region: prospect.region,
      personaType: prospect.personaType,
      hook: prospect.hook,
    });
    setActiveTab('writer');
  };

  const handleAddProspect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newCompany.trim()) {
      setFormError('Contact name and company or agency name are required.');
      return;
    }

    const created: OutreachProspect = {
      id: `prospect-${Date.now()}`,
      name: newName.trim(),
      role: newRole.trim() || 'Specialist',
      company: newCompany.trim(),
      region: newRegion,
      personaType: newPersona,
      hook: newHook.trim(),
      linkedinUrl:
        newUrl.trim() || 'https://www.linkedin.com/search/results/people/',
      stage: 'drafting',
      lastContactedAt: '',
      nextFollowUpDate: todayIso,
      notes: '',
      isSample: false,
    };

    setProspects((prev) => [created, ...prev]);
    setFormError(null);
    setNewName('');
    setNewRole('');
    setNewCompany('');
    setNewHook('');
    setNewUrl('');
    setShowAddForm(false);
    setBackupNotice(`Added ${created.name} to pipeline.`);
    setTimeout(() => setBackupNotice(null), 2600);
  };

  const handleUpdateStage = (id: string, stage: OutreachStage) => {
    setProspects((prev) =>
      prev.map((item) => (item.id === id ? { ...item, stage } : item))
    );
  };

  const handleDeleteProspect = (id: string) => {
    setProspects((prev) => prev.filter((item) => item.id !== id));
    if (selectedProspectId === id) {
      setSelectedProspectId('');
    }
  };

  const handleClearSamples = () => {
    setProspects((prev) => prev.filter((item) => !item.isSample));
    setBackupNotice('Sample entries cleared.');
    setTimeout(() => setBackupNotice(null), 2400);
  };

  const handleCopyText = async (
    key: string,
    text: string,
    markSentStage?: 'connection' | 'opener' | 'nudge' | 'pathway'
  ) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback in restricted frames
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);

    if (markSentStage && selectedProspectId) {
      setProspects((prev) =>
        prev.map((item) =>
          item.id === selectedProspectId
            ? advanceProspectAfterSend(item, markSentStage, todayIso)
            : item
        )
      );
      setBackupNotice('Copied DM and scheduled next follow-up in pipeline.');
      setTimeout(() => setBackupNotice(null), 2600);
    }
  };

  const handlePolishWithGemini = async () => {
    setPolishing(true);
    setPolishNotice(null);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch('/api/outreach-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          name: draftName,
          role: draftRole,
          company: draftCompany,
          region: draftRegion,
          personaType: draftPersona,
          hook: draftHook,
          seenDraft: seenAuditInput,
        }),
      });

      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.openerDm) {
        setPolishNotice(
          payload?.error ||
            'Compact Gemini API is not active on static hosting—kept zero-token tailored templates ready below.'
        );
        return;
      }

      setSequence({
        connectionNote: payload.connectionNote || sequence.connectionNote,
        openerDm: payload.openerDm || sequence.openerDm,
        nudgeDm: payload.nudgeDm || sequence.nudgeDm,
        pathwayDm: payload.pathwayDm || sequence.pathwayDm,
        rationale: payload.rationale || 'Polished via compact Gemini Flash Lite.',
        source: 'compact-gemini',
        estimatedTokensSaved: 0,
      });
      setPolishNotice('Polished with compact Gemini (~150 tokens used).');
    } catch {
      setPolishNotice(
        'Switched seamlessly to zero-token templates (offline / timeout protection).'
      );
    } finally {
      window.clearTimeout(timer);
      setPolishing(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(prospects, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jasim_outreach_pipeline_${todayIso}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupNotice('Exported pipeline backup JSON.');
    setTimeout(() => setBackupNotice(null), 2400);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const content = await file.text();
      const restored = parseOutreachBackupJson(content);
      setProspects(restored);
      setBackupNotice(`Restored ${restored.length} contacts from backup.`);
    } catch {
      setBackupNotice('Invalid JSON backup file. No contacts overwritten.');
    } finally {
      e.target.value = '';
      setTimeout(() => setBackupNotice(null), 3000);
    }
  };

  const stageStatusColor = (stage: OutreachStage): string => {
    if (stage === 'advice-received' || stage === 'replied') {
      return 'text-emerald-400';
    }
    if (stage === 'seen-no-reply') {
      return 'text-amber-400';
    }
    return 'text-slate-300';
  };

  const selectedProspect = prospects.find((p) => p.id === selectedProspectId);
  const hasSamples = prospects.some((p) => p.isSample);

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-200 flex flex-col overflow-x-hidden">
      {/* Top Bar Contract: Breadcrumb on Left, Primary Backup/Return Controls on Right */}
      <header className="border-b border-slate-800 bg-[#0F172A] px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-400 whitespace-nowrap min-w-0">
            <span className="text-slate-500">Private Workspace</span>
            <span aria-hidden="true">/</span>
            <h1 className="text-sm sm:text-base font-semibold text-slate-100 truncate">
              LinkedIn Outreach Studio
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
              aria-label="Import pipeline JSON file"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-medium text-slate-300 bg-[#1E293B] border border-slate-700 hover:border-slate-600 hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Import JSON</span>
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-medium text-slate-300 bg-[#1E293B] border border-slate-700 hover:border-slate-600 hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 text-xs font-semibold text-slate-950 bg-teal-300 hover:bg-teal-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Public Portfolio</span>
            </button>
          </div>
        </div>
      </header>

      {backupNotice && (
        <div
          role="status"
          className="bg-slate-900 border-b border-slate-800 px-4 sm:px-8 py-2 text-xs text-teal-300"
        >
          <div className="max-w-[1440px] mx-auto">{backupNotice}</div>
        </div>
      )}

      {/* Workspace Body: Left 288px Sidebar + Main Canvas */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto flex flex-col lg:flex-row">
        <aside className="lg:w-72 lg:shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800 p-4 sm:p-5 flex flex-col gap-6">
          <nav
            aria-label="Outreach Studio Navigation"
            className="flex flex-wrap lg:flex-col gap-1.5"
          >
            <button
              type="button"
              onClick={() => setActiveTab('pipeline')}
              className={`inline-flex items-center gap-2.5 px-3 py-2.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer text-left ${
                activeTab === 'pipeline'
                  ? 'bg-teal-300/10 text-teal-300 border border-teal-400/40'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Pipeline CRM</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('writer')}
              className={`inline-flex items-center gap-2.5 px-3 py-2.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer text-left ${
                activeTab === 'writer'
                  ? 'bg-teal-300/10 text-teal-300 border border-teal-400/40'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent'
              }`}
            >
              <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>DM Writer & Audit</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('playbook')}
              className={`inline-flex items-center gap-2.5 px-3 py-2.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer text-left ${
                activeTab === 'playbook'
                  ? 'bg-teal-300/10 text-teal-300 border border-teal-400/40'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent'
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>NYC & Scotland Guide</span>
            </button>
          </nav>

          <div className="hidden lg:block border-t border-slate-800 pt-5 space-y-3 text-xs text-slate-400">
            <p className="font-semibold text-slate-200">
              Private Route Active
            </p>
            <p className="leading-relaxed">
              Bookmark <span className="font-mono text-slate-300">?studio=outreach</span>.
              Public visitors never see this page. Saved in browser storage—use Export JSON weekly for backup.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveTab('pipeline');
                setShowAddForm(true);
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-semibold text-slate-950 bg-teal-300 hover:bg-teal-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Target Contact</span>
            </button>
          </div>
        </aside>

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
          {/* TAB 1: PIPELINE CRM */}
          {activeTab === 'pipeline' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-100">
                    NYC & Scotland Outreach Pipeline
                  </h2>
                  <p className="text-sm text-slate-400 mt-1">
                    Track connections, fix Seen-No-Reply threads on Day 4, and unlock relocation questions after a warm reply.
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  {hasSamples && (
                    <button
                      type="button"
                      onClick={handleClearSamples}
                      className="px-3.5 py-2 text-xs font-medium text-slate-300 bg-[#1E293B] border border-slate-700 hover:border-slate-600 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Clear Sample Rows
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowAddForm((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-teal-300 hover:bg-teal-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{showAddForm ? 'Close Form' : 'New Contact'}</span>
                  </button>
                </div>
              </div>

              {/* Flat 4-Metric Row with tabular-nums */}
              <div className="grid grid-cols-2 lg:grid-cols-4 border border-slate-800 rounded-xl bg-[#1E293B] divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
                <div className="p-4">
                  <p className="text-xs text-slate-400">Tracked Contacts</p>
                  <p className="text-2xl font-bold text-slate-100 font-mono tabular-nums mt-1">
                    {metrics.total}
                  </p>
                  <p className="text-xs text-slate-400 font-mono tabular-nums mt-1">
                    NYC {metrics.nycCount} · Scotland {metrics.scotlandCount}
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-xs text-slate-400">Seen · Needs Nudge</p>
                  <p className="text-2xl font-bold text-amber-400 font-mono tabular-nums mt-1">
                    {metrics.seenCount}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Ready for Day-4 bump
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-xs text-slate-400">Replied / Advice</p>
                  <p className="text-2xl font-bold text-emerald-400 font-mono tabular-nums mt-1">
                    {metrics.repliedOrAdviceCount}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Active warm threads
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-xs text-slate-400">Follow-Ups Due</p>
                  <p className="text-2xl font-bold text-teal-300 font-mono tabular-nums mt-1">
                    {metrics.followUpsDueCount}
                  </p>
                  <p className="text-xs text-slate-400 font-mono tabular-nums mt-1">
                    Due by {todayIso}
                  </p>
                </div>
              </div>

              {/* Add Contact Form */}
              {showAddForm && (
                <form
                  onSubmit={handleAddProspect}
                  className="bg-[#1E293B] border border-slate-700 rounded-xl p-5 space-y-4"
                >
                  <h3 className="text-base font-semibold text-slate-100">
                    Add LinkedIn Target
                  </h3>
                  {formError && (
                    <p
                      role="alert"
                      className="text-xs text-rose-300 bg-rose-950/60 border border-rose-500/40 rounded-lg px-3 py-2"
                    >
                      {formError}
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label
                        htmlFor="add-name"
                        className="block text-xs font-medium text-slate-300 mb-1"
                      >
                        Full Name *
                      </label>
                      <input
                        id="add-name"
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="e.g. Callum Reid"
                        className="w-full px-3 py-2 text-sm bg-[#0F172A] border border-slate-700 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-teal-300"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="add-company"
                        className="block text-xs font-medium text-slate-300 mb-1"
                      >
                        Startup / Agency *
                      </label>
                      <input
                        id="add-company"
                        type="text"
                        value={newCompany}
                        onChange={(e) => setNewCompany(e.target.value)}
                        placeholder="e.g. Edinburgh FinTech"
                        className="w-full px-3 py-2 text-sm bg-[#0F172A] border border-slate-700 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-teal-300"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="add-role"
                        className="block text-xs font-medium text-slate-300 mb-1"
                      >
                        Role
                      </label>
                      <input
                        id="add-role"
                        type="text"
                        value={newRole}
                        onChange={(e) => setNewRole(e.target.value)}
                        placeholder="e.g. Co-Founder / Data Lead"
                        className="w-full px-3 py-2 text-sm bg-[#0F172A] border border-slate-700 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-teal-300"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="add-region"
                        className="block text-xs font-medium text-slate-300 mb-1"
                      >
                        Target City / Region
                      </label>
                      <select
                        id="add-region"
                        value={newRegion}
                        onChange={(e) =>
                          setNewRegion(e.target.value as OutreachRegion)
                        }
                        className="w-full px-3 py-2 text-sm bg-[#0F172A] border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-teal-300"
                      >
                        <option value="NYC">NYC</option>
                        <option value="Scotland">Scotland</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="add-persona"
                        className="block text-xs font-medium text-slate-300 mb-1"
                      >
                        Contact Type
                      </label>
                      <select
                        id="add-persona"
                        value={newPersona}
                        onChange={(e) =>
                          setNewPersona(e.target.value as OutreachPersonaType)
                        }
                        className="w-full px-3 py-2 text-sm bg-[#0F172A] border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-teal-300"
                      >
                        <option value="startup-founder">Startup Founder</option>
                        <option value="agency-lead">Agency Lead</option>
                        <option value="local-peer">Data / AI Peer</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="add-url"
                        className="block text-xs font-medium text-slate-300 mb-1"
                      >
                        LinkedIn Profile URL
                      </label>
                      <input
                        id="add-url"
                        type="url"
                        value={newUrl}
                        onChange={(e) => setNewUrl(e.target.value)}
                        placeholder="https://www.linkedin.com/in/..."
                        className="w-full px-3 py-2 text-sm bg-[#0F172A] border border-slate-700 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-teal-300"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="add-hook"
                      className="block text-xs font-medium text-slate-300 mb-1"
                    >
                      Specific Observation / Personal Hook (Saves AI Tokens)
                    </label>
                    <input
                      id="add-hook"
                      type="text"
                      value={newHook}
                      onChange={(e) => setNewHook(e.target.value)}
                      placeholder="e.g. Your recent post on automating daily reporting for client accounts"
                      className="w-full px-3 py-2 text-sm bg-[#0F172A] border border-slate-700 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-teal-300"
                    />
                  </div>

                  <div className="flex justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="px-4 py-2 text-xs font-medium text-slate-300 border border-slate-700 rounded-lg hover:bg-slate-800 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold text-slate-950 bg-teal-300 hover:bg-teal-200 rounded-lg cursor-pointer"
                    >
                      Save Contact
                    </button>
                  </div>
                </form>
              )}

              {/* Search & Filter Toolbar */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search
                    className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name, startup, role, or hook..."
                    aria-label="Search outreach contacts"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-[#1E293B] border border-slate-700 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-teal-300"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div
                    role="group"
                    aria-label="Filter by region"
                    className="inline-flex items-center gap-1 p-1 bg-[#1E293B] border border-slate-700 rounded-lg"
                  >
                    {(['ALL', 'NYC', 'Scotland'] as const).map((reg) => (
                      <button
                        key={reg}
                        type="button"
                        onClick={() => setRegionFilter(reg)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          regionFilter === reg
                            ? 'bg-teal-300 text-slate-950 font-semibold'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {reg === 'ALL' ? 'All Regions' : reg}
                      </button>
                    ))}
                  </div>

                  <select
                    aria-label="Filter by outreach stage"
                    value={stageFilter}
                    onChange={(e) =>
                      setStageFilter(e.target.value as 'ALL' | OutreachStage)
                    }
                    className="px-3 py-2 text-xs bg-[#1E293B] border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-teal-300"
                  >
                    <option value="ALL">All Stages</option>
                    {Object.entries(STAGE_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* High-Density Contact Table / Empty State */}
              {filteredProspects.length === 0 ? (
                <div className="bg-[#1E293B] border border-slate-800 rounded-xl p-10 text-center space-y-3">
                  <p className="text-sm font-medium text-slate-200">
                    No contacts match the active filters.
                  </p>
                  <p className="text-xs text-slate-400">
                    Reset filters or add a new NYC or Scotland startup/agency lead.
                  </p>
                  <div className="flex items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('');
                        setRegionFilter('ALL');
                        setStageFilter('ALL');
                      }}
                      className="px-3.5 py-2 text-xs font-medium text-slate-200 border border-slate-700 rounded-lg hover:bg-slate-800 cursor-pointer"
                    >
                      Reset Filters
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddForm(true)}
                      className="px-3.5 py-2 text-xs font-semibold text-slate-950 bg-teal-300 hover:bg-teal-200 rounded-lg cursor-pointer"
                    >
                      Add First Contact
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border border-slate-800 rounded-xl bg-[#1E293B] overflow-hidden divide-y divide-slate-800">
                  {filteredProspects.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 hover:bg-slate-800/40 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-slate-100">
                            {item.name}
                          </span>
                          {item.isSample && (
                            <span className="text-xs text-slate-500">
                              (Sample)
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400">
                          {item.role} · {item.company} · {item.region} ·{' '}
                          {PERSONA_LABELS[item.personaType]}
                        </p>
                        {item.hook && (
                          <p className="text-xs text-slate-300 truncate max-w-2xl">
                            Hook: {item.hook}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <div className="text-xs text-slate-400 font-mono tabular-nums mr-1">
                          Follow-up: {item.nextFollowUpDate || 'Unscheduled'}
                        </div>

                        <select
                          aria-label={`Stage for ${item.name}`}
                          value={item.stage}
                          onChange={(e) =>
                            handleUpdateStage(
                              item.id,
                              e.target.value as OutreachStage
                            )
                          }
                          className={`px-2.5 py-1.5 text-xs font-medium bg-[#0F172A] border border-slate-700 rounded-lg focus:outline-none focus:border-teal-300 ${stageStatusColor(
                            item.stage
                          )}`}
                        >
                          {Object.entries(STAGE_LABELS).map(([key, label]) => (
                            <option key={key} value={key}>
                              {label}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => handleLoadProspectIntoWriter(item)}
                          className="px-3 py-1.5 text-xs font-semibold text-slate-950 bg-teal-300 hover:bg-teal-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Open in DM Writer
                        </button>

                        <a
                          href={item.linkedinUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Open LinkedIn for ${item.name}`}
                          className="inline-flex items-center justify-center p-2 text-slate-300 border border-slate-700 rounded-lg hover:text-teal-300 hover:border-slate-600 transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>

                        <button
                          type="button"
                          onClick={() => handleDeleteProspect(item.id)}
                          aria-label={`Delete ${item.name}`}
                          className="inline-flex items-center justify-center p-2 text-slate-400 border border-slate-700 rounded-lg hover:text-rose-400 hover:border-rose-500/40 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: DM WRITER & SEEN AUDIT */}
          {activeTab === 'writer' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-100">
                    Token-Saving DM Writer & "Seen" Audit
                  </h2>
                  <p className="text-sm text-slate-400 mt-1">
                    Generates complete 4-stage sequences at 0 AI tokens first; polish with compact Gemini only when needed.
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      applyZeroTokenDraft({
                        name: draftName,
                        role: draftRole,
                        company: draftCompany,
                        region: draftRegion,
                        personaType: draftPersona,
                        hook: draftHook,
                      })
                    }
                    className="px-3.5 py-2 text-xs font-medium text-slate-200 bg-[#1E293B] border border-slate-700 hover:border-slate-600 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Regenerate (0 Tokens)
                  </button>
                  <button
                    type="button"
                    onClick={handlePolishWithGemini}
                    disabled={polishing}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-teal-300 hover:bg-teal-200 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {polishing ? 'Polishing...' : 'Polish with Compact Gemini'}
                    </span>
                  </button>
                </div>
              </div>

              {polishNotice && (
                <p
                  role="status"
                  className="text-xs text-teal-200 bg-[#1E293B] border border-slate-700 rounded-lg px-4 py-2.5"
                >
                  {polishNotice}
                </p>
              )}

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                {/* Left Column: Prospect Context & Seen Audit */}
                <div className="xl:col-span-5 space-y-6">
                  <section className="bg-[#1E293B] border border-slate-800 rounded-xl p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-100">
                        Target Context
                      </h3>
                      <span className="text-xs text-slate-400 font-mono tabular-nums">
                        {sequence.source === 'compact-gemini'
                          ? 'Compact Gemini Active'
                          : 'Zero-Token Template'}
                      </span>
                    </div>

                    {prospects.length > 0 && (
                      <div>
                        <label
                          htmlFor="writer-select-prospect"
                          className="block text-xs text-slate-400 mb-1"
                        >
                          Sync with Pipeline Contact
                        </label>
                        <select
                          id="writer-select-prospect"
                          value={selectedProspectId}
                          onChange={(e) => {
                            const found = prospects.find(
                              (p) => p.id === e.target.value
                            );
                            if (found) {
                              handleLoadProspectIntoWriter(found);
                            } else {
                              setSelectedProspectId('');
                            }
                          }}
                          className="w-full px-3 py-2 text-sm bg-[#0F172A] border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-teal-300"
                        >
                          <option value="">Custom One-Off Draft</option>
                          {prospects.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} — {p.company} ({p.region})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="draft-name"
                          className="block text-xs text-slate-400 mb-1"
                        >
                          Contact Name
                        </label>
                        <input
                          id="draft-name"
                          type="text"
                          value={draftName}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraftName(val);
                            applyZeroTokenDraft({
                              name: val,
                              role: draftRole,
                              company: draftCompany,
                              region: draftRegion,
                              personaType: draftPersona,
                              hook: draftHook,
                            });
                          }}
                          className="w-full px-3 py-2 text-sm bg-[#0F172A] border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-teal-300"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="draft-company"
                          className="block text-xs text-slate-400 mb-1"
                        >
                          Company / Agency
                        </label>
                        <input
                          id="draft-company"
                          type="text"
                          value={draftCompany}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraftCompany(val);
                            applyZeroTokenDraft({
                              name: draftName,
                              role: draftRole,
                              company: val,
                              region: draftRegion,
                              personaType: draftPersona,
                              hook: draftHook,
                            });
                          }}
                          className="w-full px-3 py-2 text-sm bg-[#0F172A] border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-teal-300"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="draft-region"
                          className="block text-xs text-slate-400 mb-1"
                        >
                          Region
                        </label>
                        <select
                          id="draft-region"
                          value={draftRegion}
                          onChange={(e) => {
                            const val = e.target.value as OutreachRegion;
                            setDraftRegion(val);
                            applyZeroTokenDraft({
                              name: draftName,
                              role: draftRole,
                              company: draftCompany,
                              region: val,
                              personaType: draftPersona,
                              hook: draftHook,
                            });
                          }}
                          className="w-full px-3 py-2 text-sm bg-[#0F172A] border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-teal-300"
                        >
                          <option value="NYC">NYC</option>
                          <option value="Scotland">Scotland</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="draft-persona"
                          className="block text-xs text-slate-400 mb-1"
                        >
                          Target Type
                        </label>
                        <select
                          id="draft-persona"
                          value={draftPersona}
                          onChange={(e) => {
                            const val = e.target.value as OutreachPersonaType;
                            setDraftPersona(val);
                            applyZeroTokenDraft({
                              name: draftName,
                              role: draftRole,
                              company: draftCompany,
                              region: draftRegion,
                              personaType: val,
                              hook: draftHook,
                            });
                          }}
                          className="w-full px-3 py-2 text-sm bg-[#0F172A] border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-teal-300"
                        >
                          <option value="agency-lead">Agency Lead</option>
                          <option value="startup-founder">Startup Founder</option>
                          <option value="local-peer">Data / AI Peer</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="draft-hook"
                        className="block text-xs text-slate-400 mb-1"
                      >
                        Specific Hook (Post, Product, or Shared Background)
                      </label>
                      <textarea
                        id="draft-hook"
                        rows={2}
                        value={draftHook}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDraftHook(val);
                          applyZeroTokenDraft({
                            name: draftName,
                            role: draftRole,
                            company: draftCompany,
                            region: draftRegion,
                            personaType: draftPersona,
                            hook: val,
                          });
                        }}
                        className="w-full px-3 py-2 text-sm bg-[#0F172A] border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-teal-300"
                      />
                    </div>
                  </section>

                  {/* Seen-No-Reply Diagnostic Audit */}
                  <section className="bg-[#1E293B] border border-slate-800 rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-100">
                        Why Did My Previous DM Stay on "Seen"?
                      </h3>
                      <span
                        className={`text-xs font-medium ${
                          seenAudit.replyLikelihood === 'Strong'
                            ? 'text-emerald-400'
                            : seenAudit.replyLikelihood === 'Needs Polish'
                            ? 'text-amber-400'
                            : 'text-rose-400'
                        }`}
                      >
                        {seenAudit.replyLikelihood}
                      </span>
                    </div>

                    <textarea
                      aria-label="Paste previous LinkedIn DM for audit"
                      rows={3}
                      value={seenAuditInput}
                      onChange={(e) => setSeenAuditInput(e.target.value)}
                      placeholder="Paste a previous DM you sent that got Seen with no reply..."
                      className="w-full px-3 py-2 text-sm bg-[#0F172A] border border-slate-700 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-teal-300"
                    />

                    <div className="flex items-center justify-between text-xs text-slate-400 font-mono tabular-nums">
                      <span>{seenAudit.wordCount} words (Target: 35–60)</span>
                      <span>{seenAudit.issues.length} issue(s) flagged</span>
                    </div>

                    {seenAudit.issues.length > 0 && (
                      <div className="space-y-2 border-t border-slate-800 pt-3">
                        {seenAudit.issues.map((issue) => (
                          <div key={issue.id} className="text-xs space-y-0.5">
                            <p
                              className={`font-semibold ${
                                issue.severity === 'high'
                                  ? 'text-rose-400'
                                  : 'text-amber-400'
                              }`}
                            >
                              {issue.title}
                            </p>
                            <p className="text-slate-400 leading-relaxed">
                              {issue.explanation}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    <p className="text-xs text-slate-300 border-t border-slate-800 pt-2.5">
                      {seenAudit.quickFixSummary}
                    </p>
                  </section>
                </div>

                {/* Right Column: 4-Stage Advice-First Sequence */}
                <div className="xl:col-span-7 space-y-4">
                  {polishing && (
                    <div
                      aria-busy="true"
                      className="bg-[#1E293B] border border-slate-700 rounded-xl p-5 space-y-3 animate-pulse"
                    >
                      <div className="h-4 w-48 bg-slate-700 rounded" />
                      <div className="h-16 w-full bg-slate-800 rounded" />
                    </div>
                  )}

                  <p className="text-xs text-slate-400">
                    Strategy note: {sequence.rationale}
                    {selectedProspect
                      ? ` · Synced to ${selectedProspect.name}`
                      : ''}
                  </p>

                  {/* Stage 0: Connection Note */}
                  <div className="bg-[#1E293B] border border-slate-800 rounded-xl p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-100">
                          Step 1. Connection Request Note
                        </h3>
                        <p className="text-xs text-slate-400 font-mono tabular-nums">
                          {sequence.connectionNote.length} /{' '}
                          {LINKEDIN_CONNECT_NOTE_MAX_CHARS} chars
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(
                              'connection',
                              sequence.connectionNote,
                              selectedProspect ? 'connection' : undefined
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-950 bg-teal-300 hover:bg-teal-200 rounded-lg cursor-pointer whitespace-nowrap"
                        >
                          {copiedKey === 'connection' ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>
                                {selectedProspect
                                  ? 'Copy & Mark Connected'
                                  : 'Copy Note'}
                              </span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                    <textarea
                      aria-label="Step 1 Connection Request Note"
                      rows={3}
                      value={sequence.connectionNote}
                      onChange={(e) =>
                        setSequence((prev) => ({
                          ...prev,
                          connectionNote: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 text-sm bg-[#0F172A] border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-teal-300"
                    />
                  </div>

                  {/* Stage 1: Warm Advice Opener */}
                  <div className="bg-[#1E293B] border border-slate-800 rounded-xl p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-100">
                          Step 2. First Warm Advice DM (After Accept)
                        </h3>
                        <p className="text-xs text-slate-400 font-mono tabular-nums">
                          {sequence.openerDm.split(/\s+/).filter(Boolean).length}{' '}
                          words · Zero relocation pitch
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(
                            'opener',
                            sequence.openerDm,
                            selectedProspect ? 'opener' : undefined
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-950 bg-teal-300 hover:bg-teal-200 rounded-lg cursor-pointer whitespace-nowrap"
                      >
                        {copiedKey === 'opener' ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {selectedProspect
                                ? 'Copy & Log Sent'
                                : 'Copy Opener'}
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                    <textarea
                      aria-label="Step 2 First Warm Advice DM"
                      rows={4}
                      value={sequence.openerDm}
                      onChange={(e) =>
                        setSequence((prev) => ({
                          ...prev,
                          openerDm: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 text-sm bg-[#0F172A] border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-teal-300"
                    />
                  </div>

                  {/* Stage 2: Day-4 Seen Nudge */}
                  <div className="bg-[#1E293B] border border-slate-800 rounded-xl p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-100">
                          Step 3. Day-4 Soft Nudge (If Left on Seen)
                        </h3>
                        <p className="text-xs text-slate-400 font-mono tabular-nums">
                          {sequence.nudgeDm.split(/\s+/).filter(Boolean).length}{' '}
                          words · Zero guilt bump
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(
                            'nudge',
                            sequence.nudgeDm,
                            selectedProspect ? 'nudge' : undefined
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#0F172A] border border-slate-700 hover:border-teal-300 rounded-lg cursor-pointer whitespace-nowrap"
                      >
                        {copiedKey === 'nudge' ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-teal-300" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Copy Nudge</span>
                          </>
                        )}
                      </button>
                    </div>
                    <textarea
                      aria-label="Step 3 Day-4 Soft Nudge"
                      rows={3}
                      value={sequence.nudgeDm}
                      onChange={(e) =>
                        setSequence((prev) => ({
                          ...prev,
                          nudgeDm: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 text-sm bg-[#0F172A] border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-teal-300"
                    />
                  </div>

                  {/* Stage 3: Relocation Pathway Question */}
                  <div className="bg-[#1E293B] border border-slate-800 rounded-xl p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-100">
                          Step 4. Relocation & Market Entry Question (Send Only After Reply)
                        </h3>
                        <p className="text-xs text-slate-400 font-mono tabular-nums">
                          {sequence.pathwayDm.split(/\s+/).filter(Boolean).length}{' '}
                          words · Unlocks once they answer Step 2
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(
                            'pathway',
                            sequence.pathwayDm,
                            selectedProspect ? 'pathway' : undefined
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#0F172A] border border-slate-700 hover:border-teal-300 rounded-lg cursor-pointer whitespace-nowrap"
                      >
                        {copiedKey === 'pathway' ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-teal-300" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Copy Pathway Question</span>
                          </>
                        )}
                      </button>
                    </div>
                    <textarea
                      aria-label="Step 4 Relocation Pathway Question"
                      rows={4}
                      value={sequence.pathwayDm}
                      onChange={(e) =>
                        setSequence((prev) => ({
                          ...prev,
                          pathwayDm: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 text-sm bg-[#0F172A] border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-teal-300"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: NYC & SCOTLAND PLAYBOOK */}
          {activeTab === 'playbook' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-100">
                  NYC & Scotland Playbook + Low-Token Routine
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Regional messaging rules, ready LinkedIn Boolean searches, and a daily workflow that preserves both your LinkedIn account and LLM quota.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {(['NYC', 'Scotland'] as const).map((regionKey) => {
                  const guide = REGION_PLAYBOOKS[regionKey];
                  return (
                    <section
                      key={regionKey}
                      className="bg-[#1E293B] border border-slate-800 rounded-xl p-5 space-y-4"
                    >
                      <div>
                        <h3 className="text-base font-bold text-slate-100">
                          {guide.title}
                        </h3>
                        <p className="text-xs text-teal-300 font-mono mt-1">
                          Best send window: {guide.bestSendWindow}
                        </p>
                      </div>

                      <p className="text-sm text-slate-300 leading-relaxed">
                        {guide.toneSummary}
                      </p>

                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold text-slate-200">
                          Best People to Message
                        </p>
                        <ul className="space-y-1 text-xs text-slate-300 list-disc pl-4">
                          {guide.idealTargets.map((t) => (
                            <li key={t}>{t}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold text-rose-300">
                          What Causes "Seen · No Reply" Here
                        </p>
                        <ul className="space-y-1 text-xs text-slate-400 list-disc pl-4">
                          {guide.avoidMistakes.map((m) => (
                            <li key={m}>{m}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="border-t border-slate-800 pt-4 space-y-3">
                        <p className="text-xs font-semibold text-slate-200">
                          Copyable LinkedIn People Searches
                        </p>
                        <div className="divide-y divide-slate-800">
                          {guide.booleanSearchStrings.map((bs) => {
                            const searchHref = `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(
                              bs.query
                            )}`;
                            return (
                              <div key={bs.label} className="py-3 first:pt-0 last:pb-0 space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-semibold text-slate-200">
                                    {bs.label}
                                  </span>
                                  <div className="flex items-center gap-3 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleCopyText(bs.label, bs.query)
                                      }
                                      className="text-xs text-teal-300 hover:text-teal-200 cursor-pointer whitespace-nowrap"
                                    >
                                      {copiedKey === bs.label ? 'Copied' : 'Copy Query'}
                                    </button>
                                    <a
                                      href={searchHref}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white whitespace-nowrap"
                                    >
                                      <span>Search</span>
                                      <ExternalLink
                                        className="w-3 h-3"
                                        aria-hidden="true"
                                      />
                                    </a>
                                  </div>
                                </div>
                                <p className="text-xs font-mono text-slate-300 break-words">
                                  {bs.query}
                                </p>
                                <p className="text-xs text-slate-400">
                                  {bs.whyItWorks}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </section>
                  );
                })}
              </div>

              {/* 4-Step Daily Cadence */}
              <section className="bg-[#1E293B] border border-slate-800 rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-800">
                  <h3 className="text-base font-bold text-slate-100">
                    Daily Low-Token Safe Cadence (15–20 Minutes / Day)
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-800">
                  {DAILY_LOW_TOKEN_CADENCE.map((item) => (
                    <div key={item.step} className="p-4 space-y-2">
                      <span className="text-xs font-mono text-teal-300 font-semibold">
                        Step {item.step}
                      </span>
                      <h4 className="text-sm font-semibold text-slate-100">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
