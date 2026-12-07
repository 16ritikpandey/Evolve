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
  Users,
  BrainCircuit,
  TrendingUp
} from 'lucide-react';
import { projectAPI, pulseAPI } from '../../services/api'; 

// ─── Constants ────────────────────────────────────────────────────────────────

const STUDENT_TYPES  = ['update', 'help', 'milestone', 'feedback', 'question'];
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

const HEADLINE_LIMIT = 120;

// ─── Main component ───────────────────────────────────────────────────────────

const QuickPulsePost = ({ onPostSuccess }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // ── ROLE CHECK: Strictly filter based on your role arrays ──
  const postTypes = useMemo(() => {
    let currentRole = user?.role?.toLowerCase() || '';
    
    // Bulletproof fallback based on active dashboard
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

  // ── Sync selected type if role object resolves after initial render ──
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
          .catch(err => console.error('Failed to load projects', err));
      }
      return () => clearTimeout(t);
    }
  }, [expanded, myProjects.length]);

  const handleOutside = useCallback((e) => {
    if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
      if (!headline && !body) setExpanded(false);
    }
  }, [headline, body]);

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

      // ── Office Hours: attach capacity + timeWindow ──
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
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mb-4 flex items-center gap-4 px-5 py-4 bg-[#0a0a0a] border border-[#22c55e]/30 shadow-lg"
            style={{ borderLeft: '3px solid #22c55e' }}
          >
            <CheckCircle2 size={18} className="text-[#22c55e] shrink-0" />
            <span className="flex-1 uppercase tracking-[0.25em] text-[#22c55e] text-[11px] font-black">
              Posted to Pulse
            </span>
            <button
              onClick={() => navigate('/dashboard/pulse')}
              className="flex items-center gap-1.5 text-[#22c55e]/70 hover:text-[#22c55e] transition-colors text-[10px] font-black tracking-widest uppercase"
            >
              View feed <ChevronRight size={12} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        layout
        className="relative overflow-hidden rounded-md shadow-2xl"
        style={{
          background: '#0b0b0b',
          border:     `1px solid ${expanded ? type.borderColor : 'rgba(255,255,255,0.12)'}`,
          borderLeft: `3px solid ${expanded ? type.color : 'rgba(232,115,21,0.6)'}`,
          transition: 'border-color 0.4s ease',
        }}
      >
        {/* Ambient glow */}
        <div
          className="pointer-events-none absolute inset-0 opacity-80"
          style={{
            backgroundImage: `radial-gradient(circle at 80% 20%, ${type.dimColor} 0%, transparent 65%)`,
            transition: 'background-image 0.5s ease',
          }}
        />

        {/* ── COLLAPSED / HEADER ROW ── */}
        <div
          className="relative flex items-center gap-4 px-5 py-5 cursor-text"
          onClick={() => !expanded && setExpanded(true)}
        >
          {/* Avatar */}
          <div
            className="relative shrink-0 overflow-hidden"
            style={{
              width: 40, height: 40,
              border: `1px solid ${expanded ? type.borderColor : 'rgba(255,255,255,0.2)'}`,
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
                <span style={{ color: '#e87315', fontWeight: 900, fontSize: 14 }}>
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
            )}
            <motion.div
              className="absolute bottom-0 right-0 shadow-[0_0_8px_rgba(0,0,0,0.8)]"
              style={{ width: 10, height: 10, background: type.color }}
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
                className="w-full bg-transparent focus:outline-none text-sm sm:text-base font-bold text-white placeholder-white/40 tracking-wide"
                style={{ caretColor: type.color }}
              />
            ) : (
              <p className="select-none uppercase text-[11px] sm:text-xs font-black tracking-widest text-white/50">
                Share an insight, milestone, ask a question...
              </p>
            )}
          </div>

          {/* Right action */}
          {expanded ? (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); reset(); }}
              className="shrink-0 p-2 text-white/50 hover:text-white hover:bg-white/5 rounded-md transition-colors"
            >
              <X size={16} />
            </button>
          ) : (
            <div className="shrink-0 flex items-center gap-2 px-4 py-2 uppercase font-black tracking-widest text-[10px] sm:text-[11px] text-[#e87315] bg-[#e87315]/10 border border-[#e87315]/30">
              <Zap size={12} strokeWidth={2.5} />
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
              transition={{ type: 'spring', stiffness: 200, damping: 25 }}
              style={{ overflow: 'hidden' }}
            >
              <div className="h-px bg-white/10 mx-5" />

              {/* ── POST TYPE SELECTOR ── */}
              <div className="px-5 pt-5 pb-4 flex flex-wrap items-center gap-2.5">
                <span className="uppercase mr-2 text-[10px] font-black tracking-[0.3em] text-white/40">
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
                      className={`relative flex items-center gap-2 px-3.5 py-2 transition-all duration-200 text-[10px] font-black uppercase tracking-widest ${
                        active
                          ? 'text-black shadow-md'
                          : 'text-white/50 bg-white/[0.04] border-white/10 hover:text-white hover:border-white/30'
                      }`}
                      style={{
                        background: active ? t.color : '',
                        border:     active ? `1px solid ${t.color}` : '1px solid rgba(255,255,255,0.1)',
                      }}
                    >
                      <Icon size={12} strokeWidth={active ? 3 : 2} />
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
                    <div className="px-5 pb-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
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
              <div className="px-5 pb-4">
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder={type.bodyPlaceholder}
                  rows={4}
                  className="w-full focus:outline-none resize-none transition-colors duration-300 p-4 text-[13px] sm:text-sm text-white/90 placeholder-white/30 font-medium tracking-wide bg-white/[0.03]"
                  style={{
                    border:     `1px solid ${body ? type.borderColor : 'rgba(255,255,255,0.1)'}`,
                    borderLeft: body ? `2px solid ${type.color}` : '1px solid rgba(255,255,255,0.1)',
                    caretColor: type.color,
                  }}
                />
              </div>

              {/* ── METADATA ROW: project link, tags, urgency, char count ── */}
              <div className="px-5 pb-5 flex flex-wrap items-center gap-4">
                {/* Project linker */}
                <div className="relative flex items-center gap-2 min-w-[200px] border-b border-white/20 pb-2 focus-within:border-white/50 transition-colors">
                  <Layers size={14} className="text-white/40 shrink-0" />
                  <select
                    value={selectedProject}
                    onChange={(e) => setSelectedProject(e.target.value)}
                    className="flex-1 bg-transparent focus:outline-none text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-white/70 appearance-none cursor-pointer"
                  >
                    <option value="" className="bg-[#0c0c0c] text-white/40">NO PROJECT LINKED</option>
                    {myProjects.map(proj => (
                      <option key={proj._id} value={proj._id} className="bg-[#0c0c0c] text-white/90">
                        LINK: {proj.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Tags */}
                <div className="relative flex items-center gap-2.5 flex-1 min-w-[150px] border-b border-white/20 pb-2 focus-within:border-white/50 transition-colors">
                  <Tag size={14} className="text-white/40 shrink-0" />
                  <input
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="TAGS: API, DESIGN..."
                    className="flex-1 bg-transparent focus:outline-none text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-white/70 placeholder-white/30"
                  />
                </div>

                {/* Urgency (help posts only) */}
                <AnimatePresence>
                  {type.id === 'help' && (
                    <motion.div
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      className="flex items-center gap-2.5 shrink-0"
                    >
                      <Clock size={12} className="text-white/40" />
                      <span className="uppercase text-[10px] font-black tracking-widest text-white/40">
                        Urgency
                      </span>
                      {URGENCY_OPTIONS.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => setUrgency(u.id)}
                          className="px-3 py-1.5 transition-all duration-200 text-[10px] font-black uppercase tracking-widest"
                          style={{
                            background: urgency === u.id ? u.color : 'transparent',
                            color:      urgency === u.id ? '#000' : 'rgba(255,255,255,0.4)',
                            border:     urgency === u.id
                              ? `1px solid ${u.color}`
                              : '1px solid rgba(255,255,255,0.15)',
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
                  className="ml-auto shrink-0 uppercase tabular-nums text-[10px] sm:text-[11px] font-black tracking-widest"
                  style={{
                    color: atLimit ? '#f43f5e' : nearLimit ? '#e87315' : 'rgba(255,255,255,0.3)',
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
                    className="px-5 pb-4 flex items-center gap-3 text-[#f43f5e]"
                  >
                    <AlertTriangle size={14} />
                    <span className="text-[11px] font-black uppercase tracking-widest">{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ── FOOTER: nav link + submit ── */}
              <div className="px-5 py-4 flex items-center justify-between gap-4 border-t border-white/10 bg-white/[0.02]">
                <button
                  type="button"
                  onClick={() => navigate('/dashboard/pulse')}
                  className="flex items-center gap-1.5 opacity-70 hover:opacity-100 text-[10px] font-black uppercase tracking-widest"
                  style={{ color: type.textColor }}
                >
                  View Pulse Feed <ChevronRight size={12} />
                </button>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={reset}
                    className="px-4 py-2 opacity-60 hover:opacity-100 text-white text-[10px] sm:text-[11px] font-black uppercase tracking-widest"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting || !headline.trim() || !body.trim()}
                    className="relative flex items-center gap-2.5 px-6 py-3 overflow-hidden transition-all duration-300 disabled:cursor-not-allowed text-[11px] font-black uppercase tracking-widest"
                    style={{
                      background: headline.trim() && body.trim() ? type.color : 'rgba(255,255,255,0.08)',
                      color:      headline.trim() && body.trim() ? '#000' : 'rgba(255,255,255,0.3)',
                    }}
                  >
                    {submitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                    {submitting ? 'Posting…' : 'Post to Pulse'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <style>{`
        @keyframes shimmer {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        input[type="datetime-local"]::-webkit-calendar-picker-indicator {
          filter: invert(0.6);
          cursor: pointer;
        }
      `}</style>
    </div>
  );
};

export default QuickPulsePost;