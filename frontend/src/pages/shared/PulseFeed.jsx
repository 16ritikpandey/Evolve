import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap,
  HelpCircle,
  Trophy,
  MessageSquare,
  Megaphone,
  X,
  ChevronRight,
  Loader2,
  AlertTriangle,
  Send,
  Tag,
  Clock,
  CheckCircle2,
  Layers,
  Activity,
  ArrowUpRight,
  AlertCircle,
  ChevronUp,
  RefreshCw,
  TrendingUp,
  Users,
  BrainCircuit,
  Award,
} from 'lucide-react';
import { pulseAPI, projectAPI } from '../../services/api';

// ─── Constants ────────────────────────────────────────────────────────────────

const STUDENT_TYPES  = ['update', 'help', 'milestone', 'feedback', 'question', 'bounty'];
const MENTOR_TYPES   = ['office_hours', 'insight', 'feedback', 'question'];
const INVESTOR_TYPES = ['thesis', 'insight', 'feedback', 'question'];

const ALL_POST_TYPES = [
  {
    id: 'update',
    label: 'Build Update',
    shortLabel: 'BUILD',
    icon: Zap,
    color: '#e87315',
    dimColor: 'rgba(232,115,21,0.12)',
    borderColor: 'rgba(232,115,21,0.35)',
    textColor: '#e87315',
    headlinePlaceholder: 'What did you just ship or finish?',
    bodyPlaceholder: 'Walk through what you built, the decisions you made, what broke and what worked...',
  },
  {
    id: 'help',
    label: 'Help Request',
    shortLabel: 'HELP',
    icon: HelpCircle,
    color: '#f43f5e',
    dimColor: 'rgba(244,63,94,0.12)',
    borderColor: 'rgba(244,63,94,0.35)',
    textColor: '#f43f5e',
    headlinePlaceholder: 'One line — what are you stuck on?',
    bodyPlaceholder: 'What did you try? Paste the error, the code, the context. Specific = faster answers.',
  },
  {
    id: 'bounty',
    label: 'Micro-Bounty',
    shortLabel: 'BOUNTY',
    icon: Award,
    color: '#a855f7',
    dimColor: 'rgba(168,85,247,0.12)',
    borderColor: 'rgba(168,85,247,0.35)',
    textColor: '#a855f7',
    headlinePlaceholder: 'What task do you need help with?',
    bodyPlaceholder: 'Describe the bounty task, the requirements, and the reward...',
  },
  {
    id: 'milestone',
    label: 'Milestone',
    shortLabel: 'WIN',
    icon: Trophy,
    color: '#22c55e',
    dimColor: 'rgba(34,197,94,0.12)',
    borderColor: 'rgba(34,197,94,0.35)',
    textColor: '#22c55e',
    headlinePlaceholder: 'The win — include the number if you can!',
    bodyPlaceholder: 'What led to this? Credit anyone who helped. Inspire the next builder.',
  },
  {
    id: 'feedback',
    label: 'Feedback Wanted',
    shortLabel: 'FEEDBACK',
    icon: MessageSquare,
    color: '#818cf8',
    dimColor: 'rgba(129,140,248,0.12)',
    borderColor: 'rgba(129,140,248,0.35)',
    textColor: '#818cf8',
    headlinePlaceholder: 'What exactly do you want feedback on?',
    bodyPlaceholder: 'Give context — what have you tried, what are you unsure about, link your work.',
  },
  {
    id: 'office_hours',
    label: 'Office Hours',
    shortLabel: 'HOURS',
    icon: Users,
    color: '#eab308',
    dimColor: 'rgba(234,179,8,0.12)',
    borderColor: 'rgba(234,179,8,0.35)',
    textColor: '#eab308',
    headlinePlaceholder: 'What topic are you available for?',
    bodyPlaceholder: 'Mention your timezone, specific area of expertise, and how to reach out.',
  },
  {
    id: 'insight',
    label: 'Mentor Insight',
    shortLabel: 'INSIGHT',
    icon: BrainCircuit,
    color: '#818cf8',
    dimColor: 'rgba(129,140,248,0.12)',
    borderColor: 'rgba(129,140,248,0.35)',
    textColor: '#818cf8',
    headlinePlaceholder: 'What pattern or lesson are you sharing?',
    bodyPlaceholder: 'Keep it specific — what have you seen repeated across founders you work with?',
  },
  {
    id: 'thesis',
    label: 'Investment Thesis',
    shortLabel: 'THESIS',
    icon: TrendingUp,
    color: '#22c55e',
    dimColor: 'rgba(34,197,94,0.12)',
    borderColor: 'rgba(34,197,94,0.35)',
    textColor: '#22c55e',
    headlinePlaceholder: "What are you actively looking for right now?",
    bodyPlaceholder: 'Sector, stage, geography, check size — the more specific, the better the signal.',
  },
  {
    id: 'question',
    label: 'General Post',
    shortLabel: 'GENERAL',
    icon: Megaphone,
    color: '#94a3b8',
    dimColor: 'rgba(148,163,184,0.10)',
    borderColor: 'rgba(148,163,184,0.25)',
    textColor: '#94a3b8',
    headlinePlaceholder: "What's on your mind?",
    bodyPlaceholder: 'Ask a question, start a discussion, share a thought or a resource...',
  },
];

const URGENCY_OPTIONS = [
  { id: 'low',    label: 'Can wait',  color: '#22c55e' },
  { id: 'medium', label: 'This week', color: '#e87315' },
  { id: 'high',   label: 'Urgent',    color: '#f43f5e' },
];

const FILTERS = [
  { id: "all",          label: "All",           icon: Activity,      color: "#e87315" },
  { id: "update",       label: "Build Updates", icon: Zap,           color: "#e87315" },
  { id: "help",         label: "Help",          icon: HelpCircle,    color: "#f43f5e" },
  { id: "bounty",       label: "Bounties",      icon: Award,         color: "#a855f7" },
  { id: "milestone",    label: "Milestones",    icon: Trophy,        color: "#22c55e" },
  { id: "feedback",     label: "Feedback",      icon: MessageSquare, color: "#818cf8" },
  { id: "office_hours", label: "Office Hours",  icon: Users,         color: "#eab308" },
  { id: "insight",      label: "Insights",      icon: BrainCircuit,  color: "#818cf8" },
  { id: "thesis",       label: "Theses",        icon: TrendingUp,    color: "#22c55e" },
  { id: "question",     label: "General",       icon: Megaphone,     color: "#94a3b8" },
];

const TYPE_META = {
  update:       { label: "BUILD",    color: "#e87315", dim: "rgba(232,115,21,0.08)",  border: "rgba(232,115,21,0.25)"  },
  help:         { label: "HELP",     color: "#f43f5e", dim: "rgba(244,63,94,0.08)",   border: "rgba(244,63,94,0.25)"   },
  bounty:       { label: "BOUNTY",   color: "#a855f7", dim: "rgba(168,85,247,0.08)",  border: "rgba(168,85,247,0.25)"  },
  milestone:    { label: "WIN",      color: "#22c55e", dim: "rgba(34,197,94,0.08)",   border: "rgba(34,197,94,0.25)"   },
  feedback:     { label: "FEEDBACK", color: "#818cf8", dim: "rgba(129,140,248,0.08)", border: "rgba(129,140,248,0.25)" },
  office_hours: { label: "HOURS",    color: "#eab308", dim: "rgba(234,179,8,0.08)",   border: "rgba(234,179,8,0.25)"   },
  insight:      { label: "INSIGHT",  color: "#818cf8", dim: "rgba(129,140,248,0.08)", border: "rgba(129,140,248,0.25)" },
  thesis:       { label: "THESIS",   color: "#22c55e", dim: "rgba(34,197,94,0.08)",   border: "rgba(34,197,94,0.25)"   },
  question:     { label: "GENERAL",  color: "#94a3b8", dim: "rgba(148,163,184,0.06)", border: "rgba(148,163,184,0.2)"  },
};

const TYPE_DESCRIPTIONS = {
  update:       "Build progress & shipped features",
  help:         "Stuck? The community answers",
  bounty:       "Tasks available for claiming",
  milestone:    "Wins worth celebrating",
  feedback:     "Request specific opinions",
  office_hours: "Mentor availability windows",
  insight:      "Mentor frameworks & patterns",
  thesis:       "What investors are funding",
  question:     "Open discussions & ideas",
};

const URGENCY_COLOR = { low: "#22c55e", medium: "#e87315", high: "#f43f5e" };
const URGENCY_LABEL = { low: "Can wait", medium: "This week", high: "Urgent" };

const BROWSE_TOPICS = [
  "API", "React", "ML/AI", "Funding", "UX Design",
  "Mobile", "Launch", "Growth", "HealthTech", "EdTech",
  "Node.js", "Python", "Startup", "Design",
];

const HEADLINE_LIMIT = 120;

// ─── Helpers ──────────────────────────────────────────────────────────────────

const timeAgo = (date) => {
  const diff = (Date.now() - new Date(date)) / 1000;
  if (diff < 60)    return `${Math.floor(diff)}s ago`;
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

// ─── Component: QuickPulsePost ────────────────────────────────────────────────

const QuickPulsePost = ({ onPostSuccess }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const postTypes = useMemo(() => {
    let currentRole = user?.role?.toLowerCase() || '';
    if (location.pathname.includes('mentor')) currentRole = 'mentor';
    if (location.pathname.includes('investor')) currentRole = 'investor';

    return ALL_POST_TYPES.filter(pt =>
      currentRole === 'mentor'   ? MENTOR_TYPES.includes(pt.id) :
      currentRole === 'investor' ? INVESTOR_TYPES.includes(pt.id) :
      STUDENT_TYPES.includes(pt.id)
    );
  }, [user, location.pathname]);

  const [expanded,        setExpanded]        = useState(false);
  const [type,            setType]            = useState(postTypes[0] || ALL_POST_TYPES[0]);
  const [headline,        setHeadline]        = useState('');
  const [body,            setBody]            = useState('');
  const [urgency,         setUrgency]         = useState('medium');
  const [tags,            setTags]            = useState('');

  // Office Hours specific fields
  const [capacity,        setCapacity]        = useState('');
  const [timeWindow,      setTimeWindow]      = useState('');

  const [myProjects,      setMyProjects]      = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [submitting,      setSubmitting]      = useState(false);
  const [success,         setSuccess]         = useState(false);
  const [error,           setError]           = useState('');

  const headlineRef = useRef(null);
  const wrapperRef  = useRef(null);

  useEffect(() => {
    if (!postTypes.find(t => t.id === type.id)) {
      setType(postTypes[0] || ALL_POST_TYPES[0]);
    }
  }, [postTypes, type.id]);

  useEffect(() => {
    if (expanded) {
      const t = setTimeout(() => headlineRef.current?.focus(), 180);
      if (myProjects.length === 0) {
        projectAPI.getMyProjects()
          .then(res => setMyProjects(Array.isArray(res.data) ? res.data : []))
          .catch(err => console.error("Failed to load projects for linking", err));
      }
      return () => clearTimeout(t);
    }
  }, [expanded, myProjects.length]);

  const handleOutside = useCallback(
    (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        if (!headline && !body) setExpanded(false);
      }
    },
    [headline, body]
  );

  useEffect(() => {
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [handleOutside]);

  const reset = () => {
    setHeadline('');
    setBody('');
    setTags('');
    setUrgency('medium');
    setCapacity('');
    setTimeWindow('');
    setSelectedProject('');
    setType(postTypes[0] || ALL_POST_TYPES[0]);
    setExpanded(false);
    setError('');
    setSuccess(false);
  };

  const handleSubmit = async () => {
    if (!headline.trim()) { setError('Headline is required.'); return; }
    setSubmitting(true);
    setError('');

    try {
      const cleanTags = tags
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean)
        .slice(0, 5);

      const payload = {
        postType:  type.id,
        headline:  headline.trim(),
        body:      body.trim(),
        tags:      cleanTags,
        projectId: selectedProject || undefined,
      };

      if (type.id === 'help') {
        payload.urgency = urgency;
      }

      if (type.id === 'office_hours') {
        payload.capacity   = capacity   || null;
        payload.timeWindow = timeWindow || null;
      }

      await pulseAPI.createPost(payload);

      setSuccess(true);
      setTimeout(() => {
        reset();
        if (onPostSuccess) onPostSuccess();
      }, 2000);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to post. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const charLeft  = HEADLINE_LIMIT - headline.length;
  const nearLimit = charLeft < 20;
  const atLimit   = charLeft <= 0;

  return (
    <div ref={wrapperRef} className="w-full">
      <AnimatePresence>
        {success && (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0,  scale: 1    }}
            exit={   { opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mb-4 flex items-center gap-4 px-5 py-4"
            style={{
              background:  'rgba(34,197,94,0.06)',
              border:      '1px solid rgba(34,197,94,0.25)',
              borderLeft:  '3px solid #22c55e',
            }}
          >
            <CheckCircle2 size={18} className="text-[#22c55e] shrink-0" />
            <span className="flex-1 uppercase tracking-[0.25em] text-[#22c55e] text-[11px] font-black">
              Posted to Pulse
            </span>
            <button
              onClick={() => navigate('/dashboard/pulse')}
              className="flex items-center gap-1.5 text-[#22c55e]/60 hover:text-[#22c55e] transition-colors text-[10px] font-black tracking-widest uppercase"
            >
              View feed <ChevronRight size={12} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        layout
        className="relative overflow-hidden"
        style={{
          background:  '#0c0c0c',
          border:      `1px solid ${expanded ? type.borderColor : 'rgba(255,255,255,0.1)'}`,
          borderLeft:  `3px solid ${expanded ? type.color : 'rgba(232,115,21,0.5)'}`,
          transition:  'border-color 0.4s ease, box-shadow 0.4s ease',
          boxShadow:   expanded ? `0 8px 40px rgba(0,0,0,0.4), 0 0 0 1px ${type.color}10` : '0 4px 20px rgba(0,0,0,0.3)',
        }}
      >
        {/* Top sweep line */}
        <div
          className="absolute top-0 left-0 h-[1px] pointer-events-none transition-all duration-700"
          style={{ width: expanded ? '100%' : '4px', background: type.color }}
        />

        {/* Ambient glow */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(ellipse at 75% 0%, ${type.dimColor} 0%, transparent 60%)`,
            transition: 'background-image 0.5s ease',
            opacity: expanded ? 1 : 0.5,
          }}
        />

        {/* ── COLLAPSED / HEADER ROW ── */}
        <div
          className="relative flex items-center gap-4 px-6 py-5 cursor-text"
          onClick={() => !expanded && setExpanded(true)}
        >
          {/* Avatar */}
          <div
            className="relative shrink-0 overflow-hidden"
            style={{
              width: 44, height: 44,
              border: `1px solid ${expanded ? type.borderColor : 'rgba(255,255,255,0.15)'}`,
              transition: 'border-color 0.3s',
            }}
          >
            {user?.profileImage ? (
              <img
                src={user.profileImage}
                onError={(e) => {
                  e.target.src = `https://ui-avatars.com/api/?background=111&color=e87315&size=80&name=${encodeURIComponent(user?.name || 'U')}&bold=true`;
                }}
                className="w-full h-full object-cover"
                alt={user?.name}
              />
            ) : (
              <div className="w-full h-full bg-[#0d0d0d] flex items-center justify-center">
                <span style={{ color: '#e87315', fontWeight: 900, fontSize: 16 }}>
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
            )}
            <motion.div
              className="absolute bottom-0 right-0"
              style={{ width: 10, height: 10, background: type.color, boxShadow: `0 0 6px ${type.color}80` }}
              animate={{ background: type.color }}
              transition={{ duration: 0.3 }}
            />
          </div>

          {/* Headline input / placeholder */}
          <div className="flex-1 min-w-0">
            {expanded ? (
              <input
                ref={headlineRef}
                type="text"
                value={headline}
                onChange={(e) => {
                  if (e.target.value.length <= HEADLINE_LIMIT) setHeadline(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(); }
                  if (e.key === 'Escape') reset();
                }}
                placeholder={type.headlinePlaceholder}
                className="w-full bg-transparent focus:outline-none text-base sm:text-lg font-bold text-white placeholder-white/35 tracking-wide"
                style={{ caretColor: type.color }}
              />
            ) : (
              <p
                className="select-none uppercase text-xs sm:text-sm font-black tracking-widest"
                style={{ color: 'rgba(255,255,255,0.55)' }}
              >
                Share an insight, request help, post a win...
              </p>
            )}
          </div>

          {/* Right action */}
          {expanded ? (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); reset(); }}
              className="shrink-0 p-2.5 hover:bg-white/5 transition-all"
              style={{ color: 'rgba(255,255,255,0.5)' }}
            >
              <X size={18} />
            </button>
          ) : (
            <div
              className="shrink-0 flex items-center gap-2 px-5 py-2.5 uppercase font-black tracking-widest text-[10px] sm:text-[11px] text-[#e87315] cursor-pointer"
              style={{
                background: 'rgba(232,115,21,0.08)',
                border: '1px solid rgba(232,115,21,0.25)',
                transition: 'background 0.2s, border-color 0.2s',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background    = 'rgba(232,115,21,0.14)';
                e.currentTarget.style.borderColor   = 'rgba(232,115,21,0.4)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background    = 'rgba(232,115,21,0.08)';
                e.currentTarget.style.borderColor   = 'rgba(232,115,21,0.25)';
              }}
            >
              <Zap size={13} strokeWidth={2.5} />
              Post to Pulse
            </div>
          )}
        </div>

        {/* ── EXPANDED BODY ── */}
        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              key="expanded"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 25 }}
              style={{ overflow: 'hidden' }}
            >
              <div className="h-px mx-6" style={{ background: 'rgba(255,255,255,0.08)' }} />

              {/* ── POST TYPE SELECTOR ── */}
              <div className="px-6 pt-5 pb-4 flex flex-wrap items-center gap-2.5">
                <span
                  className="uppercase mr-2 text-[11px] font-black tracking-[0.3em]"
                  style={{ color: 'rgba(255,255,255,0.5)' }}
                >
                  Post type
                </span>
                {postTypes.map((t) => {
                  const Icon   = t.icon;
                  const active = type.id === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => { setType(t); setError(''); }}
                      className="relative flex items-center gap-1.5 px-3.5 py-1.5 transition-all duration-200 text-[10px] sm:text-[11px] font-black uppercase tracking-widest"
                      style={{
                        background: active ? t.color : 'rgba(255,255,255,0.03)',
                        border:     active ? `1px solid ${t.color}` : '1px solid rgba(255,255,255,0.09)',
                        color:      active ? '#000' : 'rgba(255,255,255,0.6)',
                        boxShadow:  active ? `0 2px 12px ${t.color}30` : 'none',
                      }}
                    >
                      <Icon size={13} strokeWidth={active ? 3 : 2} />
                      {t.shortLabel}
                    </button>
                  );
                })}
              </div>

              {/* ── OFFICE HOURS FIELDS ── */}
              <AnimatePresence>
                {type.id === 'office_hours' && (
                  <motion.div
                    key="office-hours-fields"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    style={{ overflow: 'hidden' }}
                  >
                    <div className="px-6 pb-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Capacity */}
                      <div className="flex flex-col gap-1.5">
                        <label className="uppercase text-[9px] font-black tracking-[0.3em] text-[#eab308]/70">
                          Max capacity (optional)
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="100"
                          placeholder="e.g. 5 students"
                          value={capacity}
                          onChange={(e) => setCapacity(e.target.value)}
                          className="bg-white/5 px-3 py-2.5 text-white text-[11px] font-bold focus:outline-none transition-colors"
                          style={{
                            border:       `1px solid ${capacity ? 'rgba(234,179,8,0.4)' : 'rgba(255,255,255,0.1)'}`,
                            borderLeft:   capacity ? '2px solid #eab308' : '1px solid rgba(255,255,255,0.1)',
                            caretColor:   '#eab308',
                          }}
                        />
                      </div>

                      {/* Time window */}
                      <div className="flex flex-col gap-1.5">
                        <label className="uppercase text-[9px] font-black tracking-[0.3em] text-[#eab308]/70">
                          Available from (optional)
                        </label>
                        <input
                          type="datetime-local"
                          value={timeWindow}
                          onChange={(e) => setTimeWindow(e.target.value)}
                          className="bg-white/5 px-3 py-2.5 text-white text-[11px] font-bold focus:outline-none transition-colors"
                          style={{
                            border:       `1px solid ${timeWindow ? 'rgba(234,179,8,0.4)' : 'rgba(255,255,255,0.1)'}`,
                            borderLeft:   timeWindow ? '2px solid #eab308' : '1px solid rgba(255,255,255,0.1)',
                            caretColor:   '#eab308',
                            colorScheme:  'dark',
                          }}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ── BODY TEXTAREA ── */}
              <div className="px-6 pb-5">
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder={type.bodyPlaceholder}
                  rows={4}
                  className="w-full focus:outline-none resize-none transition-all duration-300 p-4 font-medium tracking-wide"
                  style={{
                    background: 'rgba(255,255,255,0.025)',
                    border:     `1px solid ${body ? type.borderColor : 'rgba(255,255,255,0.08)'}`,
                    borderLeft: body ? `2px solid ${type.color}` : '1px solid rgba(255,255,255,0.08)',
                    caretColor: type.color,
                    color:      'rgba(255,255,255,0.9)',
                    fontSize:   14,
                  }}
                />
              </div>

              {/* ── METADATA ROW: project link, tags, urgency, char count ── */}
              <div className="px-6 pb-5 flex flex-wrap items-center gap-5">
                {/* Project linker */}
                <div
                  className="relative flex items-center gap-3 min-w-[220px] pb-2 transition-colors"
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.15)' }}
                >
                  <Layers size={15} style={{ color: 'rgba(255,255,255,0.45)' }} className="shrink-0" />
                  <select
                    value={selectedProject}
                    onChange={(e) => setSelectedProject(e.target.value)}
                    className="flex-1 bg-transparent focus:outline-none text-[10px] sm:text-[11px] font-black uppercase tracking-widest appearance-none cursor-pointer"
                    style={{ color: 'rgba(255,255,255,0.7)' }}
                  >
                    <option value="" className="bg-[#0c0c0c]" style={{ color: 'rgba(255,255,255,0.5)' }}>
                      NO PROJECT LINKED (OPTIONAL)
                    </option>
                    {myProjects.map(proj => (
                      <option key={proj._id} value={proj._id} className="bg-[#0c0c0c]" style={{ color: '#fff' }}>
                        LINK: {proj.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Tags */}
                <div
                  className="relative flex items-center gap-3 flex-1 min-w-[180px] pb-2 transition-colors"
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.15)' }}
                >
                  <Tag size={15} style={{ color: 'rgba(255,255,255,0.45)' }} className="shrink-0" />
                  <input
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="TAGS: API, DESIGN..."
                    className="flex-1 bg-transparent focus:outline-none text-[10px] sm:text-[11px] font-black uppercase tracking-widest"
                    style={{ color: 'rgba(255,255,255,0.7)', caretColor: type.color }}
                  />
                </div>

                {/* Urgency (help posts only) */}
                <AnimatePresence>
                  {type.id === 'help' && (
                    <motion.div
                      key="urgency"
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center gap-2.5 shrink-0"
                    >
                      <Clock size={13} style={{ color: 'rgba(255,255,255,0.45)' }} />
                      <span
                        className="uppercase text-[11px] font-black tracking-widest"
                        style={{ color: 'rgba(255,255,255,0.5)' }}
                      >
                        Urgency
                      </span>
                      {URGENCY_OPTIONS.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => setUrgency(u.id)}
                          className="px-3 py-1.5 transition-all duration-200 text-[10px] sm:text-[11px] font-black uppercase tracking-widest"
                          style={{
                            background: urgency === u.id ? u.color : 'transparent',
                            border:     urgency === u.id ? `1px solid ${u.color}` : '1px solid rgba(255,255,255,0.12)',
                            color:      urgency === u.id ? '#000' : 'rgba(255,255,255,0.55)',
                            boxShadow:  urgency === u.id ? `0 2px 10px ${u.color}25` : 'none',
                          }}
                        >
                          {u.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Char counter */}
                <span
                  className="ml-auto shrink-0 uppercase tabular-nums text-[11px] font-black tracking-widest"
                  style={{
                    color:      atLimit ? '#f43f5e' : nearLimit ? '#e87315' : 'rgba(255,255,255,0.35)',
                    transition: 'color 0.2s',
                  }}
                >
                  {headline.length}/{HEADLINE_LIMIT}
                </span>
              </div>

              {/* ── ERROR ── */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    key="error"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="px-6 pb-4 flex items-center gap-3"
                    style={{ color: '#f43f5e' }}
                  >
                    <AlertTriangle size={15} />
                    <span className="text-[11px] font-black uppercase tracking-widest">{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ── FOOTER: nav link + submit ── */}
              <div
                className="px-6 py-4 flex items-center justify-between gap-5"
                style={{ borderTop: '1px solid rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.015)' }}
              >
                <button
                  type="button"
                  onClick={() => navigate('/dashboard/pulse')}
                  className="flex items-center gap-1.5 transition-all opacity-60 hover:opacity-100 text-[11px] font-black uppercase tracking-widest"
                  style={{ color: type.textColor }}
                >
                  View Pulse Feed <ChevronRight size={13} />
                </button>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={reset}
                    className="px-4 py-2 transition-all hover:bg-white/5 text-[11px] font-black uppercase tracking-widest"
                    style={{ color: 'rgba(255,255,255,0.55)' }}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting || !headline.trim() || !body.trim()}
                    className="relative flex items-center gap-2.5 px-7 py-3 overflow-hidden transition-all duration-300 disabled:cursor-not-allowed text-[11px] sm:text-[12px] font-black uppercase tracking-widest"
                    style={{
                      background: headline.trim() && body.trim() ? type.color : 'rgba(255,255,255,0.06)',
                      color:      headline.trim() && body.trim() ? '#000' : 'rgba(255,255,255,0.3)',
                      opacity:    submitting ? 0.75 : 1,
                      boxShadow:  headline.trim() && body.trim() ? `0 4px 20px ${type.color}35, 0 0 0 1px ${type.color}20` : 'none',
                      transition: 'all 0.25s ease',
                    }}
                  >
                    <span
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background: 'linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.18) 50%, transparent 70%)',
                        transform:  'translateX(-100%)',
                        animation:  headline.trim() ? 'shimmer 2.5s infinite' : 'none',
                      }}
                    />
                    {submitting ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                    {submitting ? 'Posting...' : 'Post to Pulse'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

// ─── PostSkeleton ─────────────────────────────────────────────────────────────

const PostSkeleton = ({ delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ delay, duration: 0.4 }}
    className="relative overflow-hidden"
    style={{
      background: "#0c0c0c",
      border:     "1px solid rgba(255,255,255,0.05)",
      borderLeft: "3px solid rgba(255,255,255,0.05)",
      padding:    "28px",
    }}
  >
    <div className="flex items-center gap-4 mb-6">
      <div className="w-11 h-11 shrink-0" style={{ background: "rgba(255,255,255,0.04)" }} />
      <div className="flex-1 space-y-2.5">
        <div className="h-3"  style={{ background: "rgba(255,255,255,0.055)", width: "38%" }} />
        <div className="h-2"  style={{ background: "rgba(255,255,255,0.03)",  width: "22%" }} />
      </div>
      <div className="h-5 w-18" style={{ background: "rgba(255,255,255,0.03)" }} />
    </div>
    <div className="space-y-3" style={{ paddingLeft: 60 }}>
      <div className="h-3.5" style={{ background: "rgba(255,255,255,0.055)", width: "70%" }} />
      <div className="h-2.5" style={{ background: "rgba(255,255,255,0.03)",  width: "100%" }} />
      <div className="h-2.5" style={{ background: "rgba(255,255,255,0.03)",  width: "58%" }} />
    </div>
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.02) 50%, transparent 60%)",
        animation:  "skeletonSweep 1.8s infinite",
      }}
    />
  </motion.div>
);

