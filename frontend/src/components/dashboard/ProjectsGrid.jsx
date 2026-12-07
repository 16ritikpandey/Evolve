import React, { useState, useEffect } from 'react';
import { Eye, Heart, ArrowRight, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { projectAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const ProjectsGrid = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const response = await projectAPI.getMyProjects();
                if (response.data.length > 0) {
                    setProject(response.data[0]);
                }
            } catch (err) {
                console.error('Failed to fetch projects:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchProjects();
    }, []);

    const getStageColor = (stage) => {
        switch (stage) {
            case 'idea': return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
            case 'prototype': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
            case 'mvp': return 'bg-[#e87315]/20 text-[#e87315] border-[#e87315]/30';
            case 'launched': return 'bg-green-500/20 text-green-300 border-green-500/30';
            default: return 'bg-white/10 text-white/70 border-white/20';
        }
    };

    return (
        <div className="card-structured overflow-hidden p-0 relative rounded-2xl sm:rounded-4xl border border-white/10 bg-[#080808]">
            
            {/* Header Section */}
            <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between bg-[#0c0c0c]">
                <div className="flex items-center gap-3 sm:gap-4">
                    <div className="w-1.5 h-6 bg-[#e87315]" />
                    <div>
                        <h2 className="text-base sm:text-lg font-black text-white uppercase tracking-tighter italic leading-none">
                            Active Deployment
                        </h2>
                        <p className="text-[9px] sm:text-[10px] font-bold text-white/40 uppercase tracking-widest mt-1">
                            Your most recent project
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => navigate('/dashboard/project')}
                    className="px-4 py-2 sm:py-2.5 bg-white/[0.02] hover:bg-[#e87315]/10 border border-white/10 hover:border-[#e87315]/30 flex items-center gap-2 transition-all group/btn"
                >
                    <Settings size={14} className="text-white/40 group-hover/btn:text-[#e87315] transition-colors" />
                    <span className="text-[9px] sm:text-[10px] font-black text-white/60 group-hover/btn:text-[#e87315] uppercase tracking-widest transition-colors hidden sm:inline">Manage</span>
                </button>
            </div>

            {/* Project Body */}
            <div className="p-0 bg-[#0c0c0c]">
                {loading ? (
                    <div className="h-48 sm:h-64 bg-[#0c0c0c] animate-pulse relative">
                        <div className="absolute top-0 left-0 w-[2px] h-full bg-white/10" />
                    </div>
                ) : project ? (
                    <div
                        onClick={() => navigate(`/dashboard/project/${project._id}`)}
                        className="group cursor-pointer bg-[#0c0c0c] hover:bg-[#0f0f0f] transition-all duration-500 relative overflow-hidden flex flex-col md:flex-row min-h-[14rem]"
                    >
                        {/* Structural Status Bar */}
                        <div className="absolute left-0 top-0 w-[2px] h-0 group-hover:h-full bg-[#e87315] transition-all duration-700 z-10" />

                        {/* Image Node */}
                        <div className="relative w-full md:w-72 lg:w-80 h-48 md:h-auto overflow-hidden border-b md:border-b-0 md:border-r border-white/10 shrink-0">
                            {project.images?.[0] ? (
                                <img
                                    src={project.images[0]}
                                    className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-all duration-1000 scale-105 group-hover:scale-100"
                                    alt={project.title}
                                />
                            ) : (
                                <div className="w-full h-full bg-[#111] flex items-center justify-center">
                                    <div className="w-6 h-6 border border-white/20 rotate-45" />
                                </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-[#0c0c0c]/90 md:from-[#0c0c0c]/60 to-transparent" />
                            
                            {/* Stage Badge (Top Left) */}
                            <div className="absolute top-0 left-0">
                                <span className={`px-4 sm:px-5 py-2 text-[10px] sm:text-[11px] font-black uppercase italic tracking-[0.2em] inline-block border-b border-r border-white/10 ${getStageColor(project.stage)}`}>
                                    {project.stage || 'IDEA'}
                                </span>
                            </div>
                        </div>

                        {/* Data Node */}
                        <div className="flex-1 p-5 sm:p-6 md:p-8 flex flex-col justify-between relative z-10">
                            {/* Grid Background */}
                            <div className="absolute inset-0 opacity-[0.03] pointer-events-none hidden sm:block" style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '24px 24px' }} />

                            <div className="relative z-10 flex justify-between items-start gap-4 mb-4">
                                <div className="space-y-1.5 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] sm:text-xs font-black text-[#e87315] opacity-90 uppercase tracking-widest whitespace-nowrap">
                                            PRIMARY_ASSET
                                        </span>
                                        <div className="h-[1px] w-8 bg-white/20 shrink-0" />
                                    </div>
                                    <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-white group-hover:text-[#e87315] transition-colors uppercase tracking-tight truncate">
                                        {project.title}
                                    </h3>
                                    <p className="text-xs sm:text-sm text-white/60 font-medium tracking-wide italic line-clamp-2">
                                        {project.tagline}
                                    </p>
                                </div>

                                {/* Owner Badge */}
                                <div className="flex flex-col items-end gap-2 shrink-0">
                                    <div className="px-3 py-1.5 border border-[#e87315]/30 bg-[#e87315]/10 text-[#e87315]">
                                        <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em]">Owner</span>
                                    </div>
                                </div>
                            </div>

                            {/* Category Shortcut */}
                            <div className="relative z-10 hidden sm:flex items-center gap-2 mb-6">
                                <span className="text-[9px] font-black text-white/40 uppercase tracking-widest border border-white/10 px-3 py-1 bg-white/[0.02]">
                                    {project.category || 'General'}
                                </span>
                            </div>

                            {/* Telemetry (Bottom Row) */}
                            <div className="flex items-center justify-between border-t border-white/10 pt-4 mt-auto relative z-10">
                                <div className="flex items-center gap-6 sm:gap-8">
                                    {/* View Counter */}
                                    <div className="flex items-center gap-2 group/stat text-white/60">
                                        <Eye size={16} className="group-hover/stat:text-[#e87315] transition-colors" />
                                        <span className="text-sm font-medium tabular-nums tracking-tighter group-hover/stat:text-white transition-colors">
                                            {project.viewCount?.toLocaleString().padStart(2, '0') || '00'}
                                        </span>
                                    </div>

                                    {/* Heart Counter */}
                                    <div className="flex items-center gap-2 group/like text-white/60">
                                        <Heart size={15} fill={project.likes?.length > 0 ? 'currentColor' : 'none'} className={project.likes?.length > 0 ? 'text-[#e87315]' : ''} />
                                        <span className={`text-sm font-medium tabular-nums tracking-tighter ${project.likes?.length > 0 ? 'text-[#e87315]' : ''}`}>
                                            {project.likes?.length.toString().padStart(2, '0') || '00'}
                                        </span>
                                    </div>
                                </div>

                                {/* Dynamic Progress Tick */}
                                <div className="flex items-center gap-3">
                                    <span className="text-[9px] font-black text-white/30 uppercase tracking-widest group-hover:text-[#e87315] transition-colors hidden sm:inline">View Asset</span>
                                    <div className="w-2 h-2 bg-white/20 group-hover:bg-[#e87315] transition-all duration-500 group-hover:rotate-90" />
                                </div>
                            </div>

                            {/* Background Identification Decal */}
                            <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity pointer-events-none z-0">
                                <span className="text-[80px] font-black text-white leading-none tracking-tighter select-none">
                                    {project.title?.slice(0, 2).toUpperCase()}
                                </span>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div
                        onClick={() => navigate('/dashboard/create')}
                        className="h-32 sm:h-48 flex flex-col items-center justify-center bg-[#0c0c0c] border-b border-transparent relative group cursor-pointer hover:bg-white/[0.02] transition-all"
                    >
                        <div className="absolute top-2 left-2 w-1.5 h-1.5 bg-white/20 group-hover:bg-[#e87315] transition-colors" />
                        <div className="absolute bottom-2 right-2 w-1.5 h-1.5 bg-white/20 group-hover:bg-[#e87315] transition-colors" />

                        <p className="text-[10px] sm:text-[11px] font-black text-white/50 uppercase tracking-[0.3em] sm:tracking-[0.5em] group-hover:text-white transition-colors text-center px-4">
                            No active deployments
                        </p>
                        <div className="flex items-center gap-2 mt-4 text-[#e87315] opacity-80 group-hover:opacity-100 transition-opacity">
                            <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.2em]">
                                Initialize new project
                            </span>
                            <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProjectsGrid;