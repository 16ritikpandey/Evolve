import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Eye, Heart, ArrowRight, TrendingUp, Lock, Eye as EyeIcon, Globe } from 'lucide-react';

const ExplorePreview = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [likedProjects, setLikedProjects] = useState({});
    const navigate = useNavigate();
    const { user } = useAuth();

    useEffect(() => {
        const fetchTrendingProjects = async () => {
            try {
                const response = await projectAPI.getAll({ 
                    page: 1, 
                    limit: 2, 
                    tab: 'trending' 
                });
                
                const rawData = response.data;
                const projectsArray = Array.isArray(rawData?.projects) 
                    ? rawData.projects 
                    : Array.isArray(rawData) ? rawData : (rawData.data || []);
                
                setProjects(projectsArray);

                const initialLikes = {};
                projectsArray.forEach(p => {
                    initialLikes[p._id] = p.likes?.includes(user?._id);
                });
                setLikedProjects(initialLikes);

            } catch (error) {
                console.error("Failed to fetch trending projects:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchTrendingProjects();
    }, [user?._id]);

    const handleToggleLike = async (projectId) => {
        try {
            await projectAPI.toggleLike(projectId);
            setLikedProjects(prev => ({ ...prev, [projectId]: !prev[projectId] }));
            setProjects(prev =>
                prev.map(p =>
                    p._id === projectId
                        ? {
                            ...p, likes: likedProjects[projectId]
                                ? p.likes.filter(id => id !== user?._id && id !== 'me')
                                : [...(p.likes || []), user?._id || 'me']
                        }
                        : p
                )
            );
        } catch (err) {
            console.error('Failed to toggle like:', err);
        }
    };

    const handleVisibilityChange = async (e, projectId, newVisibility) => {
        e.stopPropagation();
        try {
            await projectAPI.updateVisibility(projectId, newVisibility);
            setProjects(prev =>
                prev.map(p => p._id === projectId ? { ...p, visibility: newVisibility } : p)
            );
        } catch (err) {
            console.error('Failed to update visibility:', err);
        }
    };

    const getVisibilityConfig = (visibility) => {
        switch (visibility) {
            case 'public':
                return { label: 'Public', Icon: Globe, badgeClass: 'bg-green-500/15 text-green-400 border-green-500/30' };
            case 'mentor_investor':
                return { label: 'Mentor & Investor', Icon: EyeIcon, badgeClass: 'bg-purple-500/15 text-purple-400 border-purple-500/30' };
            case 'private':
            default:
                return { label: 'Private', Icon: Lock, badgeClass: 'bg-white/10 text-white/40 border-white/20' };
        }
    };

    const VISIBILITY_OPTIONS = ['private', 'mentor_investor', 'public'];

    return (
        <div className="card-structured overflow-hidden p-0 relative rounded-2xl sm:rounded-4xl border border-white/10 bg-[#080808]">

            {/* Trending Header Section */}
            <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between bg-[#0c0c0c]">
                <div className="flex items-center gap-3">
                    <div className="w-1.5 h-5 bg-[#e87315]" />
                    <h2 className="text-base sm:text-lg font-black text-white uppercase tracking-tight">
                        Trending Projects
                    </h2>
                </div>
                <TrendingUp size={18} className="text-[#e87315]" />
            </div>

            {/* Project Cards (Restored Original Horizontal Design) */}
            <div className="p-0 flex flex-col">
                {loading ? (
                    <div className="flex flex-col">
                        {[1, 2].map(i => (
                            <div key={i} className="h-48 sm:h-36 bg-[#0c0c0c] border-b border-white/10 last:border-b-0 animate-pulse relative">
                                <div className="absolute top-0 left-0 w-[2px] h-full bg-white/10" />
                            </div>
                        ))}
                    </div>
                ) : projects.map((project, index) => {
                    
                    const isOwner = user && (
                        project.creator?._id?.toString() === user._id?.toString() ||
                        project.creator?.toString() === user._id?.toString()
                    );
                    const visConfig = getVisibilityConfig(project.visibility || 'public');
                    const VisIcon = visConfig.Icon;

                    return (
                        <div
                            key={project._id}
                            onClick={() => navigate(`/dashboard/project/${project._id}`)}
                            className="group cursor-pointer bg-[#0c0c0c] border-b border-white/10 last:border-b-0 hover:border-[#e87315]/40 transition-all duration-500 relative overflow-hidden flex flex-col sm:flex-row min-h-[11rem] sm:min-h-[9rem]"
                        >
                            {/* Structural Status Bar */}
                            <div className="absolute left-0 top-0 w-[2px] h-0 group-hover:h-full bg-[#e87315] transition-all duration-700 z-10" />

                            {/* Image Node (Technical Frame) */}
                            <div className="relative w-full sm:w-48 h-40 sm:h-auto overflow-hidden border-b sm:border-b-0 sm:border-r border-white/10 shrink-0">
                                {project.images?.[0] ? (
                                    <img
                                        src={project.images[0]}
                                        alt={project.title}
                                        className="w-full h-full object-cover opacity-60 group-hover:opacity-100 group-hover:scale-110 transition-all duration-1000"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-[#111] flex items-center justify-center">
                                        <div className="w-5 h-5 border border-white/20 rotate-45" />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-black/80 sm:from-black/40 to-transparent" />
                            </div>

                            {/* Data Node */}
                            <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between relative z-10">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="space-y-1.5 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] sm:text-xs font-black text-[#e87315] opacity-90 uppercase tracking-widest whitespace-nowrap">
                                                TREND_{index.toString().padStart(2, '0')}
                                            </span>
                                            <div className="h-[1px] w-6 bg-white/30 shrink-0" />
                                        </div>
                                        <h3 className="text-sm sm:text-base font-black text-white uppercase tracking-tight group-hover:text-[#e87315] transition-colors truncate">
                                            {project.title?.replace(/\s+/g, '_')}
                                        </h3>
                                        <p className="text-xs sm:text-[13px] text-white/70 font-medium tracking-wide italic line-clamp-1 sm:line-clamp-2">
                                            {project.tagline}
                                        </p>
                                    </div>

                                    {/* Badges Container */}
                                    <div className="flex flex-col items-end gap-2 shrink-0">
                                        {/* Stage Badge */}
                                        <div className="px-3 py-1.5 border border-white/20 group-hover:border-[#e87315]/50 transition-colors bg-white/[0.02]">
                                            <span className="text-[9px] sm:text-[10px] font-black text-white/90 group-hover:text-[#e87315] uppercase tracking-[0.2em]">
                                                {project.stage || 'STABLE'}
                                            </span>
                                        </div>

                                        {/* Visibility Settings (Only for Owner) */}
                                        {isOwner && (
                                            <div className="relative group/vis" onClick={e => e.stopPropagation()}>
                                                <div className={`flex items-center gap-1.5 px-3 py-1.5 border text-[8px] font-black uppercase tracking-widest transition-colors ${visConfig.badgeClass}`}>
                                                    <VisIcon size={10} strokeWidth={2.5} />
                                                    <span>{visConfig.label}</span>
                                                </div>

                                                <div className="absolute top-full right-0 mt-1 opacity-0 group-hover/vis:opacity-100 pointer-events-none group-hover/vis:pointer-events-auto transition-opacity z-20 flex flex-col bg-[#080808] border border-white/10 shadow-2xl overflow-hidden min-w-[120px]">
                                                    {VISIBILITY_OPTIONS.map(v => {
                                                        const cfg = getVisibilityConfig(v);
                                                        const VIcon = cfg.Icon;
                                                        const isActive = (project.visibility || 'public') === v;
                                                        return (
                                                            <button
                                                                key={v}
                                                                onClick={e => handleVisibilityChange(e, project._id, v)}
                                                                className={`flex items-center gap-2 px-3 py-2 text-[8px] font-black uppercase tracking-wider transition-all border-b border-white/5 last:border-b-0 ${
                                                                    isActive ? 'bg-[#e87315]/10 text-[#e87315]' : 'text-white/40 hover:bg-white/5 hover:text-white'
                                                                }`}
                                                            >
                                                                <VIcon size={10} strokeWidth={2.5} />
                                                                {v === 'mentor_investor' ? 'M & I' : v}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Telemetry (Bottom Row) */}
                                <div className="flex items-center justify-between border-t border-white/10 pt-3 mt-3">
                                    <div className="flex items-center gap-5 sm:gap-8">
                                        {/* View Counter */}
                                        <div className="flex items-center gap-2 group/stat text-white/60">
                                            <Eye size={14} className="group-hover/stat:text-white transition-colors" />
                                            <span className="text-xs sm:text-[13px] font-medium tabular-nums tracking-tighter group-hover/stat:text-white transition-colors">
                                                {project.viewCount?.toLocaleString().padStart(2, '0') || '00'}
                                            </span>
                                        </div>

                                        {/* Interactive Heart Counter */}
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); handleToggleLike(project._id); }} 
                                            className="flex items-center gap-2 group/like text-white/60 hover:text-red-500 transition-colors"
                                        >
                                            <Heart 
                                                size={13} 
                                                fill={likedProjects[project._id] ? 'currentColor' : 'none'} 
                                                className={`transition-all duration-300 ${likedProjects[project._id] ? 'text-red-500 scale-110' : ''}`}
                                            />
                                            <span className={`text-xs sm:text-[13px] font-medium tabular-nums tracking-tighter ${likedProjects[project._id] ? 'text-red-500' : ''}`}>
                                                {project.likes?.length.toString().padStart(2, '0') || '00'}
                                            </span>
                                        </button>
                                    </div>

                                    {/* Dynamic Progress Tick */}
                                    <div className="w-2 h-2 bg-white/30 group-hover:bg-[#e87315] group-hover:rotate-90 transition-all duration-500" />
                                </div>
                            </div>

                            {/* Background Identification Decal */}
                            <div className="absolute top-0 right-0 p-2 opacity-[0.05] group-hover:opacity-[0.08] transition-opacity pointer-events-none z-0">
                                <span className="text-[40px] sm:text-[50px] font-black text-white leading-none tracking-tighter select-none">
                                    {project.title?.slice(0, 2).toUpperCase()}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Blur overlay at bottom */}
            <div className="relative border-t border-white/10 bg-[#0c0c0c] overflow-hidden group">
                {/* Background Technical Ambient */}
                {projects[0]?.images?.[0] && (
                    <div
                        className="absolute inset-0 bg-cover bg-center opacity-20 group-hover:opacity-30 transition-opacity duration-1000"
                        style={{ backgroundImage: `url(${projects[0].images[0]})` }}
                    />
                )}

                {/* Scanning Grid Overlay */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:20px_20px]" />

                {/* CTA Content */}
                <div className="relative z-10 px-4 sm:px-6 py-8 sm:py-10 flex flex-col items-center text-center">
                    {/* Status Header */}
                    <div className="flex items-center gap-2 sm:gap-3 mb-3">
                        <div className="h-[1px] w-4 sm:w-6 bg-[#e87315]/70" />
                        <p className="text-[10px] sm:text-xs font-black text-[#e87315] uppercase tracking-[0.3em] sm:tracking-[0.4em]">
                            Global Discovery
                        </p>
                        <div className="h-[1px] w-4 sm:w-6 bg-[#e87315]/70" />
                    </div>

                    <h3 className="text-base sm:text-lg font-black text-white uppercase tracking-tight mb-6">
                        Explore the project directory
                    </h3>

                    {/* Architectural Button */}
                    <button
                        onClick={() => navigate('/dashboard/explore')}
                        className="relative w-full max-w-sm mx-auto group/btn"
                    >
                        <div className="absolute inset-0 bg-[#e87315]/0 group-hover/btn:bg-[#e87315] transition-all duration-300" />

                        <div className="relative z-10 py-3 sm:py-3.5 border border-white/30 group-hover/btn:border-[#e87315] flex items-center justify-center gap-3 transition-all bg-[#080808]/50 group-hover/btn:bg-transparent">
                            <span className="text-[11px] sm:text-xs font-black text-white group-hover/btn:text-black uppercase tracking-[0.2em]">
                                Explore Projects
                            </span>
                            <ArrowRight size={16} className="text-[#e87315] group-hover/btn:text-black transition-colors" />
                        </div>

                        {/* Corner Accents */}
                        <div className="absolute top-0 left-0 w-1.5 h-1.5 bg-white/50 group-hover/btn:bg-white" />
                        <div className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-white/50 group-hover/btn:bg-white" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ExplorePreview;