// ─── StatBox ──────────────────────────────────────────────────────────────────

const StatBox = ({ value, label, color = "#e87315", icon: Icon, isLast }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="relative overflow-hidden"
      style={{
        background:        "#050505",
        padding:           "30px 28px 26px",
        borderBottomWidth: "1px",
        borderBottomStyle: "solid",
        borderBottomColor: "rgba(255,255,255,0.04)",
        borderRightWidth:  isLast ? "0px" : "1px",
        borderRightStyle:  "solid",
        borderRightColor:  "rgba(255,255,255,0.04)",
        borderTopWidth:    "2px",
        borderTopStyle:    "solid",
        borderTopColor:    color,
        transition:        "background 0.5s ease",
        cursor:            "default",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* ── THE SWEEP LINE ── */}
      <div
        style={{
          position:   'absolute',
          top:        0,
          left:       0,
          height:     '1px',
          width:      hovered ? '100%' : '16px',
          background: hovered ? '#e87315' : 'rgba(255,255,255,0.22)',
          transition: 'width 0.7s cubic-bezier(0.22,1,0.36,1), background 0.3s ease',
          zIndex:     10,
        }}
      />

      {/* Hover bg tint */}
      <div
        style={{
          position:      'absolute',
          inset:         0,
          background:    hovered ? 'rgba(255,255,255,0.008)' : 'transparent',
          transition:    'background 0.5s ease',
          pointerEvents: 'none',
        }}
      />

      {/* LABEL + ICON ROW */}
      <div
        className="relative flex justify-between items-center mb-5"
        style={{ zIndex: 1 }}
      >
        <p
          style={{
            color:         hovered ? '#e87315' : 'rgba(255,255,255,0.55)',
            fontSize:      10,
            fontWeight:    900,
            letterSpacing: '0.4em',
            textTransform: 'uppercase',
            fontStyle:     'italic',
            transition:    'color 0.4s ease',
          }}
        >
          {label}
        </p>
        {Icon && (
          <div
            style={{
              color:      hovered ? '#e87315' : 'rgba(255,255,255,0.35)',
              transform:  hovered ? 'rotate(12deg) scale(1.1)' : 'rotate(0deg) scale(1)',
              transition: 'color 0.4s ease, transform 0.4s ease',
            }}
          >
            <Icon size={14} strokeWidth={2.5} />
          </div>
        )}
      </div>

      {/* VALUE ROW */}
      <div
        className="relative flex items-baseline gap-3"
        style={{ zIndex: 1 }}
      >
        <h3
          style={{
            fontSize:           'clamp(36px, 4vw, 48px)',
            fontWeight:         300,
            color:              '#ffffff',
            letterSpacing:      hovered ? '-0.01em' : '-0.04em',
            lineHeight:         1,
            fontVariantNumeric: 'tabular-nums',
            transition:         'letter-spacing 0.5s ease',
          }}
        >
          {typeof value === 'number' ? String(value).padStart(2, '0') : value}
        </h3>

        {/* Optical divider */}
        <div
          style={{
            height:     '2px',
            width:      '14px',
            flexShrink: 0,
            background: hovered ? 'rgba(232,115,21,0.5)' : 'rgba(255,255,255,0.18)',
            transition: 'background 0.4s ease',
          }}
        />
      </div>

      {/* Bottom-right corner dot */}
      <div
        style={{
          position:   'absolute',
          bottom:     8,
          right:      8,
          width:      4,
          height:     4,
          background: hovered ? 'rgba(232,115,21,0.3)' : 'rgba(255,255,255,0.03)',
          transition: 'background 0.4s ease',
        }}
      />
    </div>
  );
};

// ─── PostCard ─────────────────────────────────────────────────────────────────

const PostCard = ({ post, index, onUpvote, currentUserId }) => {
  const navigate    = useNavigate();
  const [hovered,   setHovered]   = useState(false);
  const meta        = TYPE_META[post.postType] || TYPE_META.question;
  
  const isUpvoted   = post.hasUpvoted || false; 
  const upvoteCount = post.upvoteCount || 0;
  const investorUpvotes = post.investorUpvotes || 0;
  const mentorUpvotes   = post.mentorUpvotes || 0;

  const hasInvestorInterest = investorUpvotes > 0;
  const isBounty = post.postType === 'bounty';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.4, delay: index * 0.055, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden cursor-pointer"
      style={{
        background: hovered ? meta.dim : "#0c0c0c",
        borderWidth: "1px", borderStyle: "solid",
        borderColor: isBounty ? "rgba(168,85,247,0.4)" : (hovered ? meta.border : 'rgba(255,255,255,0.07)'),
        borderLeftWidth: "3px", borderLeftStyle: "solid", borderLeftColor: meta.color,
        boxShadow: isBounty ? `0 0 15px rgba(168, 85, 247, 0.05)` : (hasInvestorInterest ? `0 0 20px rgba(234, 179, 8, 0.15)` : (hovered ? '0 4px 28px rgba(0,0,0,0.4)' : 'none')),
        transition: "background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => navigate(`/dashboard/pulse/${post._id}`)}
    >
      <div
        style={{
          position:   'absolute',
          top:        0,
          left:       0,
          height:     '1px',
          width:      hovered ? '100%' : '0px',
          background: meta.color,
          transition: 'width 0.6s cubic-bezier(0.22,1,0.36,1), background 0.3s ease',
          zIndex:     10,
        }}
      />

      {hasInvestorInterest && (
        <div className="absolute top-3 right-4 flex items-center gap-1.5 bg-[#eab308]/10 border border-[#eab308]/30 px-2 py-0.5 animate-pulse">
            <Zap size={9} className="text-[#eab308]" />
            <span className="text-[8px] font-black text-[#eab308] uppercase tracking-wider">Interest Detected</span>
        </div>
      )}

      {/* RENDER DEDICATED CALLOUT BANNER ON THE LIVE FEED STREAM CARD */}
      {isBounty && (
        <div className="absolute top-3 right-4 flex items-center gap-1.5 bg-purple-500/10 border border-purple-500/30 px-2 py-0.5">
            <Award size={10} className="text-purple-400" />
            <span className="text-[8px] font-black text-purple-400 uppercase tracking-wider">50 Points Reward</span>
        </div>
      )}

      <div
        className="absolute top-0 right-0 w-3.5 h-3.5 pointer-events-none"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", borderLeft: "1px solid rgba(255,255,255,0.06)" }}
      />

      {post.postType === "help" && post.isResolved && (
        <div
          className="absolute top-0 right-6 flex items-center gap-1.5 px-3 py-1"
          style={{
            background:   "rgba(34,197,94,0.08)",
            borderBottom: "1px solid rgba(34,197,94,0.18)",
            borderLeft:   "1px solid rgba(34,197,94,0.18)",
            borderRight:  "1px solid rgba(34,197,94,0.18)",
          }}
        >
          <CheckCircle2 size={9} style={{ color: "#22c55e" }} />
          <span style={{ color: "#22c55e", fontSize: 9, fontWeight: 900, letterSpacing: "0.2em", textTransform: "uppercase" }}>
            Resolved
          </span>
        </div>
      )}

      <div style={{ padding: "22px 26px" }}>
        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="flex items-center gap-3.5">
            <div
              className="relative shrink-0 overflow-hidden"
              style={{ width: 42, height: 42, border: "1px solid rgba(255,255,255,0.12)" }}
            >
              <img
                src={post.author?.profileImage ||
                  `https://ui-avatars.com/api/?background=111111&color=e87315&size=88&name=${encodeURIComponent(post.author?.name || "U")}&bold=true`}
                alt={post.author?.name}
                style={{
                  width: '100%', height: '100%', objectFit: 'cover',
                  filter:     hovered ? 'grayscale(0%)' : 'grayscale(100%)',
                  transition: 'filter 0.5s ease',
                }}
                onError={(e) => {
                  e.target.src = `https://ui-avatars.com/api/?background=111111&color=e87315&size=88&name=${encodeURIComponent(post.author?.name || "U")}&bold=true`;
                }}
              />
            </div>

            <div>
              <div className="flex items-center gap-2.5 flex-wrap mb-1">
                <span
                  onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/user/${post.author?._id}`); }}
                  className="cursor-pointer transition-colors duration-200 hover:text-[#e87315]"
                  style={{ color: "#ffffff", fontSize: 13, fontWeight: 800, letterSpacing: "0.04em", textTransform: "uppercase" }}
                >
                  {post.author?.name}
                </span>

                {post.author?.role && post.author.role !== "student" && (
                  <span style={{
                    fontSize:      9,
                    fontWeight:    900,
                    letterSpacing: "0.2em",
                    textTransform: "uppercase",
                    padding:       "2px 7px",
                    background:    post.author.role === "mentor"   ? "rgba(129,140,248,0.12)"
                                 : post.author.role === "investor" ? "rgba(34,197,94,0.1)"  : "rgba(255,255,255,0.04)",
                    color:         post.author.role === "mentor"   ? "#818cf8"
                                 : post.author.role === "investor" ? "#22c55e"              : "rgba(255,255,255,0.6)",
                    border:        post.author.role === "mentor"   ? "1px solid rgba(129,140,248,0.22)"
                                 : post.author.role === "investor" ? "1px solid rgba(34,197,94,0.22)"   : "1px solid rgba(255,255,255,0.07)",
                  }}>
                    {post.author.role}
                  </span>
                )}

                <span style={{ color: "rgba(255,255,255,0.45)", fontSize: 11, fontWeight: 500 }}>
                  {timeAgo(post.createdAt)}
                </span>
              </div>

              {post.project && (
                <button
                  onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/project/${post.project._id}`); }}
                  className="flex items-center gap-1 group/proj"
                >
                  <span style={{ color: "rgba(255,255,255,0.45)", fontSize: 11, fontWeight: 600 }}>Building:&nbsp;</span>
                  <span
                    className="group-hover/proj:text-[#e87315] transition-colors"
                    style={{ color: "rgba(255,255,255,0.8)", fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.05em" }}
                  >
                    {post.project.title}
                  </span>
                  <ArrowUpRight size={9} style={{ color: "rgba(255,255,255,0.3)" }} />
                </button>
              )}
            </div>
          </div>

          <div
            className="shrink-0 px-2.5 py-1"
            style={{
              background:    meta.dim,
              border:        `1px solid ${meta.border}`,
              color:         meta.color,
              fontSize:      9,
              fontWeight:    900,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
            }}
          >
            [{meta.label}]
          </div>
        </div>

        <h3
          className="mb-3"
          style={{ color: "#f5f5f5", fontSize: 15, fontWeight: 700, letterSpacing: "-0.01em", lineHeight: 1.5 }}
        >
          {post.headline}
        </h3>

        {/* Office Hours Details */}
        {post.postType === 'office_hours' && (
           <div className="flex gap-4 mb-4 p-3 bg-yellow-500/5 border border-yellow-500/20">
             <div className="flex items-center gap-1.5 text-[10px] font-bold text-yellow-500 uppercase">
                <Users size={12} /> Capacity: {post.capacity || 'Open'}
             </div>
             <div className="flex items-center gap-1.5 text-[10px] font-bold text-yellow-500 uppercase">
                <Clock size={12} /> {post.timeWindow ? new Date(post.timeWindow).toLocaleString() : 'Open time'}
             </div>
          </div>
        )}

        {post.body && (
          <p
            className="line-clamp-3 mb-4"
            style={{ color: "rgba(255,255,255,0.65)", fontSize: 13.5, fontWeight: 400, lineHeight: 1.85 }}
          >
            {post.body}
          </p>
        )}

        {post.postType === "help" && post.urgency && (
          <div className="flex items-center gap-2 mb-4">
            <Clock size={10} style={{ color: URGENCY_COLOR[post.urgency] }} />
            <span style={{ color: URGENCY_COLOR[post.urgency], fontSize: 10, fontWeight: 800, letterSpacing: "0.2em", textTransform: "uppercase" }}>
              {URGENCY_LABEL[post.urgency]}
            </span>
          </div>
        )}

        {post.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {post.tags.map((tag) => (
              <span
                key={tag}
                style={{ color: "rgba(232,115,21,0.85)", fontSize: 11, fontWeight: 700, fontFamily: "monospace", letterSpacing: "0.03em" }}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div
          className="flex items-center gap-5 pt-3.5"
          style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
        >
          <button
            onClick={(e) => { e.stopPropagation(); onUpvote(post._id); }}
            className="flex items-center gap-2 transition-all duration-200 group/up"
            style={{
              color:         isUpvoted ? meta.color : "rgba(255,255,255,0.55)",
              fontSize:      12,
              fontWeight:    800,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
            }}
          >
            <div
              className="flex items-center justify-center transition-all duration-200 group-hover/up:scale-110"
              style={{
                width:      28,
                height:     28,
                border:     `1px solid ${isUpvoted ? meta.color : "rgba(255,255,255,0.12)"}`,
                background: isUpvoted ? meta.dim : "transparent",
                boxShadow:  isUpvoted ? `0 0 10px ${meta.color}20` : 'none',
              }}
            >
              <ChevronUp size={13} strokeWidth={isUpvoted ? 3 : 2} />
            </div>
            <span className="flex items-center gap-1.5">
              {upvoteCount} {upvoteCount === 1 ? 'boost' : 'boosts'}
              {investorUpvotes > 0 ? (
                <span className="text-[#22c55e] normal-case tracking-normal opacity-90" style={{ fontSize: 9, fontStyle: 'italic' }}>
                  (incl. {investorUpvotes} investor{investorUpvotes !== 1 ? 's' : ''})
                </span>
              ) : mentorUpvotes > 0 ? (
                <span className="text-[#818cf8] normal-case tracking-normal opacity-90" style={{ fontSize: 9, fontStyle: 'italic' }}>
                  (incl. {mentorUpvotes} mentor{mentorUpvotes !== 1 ? 's' : ''})
                </span>
              ) : null}
            </span>
          </button>

          <button
            onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/pulse/${post._id}`); }}
            className="flex items-center gap-1.5 transition-colors"
            style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}
            onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.85)'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}
          >
            <MessageSquare size={13} />
            {post.replyCount || 0} {post.replyCount === 1 ? "Reply" : "Replies"}
          </button>

          {/* DEDICATED REDIRECT CTA BUTTON FOR BOUNTIES TO DRIVE TRAFFIC TO SUBMISSION HOOKS */}
          {isBounty && post.project && (
            <button
              onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/project/${post.project._id}?tab=Bounties`); }}
              className="ml-auto px-3 py-1.5 bg-purple-500 text-black font-black uppercase text-[10px] tracking-widest hover:bg-white transition-colors"
            >
              Hunt Bounty
            </button>
          )}

          {!isBounty && post.project && post.postType !== "update" && post.postType !== "milestone" && (
            <button
              onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/project/${post.project._id}`); }}
              className="ml-auto flex items-center gap-1 transition-colors"
              style={{ color: "rgba(255,255,255,0.38)", fontSize: 10, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase" }}
              onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.65)'}
              onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.38)'}
            >
              View Project <ArrowUpRight size={10} />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// ─── SidebarTitle 

const SidebarTitle = ({ children, icon: Icon }) => (
  <div className="flex items-center gap-2.5 mb-5">
    <div className="w-[3px] h-4 bg-[#e87315]" />
    {Icon && <Icon size={13} style={{ color: "#e87315" }} />}
    <span style={{ color: "#ffffff", fontSize: 11, fontWeight: 900, letterSpacing: "0.42em", textTransform: "uppercase" }}>
      {children}
    </span>
  </div>
);

// ─── Main Page 

const PulseFeed = () => {
  const { user }  = useAuth();
  const navigate  = useNavigate();

  const [posts,        setPosts]        = useState([]);
  const [stats,        setStats]        = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [refreshing,   setRefreshing]   = useState(false);
  const [activeFilter, setActiveFilter] = useState("all");
  const [activeTopic,  setActiveTopic]  = useState(null);
  const [page,         setPage]         = useState(1);
  const [hasMore,      setHasMore]      = useState(true);
  const [loadingMore,  setLoadingMore]  = useState(false);
  const [error,        setError]        = useState("");

  const fetchFeed = useCallback(async (opts = {}) => {
    const { filter = activeFilter, tag = activeTopic, pageNum = 1, append = false } = opts;
    if (!append) setLoading(true); else setLoadingMore(true);
    setError("");
    try {
      const params = { page: pageNum };
      if (filter !== "all") params.type = filter;
      if (tag) params.tag = tag.toLowerCase().replace(/\s+/g, "");
      const res = await pulseAPI.getGlobalFeed(params);
      const incoming = res.data.posts || [];
      setPosts((prev) => append ? [...prev, ...incoming] : incoming);
      setHasMore(pageNum < (res.data.pages || 1));
    } catch {
      setError("Failed to load Pulse. Try refreshing.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  }, [activeFilter, activeTopic]);

  const fetchStats = useCallback(async () => {
    try {
      const res = await pulseAPI.getStats();
      setStats(res.data);
    } catch { /* optional */ }
  }, []);

  useEffect(() => {
    setPage(1);
    fetchFeed({ filter: activeFilter, tag: activeTopic, pageNum: 1 });
  }, [activeFilter, activeTopic, fetchFeed]);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  const handleRefresh = () => {
    setRefreshing(true);
    setPage(1);
    fetchFeed({ filter: activeFilter, tag: activeTopic, pageNum: 1 });
    fetchStats();
  };

  const handleLoadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchFeed({ filter: activeFilter, tag: activeTopic, pageNum: next, append: true });
  };

  const handleUpvote = async (postId) => {
    try {
      const res = await pulseAPI.toggleUpvote(postId);
      
      setPosts((prev) =>
        prev.map((p) => {
          if (p._id === postId) {
            return { 
              ...p, 
              upvoteCount: res.data.upvoteCount, 
              hasUpvoted: res.data.hasUpvoted,
              mentorUpvotes: res.data.mentorUpvotes,
              investorUpvotes: res.data.investorUpvotes 
            };
          }
          return p;
        })
      );
    } catch (err) {
      console.error("Upvote failed:", err);
    }
  };

  const handleTopicClick = (topic) => {
    const next = activeTopic === topic ? null : topic;
    setActiveTopic(next);
    setActiveFilter("all");
    setPage(1);
  };

  const statItems = [
    { value: stats?.totalToday ?? 0, label: 'Posts Today', color: '#e87315', icon: Activity },
    { value: stats?.resolvedToday ?? 0, label: 'Help Resolved', color: '#22c55e', icon: CheckCircle2 },
    { value: stats?.milestones ?? 0, label: 'Milestones', color: '#818cf8', icon: Trophy },
    { value: posts.filter(p => p.investorUpvotes > 0).length, label: 'Investor Interest', color: '#eab308', icon: Zap } 
  ];

  return (
    <>
      <style>{`
        @keyframes skeletonSweep {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(200%);  }
        }
        @keyframes shimmer {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(200%);  }
        }
        @keyframes pulseGlow {
          0%, 100% { opacity: 1;   }
          50%       { opacity: 0.3; }
        }
        .ev-pulse-dot { animation: pulseGlow 2s ease-in-out infinite; }
        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>

      <div className="min-h-screen" style={{ background: "#050505" }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-12">

          {/* ── HEADER ── */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mb-12"
          >
            <div className="flex items-center gap-3 mb-5">
              <span
                className="ev-pulse-dot inline-block w-2 h-2 bg-[#e87315]"
                style={{ clipPath: "polygon(50% 0%,100% 50%,50% 100%,0% 50%)" }}
              />
              <span style={{ color: "#e87315", fontSize: 11, fontWeight: 900, letterSpacing: "0.5em", textTransform: "uppercase" }}>
                Live Platform Stream
              </span>
            </div>

            <div className="flex items-end justify-between gap-6 flex-wrap">
              <div>
                <h1 style={{
                  fontSize:      "clamp(48px,7vw,82px)",
                  fontWeight:    900,
                  color:         "#fff",
                  lineHeight:    0.88,
                  fontStyle:     "italic",
                  letterSpacing: "-0.03em",
                  textTransform: "uppercase",
                }}>
                  Platform<br />
                  <span style={{ color: "#e87315" }}>Pulse</span>
                  <span style={{ color: "rgba(255,255,255,0.06)" }}>.</span>
                </h1>
                <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase", fontStyle: "italic", marginTop: 18 }}>
                  // The live heartbeat of the Evolve builder community.
                </p>
              </div>

              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center gap-2 transition-all duration-200 hover:opacity-75 disabled:opacity-30"
                style={{
                  color:         "#e87315",
                  fontSize:      11,
                  fontWeight:    900,
                  letterSpacing: "0.3em",
                  textTransform: "uppercase",
                  border:        "1px solid rgba(232,115,21,0.3)",
                  padding:       "9px 18px",
                  background:    "rgba(232,115,21,0.05)",
                }}
              >
                <RefreshCw size={11} className={refreshing ? "animate-spin" : ""} />
                Refresh
              </button>
            </div>
          </motion.div>

          {/* ── STATS ROW ── */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="mb-10"
          >
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-[3px] h-4 bg-[#e87315]" />
              <span style={{ color: "#ffffff", fontSize: 11, fontWeight: 900, letterSpacing: "0.42em", textTransform: "uppercase" }}>
                Platform Activity
              </span>
            </div>

            <div
              className="grid grid-cols-2 md:grid-cols-4"
              style={{ borderTop: "1px solid rgba(255,255,255,0.05)", borderLeft: "1px solid rgba(255,255,255,0.05)" }}
            >
              {statItems.map((s, i) => (
                <StatBox key={i} value={s.value} label={s.label} color={s.color} icon={s.icon} isLast={i === statItems.length - 1} />
              ))}
            </div>
          </motion.div>

          {/* ── COMPOSER ── */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="mb-12"
          >
            <QuickPulsePost onPostSuccess={handleRefresh} />
          </motion.div>

          {/* ── BODY GRID ── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

            {/* ══ FEED ══════════════════════════════════════════════════════ */}
            <div className="lg:col-span-8 space-y-4">

              {/* Active topic banner */}
              <AnimatePresence>
                {activeTopic && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-3 px-5 py-2.5"
                    style={{ background: "rgba(232,115,21,0.06)", border: "1px solid rgba(232,115,21,0.2)", borderLeft: "3px solid #e87315" }}
                  >
                    <Tag size={11} style={{ color: "#e87315" }} />
                    <span style={{ color: "#e87315", fontSize: 12, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase" }}>
                      Topic: #{activeTopic}
                    </span>
                    <button
                      onClick={() => setActiveTopic(null)}
                      className="ml-auto hover:opacity-60 transition-opacity"
                      style={{ color: "#e87315", fontSize: 11, fontWeight: 900, letterSpacing: "0.2em", textTransform: "uppercase" }}
                    >
                      Clear ×
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Filter tabs */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.35, delay: 0.2 }}
                className="flex items-center gap-1.5 overflow-x-auto pb-1"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
              >
                {FILTERS.map((f) => {
                  const Icon     = f.icon;
                  const isActive = activeFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      onClick={() => { setActiveFilter(f.id); setActiveTopic(null); }}
                      className="relative flex items-center gap-1.5 px-3.5 py-2.5 shrink-0 transition-all duration-200"
                      style={{
                        background:    isActive ? `${f.color}10` : "transparent",
                        border:        `1px solid ${isActive ? `${f.color}50` : "rgba(255,255,255,0.07)"}`,
                        color:         isActive ? f.color : "rgba(255,255,255,0.6)",
                        fontSize:      11,
                        fontWeight:    900,
                        letterSpacing: "0.2em",
                        textTransform: "uppercase",
                      }}
                    >
                      <Icon size={12} strokeWidth={isActive ? 2.5 : 1.8} />
                      {f.label}
                      {isActive && (
                        <motion.div
                          layoutId="filter-line"
                          className="absolute bottom-0 left-0 right-0"
                          style={{ height: 2, background: f.color }}
                          transition={{ duration: 0.2 }}
                        />
                      )}
                    </button>
                  );
                })}
              </motion.div>

              {/* Error */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0   }}
                    exit={{    opacity: 0         }}
                    className="flex items-center gap-3 px-5 py-3.5"
                    style={{ background: "rgba(244,63,94,0.06)", border: "1px solid rgba(244,63,94,0.2)", borderLeft: "3px solid #f43f5e" }}
                  >
                    <AlertCircle size={14} style={{ color: "#f43f5e" }} />
                    <span style={{ color: "#fca5b5", fontSize: 13, fontWeight: 600 }}>{error}</span>
                    <button
                      onClick={handleRefresh}
                      className="ml-auto hover:opacity-70 transition-opacity"
                      style={{ color: "#f43f5e", fontSize: 11, fontWeight: 900, letterSpacing: "0.2em", textTransform: "uppercase" }}
                    >
                      Retry
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Posts */}
              <div className="space-y-2.5">
                <AnimatePresence mode="popLayout">
                  {loading ? (
                    [0, 1, 2, 3].map((i) => <PostSkeleton key={i} delay={i * 0.07} />)
                  ) : posts.length > 0 ? (
                    posts.map((post, i) => (
                      <PostCard key={post._id} post={post} index={i} onUpvote={handleUpvote} currentUserId={user?._id} />
                    ))
                  ) : (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-center justify-center py-32 text-center"
                      style={{ border: "1px dashed rgba(255,255,255,0.07)" }}
                    >
                      <div
                        className="w-12 h-12 flex items-center justify-center mb-5"
                        style={{ border: "1px solid rgba(232,115,21,0.2)", background: "rgba(232,115,21,0.05)" }}
                      >
                        <Activity size={20} style={{ color: "rgba(232,115,21,0.65)" }} />
                      </div>
                      <p style={{ color: "rgba(255,255,255,0.75)", fontSize: 13, fontWeight: 900, letterSpacing: "0.4em", textTransform: "uppercase", marginBottom: 8 }}>
                        No posts yet
                      </p>
                      <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 12, fontWeight: 600, letterSpacing: "0.15em", textTransform: "uppercase" }}>
                        Be the first to post on the Pulse.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Load more */}
              {!loading && hasMore && posts.length > 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-center pt-2">
                  <button
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                    className="flex items-center gap-2 px-10 py-3 transition-all duration-200 hover:opacity-70 disabled:opacity-30"
                    style={{
                      border:        "1px solid rgba(255,255,255,0.12)",
                      background:    "rgba(255,255,255,0.02)",
                      color:         "rgba(255,255,255,0.65)",
                      fontSize:      11,
                      fontWeight:    900,
                      letterSpacing: "0.3em",
                      textTransform: "uppercase",
                    }}
                  >
                    {loadingMore
                      ? <><Loader2 size={11} className="animate-spin" /> Loading...</>
                      : "Load more posts"
                    }
                  </button>
                </motion.div>
              )}
            </div>

            {/* ══ SIDEBAR  */}
            <aside className="lg:col-span-4 space-y-7 lg:sticky lg:top-6">

              {/* Post Types legend */}
              <motion.div
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                <SidebarTitle>Post Types</SidebarTitle>
                <div className="space-y-1.5">
                  {Object.entries(TYPE_META).map(([key, meta]) => (
                    <button
                      key={key}
                      onClick={() => { setActiveFilter(key); setActiveTopic(null); }}
                      className="w-full flex items-center gap-3 text-left transition-all duration-200 group/type"
                      style={{
                        padding:    "11px 14px",
                        background: activeFilter === key ? meta.dim : "rgba(255,255,255,0.02)",
                        border:     `1px solid ${activeFilter === key ? meta.border : "rgba(255,255,255,0.06)"}`,
                        borderLeft: `3px solid ${activeFilter === key ? meta.color : "rgba(255,255,255,0.1)"}`,
                      }}
                    >
                      <span style={{ color: meta.color, fontSize: 9, fontWeight: 900, letterSpacing: "0.22em", textTransform: "uppercase", minWidth: 64 }}>
                        [{meta.label}]
                      </span>
                      <span
                        className="group-hover/type:text-white/85 transition-colors"
                        style={{ color: "rgba(255,255,255,0.65)", fontSize: 12.5, fontWeight: 500 }}
                      >
                        {TYPE_DESCRIPTIONS[key]}
                      </span>
                    </button>
                  ))}
                </div>
              </motion.div>

              <div style={{ height: 1, background: "rgba(255,255,255,0.07)" }} />

              {/* Browse by topic */}
              <motion.div
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <SidebarTitle icon={Tag}>Browse by topic</SidebarTitle>
                <div className="flex flex-wrap gap-1.5">
                  {BROWSE_TOPICS.map((topic) => {
                    const isActive = activeTopic === topic;
                    return (
                      <button
                        key={topic}
                        onClick={() => handleTopicClick(topic)}
                        className="px-3 py-1.5 transition-all duration-200"
                        style={{
                          background:    isActive ? "rgba(232,115,21,0.12)" : "rgba(255,255,255,0.03)",
                          border:        `1px solid ${isActive ? "rgba(232,115,21,0.4)" : "rgba(255,255,255,0.09)"}`,
                          color:         isActive ? "#e87315" : "rgba(255,255,255,0.7)",
                          fontSize:      12,
                          fontWeight:    600,
                          letterSpacing: "0.02em",
                        }}
                        onMouseEnter={e => {
                          if (!isActive) {
                            e.currentTarget.style.borderColor = 'rgba(232,115,21,0.3)';
                            e.currentTarget.style.color = 'rgba(255,255,255,0.9)';
                          }
                        }}
                        onMouseLeave={e => {
                          if (!isActive) {
                            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.09)';
                            e.currentTarget.style.color = 'rgba(255,255,255,0.7)';
                          }
                        }}
                      >
                        {topic}
                      </button>
                    );
                  })}
                </div>
              </motion.div>

              <div style={{ height: 1, background: "rgba(255,255,255,0.07)" }} />

              {/* Build in public promo */}
              <motion.div
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="relative overflow-hidden"
                style={{
                  background: "rgba(232,115,21,0.04)",
                  border:     "1px solid rgba(232,115,21,0.18)",
                  borderLeft: "3px solid #e87315",
                  padding:    "20px",
                }}
              >
                <div
                  className="absolute -top-10 -right-10 w-28 h-28 rounded-full pointer-events-none"
                  style={{ background: "radial-gradient(circle, rgba(232,115,21,0.1) 0%, transparent 70%)" }}
                />
                <div
                  className="absolute top-0 right-0 w-3 h-3 pointer-events-none"
                  style={{ borderBottom: "1px solid rgba(232,115,21,0.2)", borderLeft: "1px solid rgba(232,115,21,0.2)" }}
                />

                <p style={{ color: "#e87315", fontSize: 10, fontWeight: 900, letterSpacing: "0.42em", textTransform: "uppercase", marginBottom: 10 }}>
                  Build in public
                </p>
                <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 13, fontWeight: 400, lineHeight: 1.8 }}>
                  Every update puts your project in front of mentors and investors who are watching right now.
                </p>

                <button
                  onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="mt-4 flex items-center gap-1.5 transition-opacity hover:opacity-60"
                  style={{ color: "#e87315", fontSize: 10, fontWeight: 900, letterSpacing: "0.28em", textTransform: "uppercase" }}
                >
                  <Zap size={10} />
                  Post your first update
                </button>
              </motion.div>

            </aside>
          </div>
        </div>
      </div>
    </>
  );
};

export { QuickPulsePost, PulseFeed};
export default PulseFeed;