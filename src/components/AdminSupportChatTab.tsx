import React, { useCallback, useEffect, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import {
  Activity,
  BookOpen,
  CheckCircle2,
  Headphones,
  HelpCircle,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  Shield,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { authFetch, getActiveBearerToken } from '../lib/authClient';
import { LEAD_STATUS_OPTIONS, type LeadStatusType } from '../server/chat/chatTypes';

type SubTab =
  | 'overview'
  | 'conversations'
  | 'leads'
  | 'knowledge'
  | 'unanswered'
  | 'settings'
  | 'team';

interface AdminSupportChatTabProps {
  notify: (msg: string, kind?: 'success' | 'error' | 'info') => void;
  staffOnly?: boolean;
}

export const AdminSupportChatTab: React.FC<AdminSupportChatTabProps> = ({
  notify,
  staffOnly = false,
}) => {
  const [subTab, setSubTab] = useState<SubTab>(staffOnly ? 'conversations' : 'overview');
  const [loading, setLoading] = useState(false);

  // Overview
  const [overview, setOverview] = useState<any>(null);

  // Conversations
  const [conversations, setConversations] = useState<any[]>([]);
  const [convSearch, setConvSearch] = useState('');
  const [convStatus, setConvStatus] = useState('');
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<any>(null);
  const [replyText, setReplyText] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [internalNotesDraft, setInternalNotesDraft] = useState('');

  // Leads
  const [leads, setLeads] = useState<any[]>([]);
  const [leadSearch, setLeadSearch] = useState('');
  const [leadStatusFilter, setLeadStatusFilter] = useState('');
  const [selectedLead, setSelectedLead] = useState<any>(null);

  // Knowledge Base & Categories
  const [categories, setCategories] = useState<any[]>([]);
  const [kbEntries, setKbEntries] = useState<any[]>([]);
  const [kbSearch, setKbSearch] = useState('');
  const [kbCategoryFilter, setKbCategoryFilter] = useState('');
  const [kbForm, setKbForm] = useState({
    id: '',
    categoryId: '',
    primaryQuestion: '',
    alternativeQuestions: '',
    keywords: '',
    synonyms: '',
    approvedAnswer: '',
    priority: 85,
    confidenceThreshold: 0.56,
    isActive: true,
  });

  // Unanswered Queue
  const [unanswered, setUnanswered] = useState<any[]>([]);
  const [publishingItem, setPublishingItem] = useState<any>(null);
  const [publishForm, setPublishForm] = useState({
    categoryId: '',
    primaryQuestion: '',
    keywords: '',
    synonyms: '',
    approvedAnswer: '',
  });

  // Settings & Intents
  const [chatSettings, setChatSettings] = useState<any>(null);
  const [intents, setIntents] = useState<any[]>([]);
  const [newIntent, setNewIntent] = useState({
    intentName: '',
    description: '',
    keywords: '',
    synonyms: '',
    priority: 80,
  });

  // Team & Audit
  const [team, setTeam] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  const loadOverview = useCallback(async () => {
    const res = await authFetch('/api/admin/support-chat/overview');
    if (res.ok) setOverview(await res.json());
  }, []);

  const loadConversations = useCallback(async () => {
    const params = new URLSearchParams();
    if (convStatus) params.set('status', convStatus);
    if (convSearch.trim()) params.set('search', convSearch.trim());
    const res = await authFetch(`/api/admin/support-chat/conversations?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setConversations(data.conversations || []);
    }
  }, [convStatus, convSearch]);

  const loadConversationDetail = useCallback(async (id: string) => {
    const res = await authFetch(`/api/admin/support-chat/conversations/${id}`);
    if (res.ok) {
      const data = await res.json();
      setSelectedDetail(data);
      setInternalNotesDraft(data.conversation?.internalNotes || '');
    }
  }, []);

  const loadLeads = useCallback(async () => {
    const params = new URLSearchParams();
    if (leadStatusFilter) params.set('status', leadStatusFilter);
    if (leadSearch.trim()) params.set('search', leadSearch.trim());
    const res = await authFetch(`/api/admin/support-chat/leads?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setLeads(data.leads || []);
    }
  }, [leadStatusFilter, leadSearch]);

  const loadKnowledge = useCallback(async () => {
    if (staffOnly) return;
    const params = new URLSearchParams();
    if (kbCategoryFilter) params.set('categoryId', kbCategoryFilter);
    if (kbSearch.trim()) params.set('search', kbSearch.trim());
    const res = await authFetch(`/api/admin/support-chat/knowledge?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setKbEntries(data.entries || []);
      setCategories(data.categories || []);
      setKbForm((prev) => ({
        ...prev,
        categoryId: prev.categoryId || data.categories?.[0]?.id || '',
      }));
    }
  }, [kbCategoryFilter, kbSearch, staffOnly]);

  const loadUnanswered = useCallback(async () => {
    if (staffOnly) return;
    const res = await authFetch('/api/admin/support-chat/unanswered');
    if (res.ok) {
      const data = await res.json();
      setUnanswered(data.questions || []);
    }
  }, [staffOnly]);

  const loadSettingsAndIntents = useCallback(async () => {
    if (staffOnly) return;
    const [sRes, iRes] = await Promise.all([
      authFetch('/api/admin/support-chat/settings'),
      authFetch('/api/admin/support-chat/intents'),
    ]);
    if (sRes.ok) {
      const d = await sRes.json();
      setChatSettings(d.settings);
    }
    if (iRes.ok) {
      const d = await iRes.json();
      setIntents(d.intents || []);
    }
  }, [staffOnly]);

  const loadTeamAndAudit = useCallback(async () => {
    const tRes = await authFetch('/api/admin/support-chat/team');
    if (tRes.ok) {
      const d = await tRes.json();
      setTeam(d.team || []);
    }
    if (!staffOnly) {
      const aRes = await authFetch('/api/admin/support-chat/audit-logs');
      if (aRes.ok) {
        const d = await aRes.json();
        setAuditLogs(d.logs || []);
      }
    }
  }, [staffOnly]);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadOverview(),
        loadConversations(),
        loadLeads(),
        loadKnowledge(),
        loadUnanswered(),
        loadSettingsAndIntents(),
        loadTeamAndAudit(),
      ]);
      if (selectedConvId) await loadConversationDetail(selectedConvId);
    } finally {
      setLoading(false);
    }
  }, [
    loadOverview,
    loadConversations,
    loadLeads,
    loadKnowledge,
    loadUnanswered,
    loadSettingsAndIntents,
    loadTeamAndAudit,
    loadConversationDetail,
    selectedConvId,
  ]);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  // Real-time staff Socket.IO listener for incoming chats, leads, and handover notifications
  useEffect(() => {
    let active = true;
    let socket: Socket | null = null;

    const connect = async () => {
      const token = await getActiveBearerToken();
      if (!active || !token) return;
      socket = io({ auth: { token }, transports: ['websocket', 'polling'] });

      socket.on('support:notification', () => {
        void loadOverview();
        void loadConversations();
      });

      socket.on('support:lead', () => {
        void loadLeads();
        void loadOverview();
      });

      socket.on('support:conversation_updated', (conv: { id: string }) => {
        void loadConversations();
        if (selectedConvId && conv?.id === selectedConvId) {
          void loadConversationDetail(selectedConvId);
        }
      });

      socket.on('support:message', (msg: { conversationId: string }) => {
        if (selectedConvId && msg?.conversationId === selectedConvId) {
          void loadConversationDetail(selectedConvId);
        }
      });

      socket.on('support:unanswered', () => {
        void loadUnanswered();
        void loadOverview();
      });
    };

    void connect();
    return () => {
      active = false;
      socket?.disconnect();
    };
  }, [selectedConvId, loadOverview, loadConversations, loadConversationDetail, loadLeads, loadUnanswered]);

  const handleSelectConversation = async (id: string) => {
    setSelectedConvId(id);
    await loadConversationDetail(id);
  };

  const handleTakeover = async () => {
    if (!selectedConvId) return;
    const res = await authFetch(`/api/admin/support-chat/conversations/${selectedConvId}/takeover`, {
      method: 'POST',
    });
    if (res.ok) {
      notify('Chat taken over. Automated assistant paused for this conversation.', 'success');
      await loadConversationDetail(selectedConvId);
      await loadConversations();
    } else {
      notify('Could not take over conversation.', 'error');
    }
  };

  const handleRelease = async () => {
    if (!selectedConvId) return;
    const res = await authFetch(`/api/admin/support-chat/conversations/${selectedConvId}/release`, {
      method: 'POST',
    });
    if (res.ok) {
      notify('Conversation released back to automated assistant.', 'info');
      await loadConversationDetail(selectedConvId);
      await loadConversations();
    } else {
      notify('Could not release conversation.', 'error');
    }
  };

  const handleAssignAgent = async (agentId: string) => {
    if (!selectedConvId) return;
    const res = await authFetch(`/api/admin/support-chat/conversations/${selectedConvId}/assign`, {
      method: 'POST',
      body: JSON.stringify({ assignedAgentId: agentId || null }),
    });
    if (res.ok) {
      notify('Assigned agent updated.', 'success');
      await loadConversationDetail(selectedConvId);
      await loadConversations();
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConvId || !replyText.trim()) return;
    const res = await authFetch(`/api/admin/support-chat/conversations/${selectedConvId}/reply`, {
      method: 'POST',
      body: JSON.stringify({ text: replyText.trim(), isInternalNote }),
    });
    if (res.ok) {
      setReplyText('');
      notify(isInternalNote ? 'Internal note saved.' : 'Reply sent to customer.', 'success');
      await loadConversationDetail(selectedConvId);
      await loadConversations();
    } else {
      notify('Failed to send reply.', 'error');
    }
  };

  const handleConvStatusUpdate = async (status: string) => {
    if (!selectedConvId) return;
    const res = await authFetch(`/api/admin/support-chat/conversations/${selectedConvId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, internalNotes: internalNotesDraft }),
    });
    if (res.ok) {
      notify('Conversation updated.', 'success');
      await loadConversationDetail(selectedConvId);
      await loadConversations();
    }
  };

  const handleUpdateLeadStatus = async (leadId: string, patch: Record<string, unknown>) => {
    const res = await authFetch(`/api/admin/support-chat/leads/${leadId}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = await res.json();
      setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, ...data.lead } : l)));
      if (selectedLead?.id === leadId) {
        setSelectedLead((prev: any) => (prev ? { ...prev, ...data.lead } : prev));
      }
      notify('Lead updated.', 'success');
    } else {
      notify('Failed to update lead.', 'error');
    }
  };

  const handleSaveKbEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      categoryId: kbForm.categoryId,
      primaryQuestion: kbForm.primaryQuestion.trim(),
      alternativeQuestions: kbForm.alternativeQuestions
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      keywords: kbForm.keywords
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      synonyms: kbForm.synonyms
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      approvedAnswer: kbForm.approvedAnswer.trim(),
      priority: Number(kbForm.priority) || 80,
      confidenceThreshold: Number(kbForm.confidenceThreshold) || 0.56,
      isActive: kbForm.isActive,
    };

    const url = kbForm.id
      ? `/api/admin/support-chat/knowledge/${kbForm.id}`
      : '/api/admin/support-chat/knowledge';
    const method = kbForm.id ? 'PATCH' : 'POST';

    const res = await authFetch(url, { method, body: JSON.stringify(payload) });
    if (res.ok) {
      notify(kbForm.id ? 'Knowledge entry updated.' : 'Knowledge entry added.', 'success');
      setKbForm({
        id: '',
        categoryId: categories[0]?.id || '',
        primaryQuestion: '',
        alternativeQuestions: '',
        keywords: '',
        synonyms: '',
        approvedAnswer: '',
        priority: 85,
        confidenceThreshold: 0.56,
        isActive: true,
      });
      await loadKnowledge();
    } else {
      const err = await res.json().catch(() => ({}));
      notify(err.error || 'Could not save knowledge entry.', 'error');
    }
  };

  const handleDeleteKbEntry = async (id: string) => {
    const res = await authFetch(`/api/admin/support-chat/knowledge/${id}`, { method: 'DELETE' });
    if (res.ok) {
      notify('Knowledge entry deleted.', 'info');
      await loadKnowledge();
    }
  };

  const handlePublishUnanswered = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!publishingItem) return;
    const res = await authFetch(`/api/admin/support-chat/unanswered/${publishingItem.id}/publish`, {
      method: 'POST',
      body: JSON.stringify({
        categoryId: publishForm.categoryId || categories[0]?.id,
        primaryQuestion: publishForm.primaryQuestion.trim() || publishingItem.questionText,
        keywords: publishForm.keywords
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        synonyms: publishForm.synonyms
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        approvedAnswer: publishForm.approvedAnswer.trim(),
      }),
    });
    if (res.ok) {
      notify('Published to Knowledge Base! Assistant will answer this automatically now.', 'success');
      setPublishingItem(null);
      await Promise.all([loadUnanswered(), loadKnowledge(), loadOverview()]);
    } else {
      notify('Could not publish answer.', 'error');
    }
  };

  const handleDismissUnanswered = async (id: string) => {
    const res = await authFetch(`/api/admin/support-chat/unanswered/${id}/dismiss`, {
      method: 'PATCH',
    });
    if (res.ok) {
      notify('Question dismissed.', 'info');
      await loadUnanswered();
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatSettings) return;
    const res = await authFetch('/api/admin/support-chat/settings', {
      method: 'PATCH',
      body: JSON.stringify(chatSettings),
    });
    if (res.ok) {
      const data = await res.json();
      setChatSettings(data.settings);
      notify('Support chat settings saved & broadcast live.', 'success');
    } else {
      notify('Failed to save chat settings.', 'error');
    }
  };

  const handleCreateIntent = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/support-chat/intents', {
      method: 'POST',
      body: JSON.stringify({
        intentName: newIntent.intentName,
        description: newIntent.description,
        keywords: newIntent.keywords.split(',').map((s) => s.trim()).filter(Boolean),
        synonyms: newIntent.synonyms.split(',').map((s) => s.trim()).filter(Boolean),
        priority: Number(newIntent.priority) || 80,
      }),
    });
    if (res.ok) {
      setNewIntent({ intentName: '', description: '', keywords: '', synonyms: '', priority: 80 });
      notify('Intent added.', 'success');
      await loadSettingsAndIntents();
    }
  };

  const handleToggleAgentAvailability = async (uid: string, currentVal: boolean) => {
    const res = await authFetch(`/api/admin/support-chat/team/${uid}`, {
      method: 'PATCH',
      body: JSON.stringify({ isAvailableForChat: !currentVal }),
    });
    if (res.ok) {
      notify('Agent chat availability updated.', 'success');
      await loadTeamAndAudit();
    }
  };

  const kpis = overview?.kpis;
  const subTabs: Array<{ id: SubTab; label: string; icon: React.FC<{ className?: string }> }> =
    staffOnly
      ? [
          { id: 'conversations', label: `Live Chats (${conversations.length})`, icon: MessageSquare },
          { id: 'leads', label: `Leads (${leads.length})`, icon: Users },
        ]
      : [
          { id: 'overview', label: 'Overview & Alerts', icon: Activity },
          { id: 'conversations', label: `Conversations (${conversations.length})`, icon: MessageSquare },
          { id: 'leads', label: `Leads & Birth Details (${leads.length})`, icon: Users },
          { id: 'knowledge', label: `Knowledge Base (${kbEntries.length})`, icon: BookOpen },
          {
            id: 'unanswered',
            label: `Unanswered (${unanswered.filter((u) => u.reviewStatus === 'pending').length})`,
            icon: HelpCircle,
          },
          { id: 'settings', label: 'Settings & Intents', icon: Settings },
          { id: 'team', label: 'Team & Audit', icon: Shield },
        ];

  return (
    <div className="space-y-6">
      {/* Sub-header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#641E16]">
            {staffOnly
              ? 'Customer Support & Lead Inbox'
              : 'Astrology Support Chat, Automation & Lead CRM'}
          </h2>
          <p className="text-xs text-[#6B5E54]">
            Zero-AI rule-based assistant · Real-time human takeover · Dynamic PostgreSQL Knowledge Base
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refreshAll()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#D4C3A8] text-xs font-semibold text-[#641E16] hover:border-[#641E16]"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Chat Data</span>
        </button>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {subTabs.map((item) => {
          const Icon = item.icon;
          const active = subTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubTab(item.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#D35400] text-white'
                  : 'bg-white border border-[#E5D5B8] text-[#4B3F36] hover:border-[#D35400]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. OVERVIEW */}
      {subTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              ['Total Conversations', String(kpis?.totalConversations ?? 0)],
              ['Waiting Human Handover', String(kpis?.waitingHumanCount ?? 0)],
              ['Human Active Chats', String(kpis?.humanAssignedCount ?? 0)],
              ['Captured Chat Leads', `${kpis?.totalLeads ?? 0} (${kpis?.newLeadsCount ?? 0} New)`],
              ['Consultation Requests', String(kpis?.consultationRequestsCount ?? 0)],
              ['Pending Unanswered', String(kpis?.pendingUnansweredCount ?? 0)],
              ['KB Categories / Entries', `${kpis?.kbCategoriesCount ?? 23} / ${kpis?.kbEntriesCount ?? 0}`],
              ['Active Auto Chats', String(kpis?.activeConversations ?? 0)],
            ].map(([label, value]) => (
              <div key={label} className="bg-white border border-[#E5D5B8] rounded-xl p-4">
                <div className="text-xs text-[#6B5E54]">{label}</div>
                <div className="font-mono text-2xl font-bold text-[#641E16] mt-1 tabular-nums">
                  {value}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-3">
              <h3 className="font-display text-xl font-bold text-[#641E16]">Top Customer Topics</h3>
              {(overview?.topTopics || []).length === 0 ? (
                <p className="text-xs text-[#6B5E54]">Topic distribution appears as visitors chat.</p>
              ) : (
                <div className="space-y-2">
                  {(overview.topTopics || []).map((t: any) => (
                    <div
                      key={t.topic}
                      className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-[#FFF9EF] border border-[#EFE3CE]"
                    >
                      <span className="font-medium text-[#3B2314]">{t.topic}</span>
                      <span className="font-mono font-bold text-[#D35400]">{t.count} chats</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-3">
              <h3 className="font-display text-xl font-bold text-[#641E16]">Recent Team Alerts</h3>
              {(overview?.recentNotifications || []).length === 0 ? (
                <p className="text-xs text-[#6B5E54]">No leads or human handover notifications yet.</p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {(overview.recentNotifications || []).map((n: any) => (
                    <div
                      key={n.id}
                      className="p-2.5 rounded-lg border border-[#EFE3CE] bg-[#FFFDF9] text-xs flex items-start justify-between gap-2"
                    >
                      <div>
                        <span className="font-semibold text-[#641E16] uppercase">
                          {n.notificationType.replace(/_/g, ' ')}
                        </span>
                        <div className="text-[#4B3F36] mt-0.5">
                          {n.payload?.referenceNumber ? `Ref: ${n.payload.referenceNumber} · ` : ''}
                          {n.payload?.fullName || n.payload?.reason || 'Support Alert'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSubTab('conversations');
                          void handleSelectConversation(n.conversationId);
                        }}
                        className="px-2 py-1 rounded bg-[#FFF4E5] text-[#9A3412] font-semibold shrink-0"
                      >
                        Open
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. CONVERSATIONS & LIVE HANDOVER */}
      {subTab === 'conversations' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Conversations List */}
          <div className="lg:col-span-5 bg-white border border-[#E5D5B8] rounded-2xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-[#8B7867] absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={convSearch}
                  onChange={(e) => setConvSearch(e.target.value)}
                  placeholder="Search name, phone, ref, topic..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs border border-[#D4C3A8] rounded-lg"
                />
              </div>
              <select
                value={convStatus}
                onChange={(e) => setConvStatus(e.target.value)}
                className="px-2.5 py-1.5 text-xs border border-[#D4C3A8] rounded-lg bg-white"
              >
                <option value="">All Statuses</option>
                <option value="active">Active (Auto)</option>
                <option value="waiting_human">Waiting Human</option>
                <option value="human_assigned">Human Assigned</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <div className="space-y-2 max-h-[540px] overflow-y-auto">
              {conversations.length === 0 ? (
                <p className="text-xs text-[#6B5E54] py-6 text-center">No matching conversations.</p>
              ) : (
                conversations.map((c) => {
                  const selected = selectedConvId === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => void handleSelectConversation(c.id)}
                      className={`w-full text-left p-3 rounded-xl border transition-colors space-y-1 ${
                        selected
                          ? 'bg-[#FFF4E5] border-[#D35400]'
                          : 'bg-[#FFFDF9] border-[#EFE3CE] hover:border-[#D4C3A8]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#641E16] truncate">
                          {c.leadSummary?.fullName ||
                            c.contextData?.collectedDetails?.fullName ||
                            `Visitor ${c.visitorId.slice(0, 8)}`}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                            c.status === 'waiting_human'
                              ? 'bg-amber-100 text-amber-800'
                              : c.status === 'human_assigned'
                              ? 'bg-teal-100 text-teal-800'
                              : 'bg-[#F5EBDC] text-[#5C4A3B]'
                          }`}
                        >
                          {c.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#8B7867] truncate">
                        {c.currentTopic || 'General Support'} · {c.messageCount} msgs
                        {c.leadSummary ? ` · ${c.leadSummary.referenceNumber}` : ''}
                      </div>
                      <div className="text-xs text-[#4B3F36] truncate">{c.lastMessagePreview}</div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right: Conversation Thread + Takeover Controls */}
          <div className="lg:col-span-7 bg-white border border-[#E5D5B8] rounded-2xl p-4 flex flex-col min-h-[560px]">
            {!selectedDetail?.conversation ? (
              <div className="flex-1 flex items-center justify-center text-xs text-[#6B5E54]">
                Select a conversation on the left to inspect messages, take over chat, or review captured leads.
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E8DAC3]">
                  <div>
                    <div className="text-sm font-bold text-[#641E16]">
                      {selectedDetail.lead?.fullName ||
                        selectedDetail.conversation.contextData?.collectedDetails?.fullName ||
                        'Visitor Thread'}
                    </div>
                    <div className="text-[11px] text-[#6B5E54]">
                      Status: <strong>{selectedDetail.conversation.status}</strong> · Automation:{' '}
                      <strong>
                        {selectedDetail.conversation.automationEnabled ? 'ON' : 'PAUSED (Human)'}
                      </strong>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {selectedDetail.conversation.automationEnabled ? (
                      <button
                        type="button"
                        onClick={handleTakeover}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#641E16] text-white text-xs font-semibold"
                      >
                        <Headphones className="w-3.5 h-3.5" />
                        <span>Takeover Chat</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleRelease}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F766E] text-white text-xs font-semibold"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Release to Bot</span>
                      </button>
                    )}

                    <select
                      value={selectedDetail.conversation.assignedAgentId || ''}
                      onChange={(e) => void handleAssignAgent(e.target.value)}
                      className="px-2 py-1.5 rounded-lg border border-[#D4C3A8] text-xs bg-white"
                    >
                      <option value="">Assign Agent...</option>
                      {team.map((t) => (
                        <option key={t.uid} value={t.uid}>
                          {t.name} ({t.role})
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => void handleConvStatusUpdate('resolved')}
                      className="px-2.5 py-1.5 rounded-lg border border-[#86EFAC] bg-[#F0FDF4] text-[#15803D] text-xs font-semibold"
                    >
                      Mark Resolved
                    </button>
                  </div>
                </div>

                {/* Linked Lead Summary strip */}
                {selectedDetail.lead && (
                  <div className="mt-2 p-2.5 rounded-xl bg-[#FFF9EF] border border-[#E5D5B8] text-xs flex flex-wrap gap-x-4 gap-y-1">
                    <span>
                      <strong>Ref:</strong> {selectedDetail.lead.referenceNumber}
                    </span>
                    <span>
                      <strong>Phone:</strong> {selectedDetail.lead.phone}
                    </span>
                    <span>
                      <strong>Service:</strong> {selectedDetail.lead.serviceInterest}
                    </span>
                    <span>
                      <strong>Status:</strong> {selectedDetail.lead.leadStatus}
                    </span>
                  </div>
                )}

                {/* Messages */}
                <div className="flex-1 overflow-y-auto my-3 space-y-2.5 max-h-[340px] pr-1">
                  {(selectedDetail.messages || []).map((m: any) => {
                    const isVisitor = m.senderType === 'visitor';
                    const isNote = m.messageType === 'internal_note';
                    return (
                      <div
                        key={m.id}
                        className={`p-2.5 rounded-xl text-xs whitespace-pre-line ${
                          isNote
                            ? 'bg-amber-50 border border-amber-300 text-amber-950'
                            : isVisitor
                            ? 'bg-[#FAF1E2] border border-[#E5D5B8] text-[#29231F]'
                            : m.senderType === 'agent'
                            ? 'bg-teal-50 border border-teal-200 text-teal-950'
                            : 'bg-white border border-[#E8DAC3] text-[#4B3F36]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] font-semibold uppercase mb-1 opacity-75">
                          <span>
                            {isNote
                              ? `Internal Note (${m.metadata?.senderName || 'Staff'})`
                              : m.senderType === 'agent'
                              ? `Human Agent (${m.metadata?.senderName || 'Staff'})`
                              : m.senderType}
                          </span>
                          <span>{new Date(m.createdAt).toLocaleString()}</span>
                        </div>
                        <div>{m.messageText}</div>
                      </div>
                    );
                  })}
                </div>

                {/* Reply / Note Composer */}
                <form onSubmit={handleSendReply} className="space-y-2 pt-2 border-t border-[#E8DAC3]">
                  <div className="flex items-center justify-between text-xs">
                    <label className="inline-flex items-center gap-1.5 font-medium text-[#5C4A3B]">
                      <input
                        type="checkbox"
                        checked={isInternalNote}
                        onChange={(e) => setIsInternalNote(e.target.checked)}
                      />
                      <span>Save as Private Internal Note (hidden from customer)</span>
                    </label>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={
                        isInternalNote
                          ? 'Write private internal staff note...'
                          : 'Write live human reply to visitor...'
                      }
                      className="flex-1 px-3 py-2 text-xs border border-[#D4C3A8] rounded-lg"
                    />
                    <button
                      type="submit"
                      className={`px-4 py-2 rounded-lg text-xs font-semibold text-white inline-flex items-center gap-1.5 ${
                        isInternalNote ? 'bg-amber-700' : 'bg-[#D35400] hover:bg-[#641E16]'
                      }`}
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isInternalNote ? 'Add Note' : 'Send Reply'}</span>
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* 3. LEADS & BIRTH DETAILS */}
      {subTab === 'leads' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 bg-white border border-[#E5D5B8] rounded-xl p-3">
            <input
              type="text"
              value={leadSearch}
              onChange={(e) => setLeadSearch(e.target.value)}
              placeholder="Search lead by name, phone, email, ref ID, service..."
              className="flex-1 min-w-[200px] px-3 py-1.5 text-xs border border-[#D4C3A8] rounded-lg"
            />
            <select
              value={leadStatusFilter}
              onChange={(e) => setLeadStatusFilter(e.target.value)}
              className="px-3 py-1.5 text-xs border border-[#D4C3A8] rounded-lg bg-white"
            >
              <option value="">All Lead Statuses</option>
              {LEAD_STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white border border-[#E5D5B8] rounded-2xl overflow-x-auto">
            <table className="w-full min-w-[780px] text-xs">
              <thead>
                <tr className="border-b border-[#E8DAC3] text-left text-[#6B5E54] bg-[#FFFDF9]">
                  <th className="py-2.5 px-3">Ref #</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Service & Method</th>
                  <th className="py-2.5 px-3">Birth Details (Consent)</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {leads.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#6B5E54]">
                      No leads captured yet.
                    </td>
                  </tr>
                ) : (
                  leads.map((l) => (
                    <tr key={l.id} className="border-b border-[#F5EBDC] last:border-none">
                      <td className="py-2.5 px-3 font-mono font-semibold text-[#641E16]">
                        {l.referenceNumber}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-[#29231F]">{l.fullName}</div>
                        <div className="text-[#6B5E54]">
                          {l.phone} {l.email ? `· ${l.email}` : ''}
                        </div>
                        <div className="text-[11px] text-[#8B7867]">
                          {[l.city, l.country].filter(Boolean).join(', ')}
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-[#641E16]">{l.serviceInterest}</div>
                        <div className="text-[#6B5E54]">
                          {l.preferredContactMethod}
                          {l.preferredContactTime ? ` · ${l.preferredContactTime}` : ''}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-[#4B3F36]">
                        {l.birthDetails ? (
                          <div>
                            <div>
                              {l.birthDetails.dateOfBirth || '—'} · {l.birthDetails.timeOfBirth || '—'}
                            </div>
                            <div className="text-[11px] text-[#8B7867]">
                              {l.birthDetails.placeOfBirth || '—'}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[#8B7867]">None provided</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <select
                          value={l.leadStatus}
                          onChange={(e) =>
                            void handleUpdateLeadStatus(l.id, {
                              leadStatus: e.target.value as LeadStatusType,
                            })
                          }
                          className="px-2 py-1 rounded border border-[#D4C3A8] bg-white text-xs font-medium"
                        >
                          {LEAD_STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5 px-3">
                        <button
                          type="button"
                          onClick={() => {
                            setSubTab('conversations');
                            void handleSelectConversation(l.conversationId);
                          }}
                          className="px-2.5 py-1 rounded bg-[#FFF4E5] text-[#9A3412] font-semibold"
                        >
                          View Chat
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. KNOWLEDGE BASE & 23 CATEGORIES */}
      {subTab === 'knowledge' && !staffOnly && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-3 h-fit">
            <h3 className="font-display text-xl font-bold text-[#641E16]">
              {kbForm.id ? 'Edit Knowledge Entry' : 'Add Knowledge Base Entry'}
            </h3>
            <form onSubmit={handleSaveKbEntry} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-[#5C4A3B]">Category</label>
                <select
                  required
                  value={kbForm.categoryId}
                  onChange={(e) => setKbForm((p) => ({ ...p, categoryId: e.target.value }))}
                  className="w-full mt-1 px-3 py-2 border border-[#D4C3A8] rounded-lg bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold text-[#5C4A3B]">Primary Question</label>
                <input
                  required
                  type="text"
                  value={kbForm.primaryQuestion}
                  onChange={(e) => setKbForm((p) => ({ ...p, primaryQuestion: e.target.value }))}
                  className="w-full mt-1 px-3 py-2 border border-[#D4C3A8] rounded-lg"
                />
              </div>
              <div>
                <label className="font-semibold text-[#5C4A3B]">
                  Alternative Questions (one per line)
                </label>
                <textarea
                  rows={2}
                  value={kbForm.alternativeQuestions}
                  onChange={(e) =>
                    setKbForm((p) => ({ ...p, alternativeQuestions: e.target.value }))
                  }
                  className="w-full mt-1 px-3 py-2 border border-[#D4C3A8] rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-[#5C4A3B]">Keywords (comma-sep)</label>
                  <input
                    type="text"
                    value={kbForm.keywords}
                    onChange={(e) => setKbForm((p) => ({ ...p, keywords: e.target.value }))}
                    className="w-full mt-1 px-3 py-2 border border-[#D4C3A8] rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#5C4A3B]">Synonyms (comma-sep)</label>
                  <input
                    type="text"
                    value={kbForm.synonyms}
                    onChange={(e) => setKbForm((p) => ({ ...p, synonyms: e.target.value }))}
                    className="w-full mt-1 px-3 py-2 border border-[#D4C3A8] rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-[#5C4A3B]">Approved Assistant Answer</label>
                <textarea
                  required
                  rows={4}
                  value={kbForm.approvedAnswer}
                  onChange={(e) => setKbForm((p) => ({ ...p, approvedAnswer: e.target.value }))}
                  className="w-full mt-1 px-3 py-2 border border-[#D4C3A8] rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-[#5C4A3B]">Priority (1-100)</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={kbForm.priority}
                    onChange={(e) => setKbForm((p) => ({ ...p, priority: Number(e.target.value) }))}
                    className="w-full mt-1 px-3 py-2 border border-[#D4C3A8] rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#5C4A3B]">Min Confidence</label>
                  <input
                    type="number"
                    step="0.05"
                    min={0.2}
                    max={0.95}
                    value={kbForm.confidenceThreshold}
                    onChange={(e) =>
                      setKbForm((p) => ({ ...p, confidenceThreshold: Number(e.target.value) }))
                    }
                    className="w-full mt-1 px-3 py-2 border border-[#D4C3A8] rounded-lg"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#641E16] text-white font-semibold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{kbForm.id ? 'Save Changes' : 'Add Entry'}</span>
                </button>
                {kbForm.id && (
                  <button
                    type="button"
                    onClick={() =>
                      setKbForm({
                        id: '',
                        categoryId: categories[0]?.id || '',
                        primaryQuestion: '',
                        alternativeQuestions: '',
                        keywords: '',
                        synonyms: '',
                        approvedAnswer: '',
                        priority: 85,
                        confidenceThreshold: 0.56,
                        isActive: true,
                      })
                    }
                    className="px-3 py-2 rounded-lg border border-[#D4C3A8]"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={kbSearch}
                onChange={(e) => setKbSearch(e.target.value)}
                placeholder="Search questions, answers, keywords..."
                className="flex-1 px-3 py-1.5 text-xs border border-[#D4C3A8] rounded-lg"
              />
              <select
                value={kbCategoryFilter}
                onChange={(e) => setKbCategoryFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs border border-[#D4C3A8] rounded-lg bg-white"
              >
                <option value="">All {categories.length} Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5 max-h-[620px] overflow-y-auto">
              {kbEntries.map((entry) => {
                const catName =
                  categories.find((c) => c.id === entry.categoryId)?.name || 'General';
                return (
                  <div
                    key={entry.id}
                    className="p-3.5 rounded-xl border border-[#EFE3CE] bg-[#FFFDF9] space-y-1.5 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-[#D35400]">
                          {catName} · Priority {entry.priority}
                        </span>
                        <div className="font-semibold text-[#641E16] text-sm">
                          {entry.primaryQuestion}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setKbForm({
                              id: entry.id,
                              categoryId: entry.categoryId,
                              primaryQuestion: entry.primaryQuestion,
                              alternativeQuestions: (entry.alternativeQuestions || []).join('\n'),
                              keywords: (entry.keywords || []).join(', '),
                              synonyms: (entry.synonyms || []).join(', '),
                              approvedAnswer: entry.approvedAnswer,
                              priority: entry.priority,
                              confidenceThreshold: entry.confidenceThreshold,
                              isActive: entry.isActive,
                            })
                          }
                          className="px-2 py-1 rounded border border-[#D4C3A8] bg-white font-semibold text-[#641E16]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteKbEntry(entry.id)}
                          className="p-1.5 rounded text-red-700 hover:bg-red-50"
                          aria-label="Delete KB entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-[#4B3F36] whitespace-pre-line">{entry.approvedAnswer}</p>
                    <div className="text-[11px] text-[#8B7867]">
                      Keywords: {(entry.keywords || []).join(', ')}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 5. UNANSWERED QUESTIONS QUEUE */}
      {subTab === 'unanswered' && !staffOnly && (
        <div className="space-y-4">
          {publishingItem && (
            <form
              onSubmit={handlePublishUnanswered}
              className="bg-[#FFF4E5] border border-[#D35400] rounded-2xl p-5 space-y-3 text-xs"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-[#641E16]">
                  Publish Answer to Knowledge Base
                </h3>
                <button
                  type="button"
                  onClick={() => setPublishingItem(null)}
                  className="text-[#641E16] font-semibold"
                >
                  Close
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold">Category</label>
                  <select
                    value={publishForm.categoryId || categories[0]?.id || ''}
                    onChange={(e) => setPublishForm((p) => ({ ...p, categoryId: e.target.value }))}
                    className="w-full mt-1 px-3 py-2 border border-[#D4C3A8] rounded-lg bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold">Primary Question</label>
                  <input
                    required
                    type="text"
                    value={publishForm.primaryQuestion}
                    onChange={(e) =>
                      setPublishForm((p) => ({ ...p, primaryQuestion: e.target.value }))
                    }
                    className="w-full mt-1 px-3 py-2 border border-[#D4C3A8] rounded-lg bg-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold">Keywords (comma-separated)</label>
                  <input
                    type="text"
                    value={publishForm.keywords}
                    onChange={(e) => setPublishForm((p) => ({ ...p, keywords: e.target.value }))}
                    className="w-full mt-1 px-3 py-2 border border-[#D4C3A8] rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="font-semibold">Synonyms (comma-separated)</label>
                  <input
                    type="text"
                    value={publishForm.synonyms}
                    onChange={(e) => setPublishForm((p) => ({ ...p, synonyms: e.target.value }))}
                    className="w-full mt-1 px-3 py-2 border border-[#D4C3A8] rounded-lg bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold">Approved Answer</label>
                <textarea
                  required
                  rows={3}
                  value={publishForm.approvedAnswer}
                  onChange={(e) =>
                    setPublishForm((p) => ({ ...p, approvedAnswer: e.target.value }))
                  }
                  className="w-full mt-1 px-3 py-2 border border-[#D4C3A8] rounded-lg bg-white"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#641E16] text-white font-semibold inline-flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Publish & Activate Immediately</span>
              </button>
            </form>
          )}

          <div className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-xl font-bold text-[#641E16]">
              Unanswered Visitor Queries Queue
            </h3>
            {unanswered.length === 0 ? (
              <p className="text-xs text-[#6B5E54]">
                No unanswered visitor queries recorded. Low-confidence questions automatically appear here.
              </p>
            ) : (
              <div className="space-y-2.5">
                {unanswered.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl border border-[#EFE3CE] bg-[#FFFDF9] flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="font-semibold text-[#641E16]">{item.questionText}</div>
                      <div className="text-[11px] text-[#8B7867]">
                        Status: <strong className="uppercase">{item.reviewStatus}</strong> ·{' '}
                        {new Date(item.createdAt).toLocaleString()}
                      </div>
                    </div>
                    {item.reviewStatus === 'pending' && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setPublishingItem(item);
                            setPublishForm({
                              categoryId: categories[0]?.id || '',
                              primaryQuestion: item.questionText,
                              keywords: item.questionText
                                .toLowerCase()
                                .split(/\s+/)
                                .filter((w: string) => w.length >= 4)
                                .slice(0, 6)
                                .join(', '),
                              synonyms: '',
                              approvedAnswer: '',
                            });
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#D35400] text-white font-semibold"
                        >
                          Publish to KB
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDismissUnanswered(item.id)}
                          className="px-2.5 py-1.5 rounded-lg border border-[#D4C3A8] text-[#5C4A3B]"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 6. SETTINGS & INTENTS */}
      {subTab === 'settings' && !staffOnly && chatSettings && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveSettings}
            className="lg:col-span-7 bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-3 text-xs"
          >
            <h3 className="font-display text-xl font-bold text-[#641E16]">
              Support Assistant Settings
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold">Assistant Display Name</label>
                <input
                  type="text"
                  value={chatSettings.assistantName || ''}
                  onChange={(e) =>
                    setChatSettings((p: any) => ({ ...p, assistantName: e.target.value }))
                  }
                  className="w-full mt-1 px-3 py-2 border border-[#D4C3A8] rounded-lg"
                />
              </div>
              <div>
                <label className="font-semibold">Business Hours</label>
                <input
                  type="text"
                  value={chatSettings.businessHours || ''}
                  onChange={(e) =>
                    setChatSettings((p: any) => ({ ...p, businessHours: e.target.value }))
                  }
                  className="w-full mt-1 px-3 py-2 border border-[#D4C3A8] rounded-lg"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 font-semibold text-[#641E16]">
              <input
                type="checkbox"
                checked={Boolean(chatSettings.isSupportOnline)}
                onChange={(e) =>
                  setChatSettings((p: any) => ({ ...p, isSupportOnline: e.target.checked }))
                }
              />
              <span>Support Team Online Status (shown live to customers)</span>
            </label>

            <div>
              <label className="font-semibold">Welcome Greeting Message</label>
              <textarea
                rows={4}
                value={chatSettings.welcomeMessage || ''}
                onChange={(e) =>
                  setChatSettings((p: any) => ({ ...p, welcomeMessage: e.target.value }))
                }
                className="w-full mt-1 px-3 py-2 border border-[#D4C3A8] rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold">High Confidence Threshold</label>
                <input
                  type="number"
                  step="0.02"
                  min={0.4}
                  max={0.95}
                  value={chatSettings.highConfidenceThreshold ?? 0.68}
                  onChange={(e) =>
                    setChatSettings((p: any) => ({
                      ...p,
                      highConfidenceThreshold: Number(e.target.value),
                    }))
                  }
                  className="w-full mt-1 px-3 py-2 border border-[#D4C3A8] rounded-lg"
                />
              </div>
              <div>
                <label className="font-semibold">Medium Clarification Threshold</label>
                <input
                  type="number"
                  step="0.02"
                  min={0.2}
                  max={0.85}
                  value={chatSettings.mediumConfidenceThreshold ?? 0.42}
                  onChange={(e) =>
                    setChatSettings((p: any) => ({
                      ...p,
                      mediumConfidenceThreshold: Number(e.target.value),
                    }))
                  }
                  className="w-full mt-1 px-3 py-2 border border-[#D4C3A8] rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold">Fallback Response (Low Confidence)</label>
              <textarea
                rows={2}
                value={chatSettings.fallbackResponse || ''}
                onChange={(e) =>
                  setChatSettings((p: any) => ({ ...p, fallbackResponse: e.target.value }))
                }
                className="w-full mt-1 px-3 py-2 border border-[#D4C3A8] rounded-lg"
              />
            </div>

            <div>
              <label className="font-semibold">Human Handover Wait Message</label>
              <textarea
                rows={2}
                value={chatSettings.handoverWaitMessage || ''}
                onChange={(e) =>
                  setChatSettings((p: any) => ({ ...p, handoverWaitMessage: e.target.value }))
                }
                className="w-full mt-1 px-3 py-2 border border-[#D4C3A8] rounded-lg"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#641E16] text-white font-semibold"
            >
              Save Support Chat Settings
            </button>
          </form>

          <div className="lg:col-span-5 bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-4 text-xs">
            <h3 className="font-display text-xl font-bold text-[#641E16]">
              NLP Intents ({intents.length})
            </h3>
            <form onSubmit={handleCreateIntent} className="space-y-2 p-3 rounded-xl bg-[#FFF9EF] border border-[#EFE3CE]">
              <div className="font-semibold text-[#641E16]">Add Custom Intent</div>
              <input
                required
                type="text"
                placeholder="Intent name (e.g., muhurat_enquiry)"
                value={newIntent.intentName}
                onChange={(e) => setNewIntent((p) => ({ ...p, intentName: e.target.value }))}
                className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded bg-white"
              />
              <input
                required
                type="text"
                placeholder="Keywords (comma-separated)"
                value={newIntent.keywords}
                onChange={(e) => setNewIntent((p) => ({ ...p, keywords: e.target.value }))}
                className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded bg-white"
              />
              <input
                type="text"
                placeholder="Synonyms (comma-separated)"
                value={newIntent.synonyms}
                onChange={(e) => setNewIntent((p) => ({ ...p, synonyms: e.target.value }))}
                className="w-full px-2.5 py-1.5 border border-[#D4C3A8] rounded bg-white"
              />
              <button type="submit" className="px-3 py-1.5 rounded bg-[#D35400] text-white font-semibold">
                Add Intent
              </button>
            </form>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {intents.map((i) => (
                <div key={i.id} className="p-2.5 rounded-lg border border-[#EFE3CE]">
                  <div className="font-mono font-bold text-[#641E16]">{i.intentName}</div>
                  <div className="text-[11px] text-[#6B5E54] mt-0.5">
                    Keywords: {(i.keywords || []).slice(0, 6).join(', ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 7. TEAM WORKLOAD & AUDIT LOGS */}
      {subTab === 'team' && !staffOnly && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-xl font-bold text-[#641E16]">
              Support Team & Agent Workload
            </h3>
            <div className="space-y-2.5">
              {team.map((member) => (
                <div
                  key={member.uid}
                  className="p-3 rounded-xl border border-[#EFE3CE] flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-semibold text-[#641E16]">
                      {member.name} ({member.role})
                    </div>
                    <div className="text-[#6B5E54]">
                      Active Chats: {member.activeAssignedChats}/{member.maxActiveChats} · Open
                      Leads: {member.openAssignedLeads}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void handleToggleAgentAvailability(member.uid, member.isAvailableForChat)
                    }
                    className={`px-3 py-1.5 rounded-lg font-semibold ${
                      member.isAvailableForChat
                        ? 'bg-[#E9F7EF] text-[#1E6B3A]'
                        : 'bg-[#F5EBDC] text-[#5C4A3B]'
                    }`}
                  >
                    {member.isAvailableForChat ? 'Available' : 'Paused'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#E5D5B8] rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-xl font-bold text-[#641E16]">
              Recent Support Chat Audit Logs
            </h3>
            <div className="space-y-2 max-h-96 overflow-y-auto text-xs">
              {auditLogs.length === 0 ? (
                <p className="text-[#6B5E54]">No audit actions recorded yet.</p>
              ) : (
                auditLogs.map((log) => (
                  <div key={log.id} className="p-2.5 rounded-lg border border-[#EFE3CE]">
                    <div className="font-semibold text-[#641E16]">
                      {log.action} · {log.entityType}
                    </div>
                    <div className="text-[11px] text-[#8B7867]">
                      Actor: {log.actorId} · {new Date(log.createdAt).toLocaleString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
