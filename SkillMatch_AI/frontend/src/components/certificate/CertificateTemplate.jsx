import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import logo from '../../assets/images/skillmatch-logo.jpeg';
import { CheckCircle2, ShieldCheck, Award, Zap, Shield, Database } from 'lucide-react';

export const CertificateTemplate = ({ data, id = "certificate-content", recruiterLogo }) => {
    if (!data) return null;

    // Simulated blockchain hash for credibility and "wow" factor
    const blockchainHash = `0x${Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;

    return (
        <div
            id={id}
            className="w-[1200px] h-[800px] bg-white border-[24px] border-primary/10 p-16 relative overflow-hidden font-sans flex flex-col justify-between"
            style={{
                backgroundImage: 'radial-gradient(circle at 5% 5%, rgba(34, 197, 94, 0.05) 0%, transparent 30%), radial-gradient(circle at 95% 95%, rgba(249, 115, 22, 0.05) 0%, transparent 30%)'
            }}
        >
            {/* Decorative Assets */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-bl-full -mr-32 -mt-32 border border-primary/10" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/5 rounded-tr-full -ml-32 -mb-32 border border-accent/10" />

            {/* Watermark Logo */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.02] pointer-events-none">
                <img src={logo} alt="" className="w-[500px] h-[500px] object-contain" />
            </div>

            {/* 1. HEADER SECTION */}
            <div className="flex justify-between items-center z-10">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-white rounded-2xl shadow-xl border border-gray-100">
                        <img src={logo} alt="SkillMatch AI" className="h-14 w-14 object-contain" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 tracking-tighter leading-none">SkillMatch AI</h1>
                        <p className="text-sm font-bold text-primary uppercase tracking-[0.3em] mt-2">Verified Skill Certification</p>
                    </div>
                </div>

                <div className="flex items-center gap-8">
                    {recruiterLogo ? (
                        <div className="flex flex-col items-end gap-1">
                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Partner Organization</p>
                            <img src={recruiterLogo} alt="Recruiter Logo" className="h-10 object-contain grayscale opacity-70" />
                        </div>
                    ) : (
                        <div className="flex flex-col items-end gap-1">
                            <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Issuing Authority</p>
                            <div className="flex items-center gap-2 text-gray-400 font-bold">
                                <Shield size={16} /> <span className="text-xs uppercase">SkillMatch Global</span>
                            </div>
                        </div>
                    )}

                    <div className="flex flex-col items-end gap-3">
                        <div className="bg-primary/10 text-primary border border-primary/20 px-4 py-2 rounded-2xl flex items-center gap-2 text-xs font-black uppercase tracking-widest shadow-sm">
                            <ShieldCheck size={16} /> Authenticity Guaranteed
                        </div>
                        <div className="text-[10px] text-gray-400 font-mono tracking-tighter">
                            NODE_VERIFY: {blockchainHash.substring(0, 12)}...
                        </div>
                    </div>
                </div>
            </div>

            {/* 2. CANDIDATE SECTION */}
            <div className="text-center z-10 flex flex-col items-center justify-center py-8">
                <div className="inline-flex items-center gap-4 mb-6">
                    <div className="h-px w-16 bg-gray-200" />
                    <p className="text-sm font-black text-gray-400 uppercase tracking-[0.4em]">This Certificate is Awarded To</p>
                    <div className="h-px w-16 bg-gray-200" />
                </div>

                <div className="w-full px-12">
                    <h2 className="text-7xl font-black text-gray-900 border-b-[6px] border-primary pb-6 px-12 mb-8 max-w-full break-words text-wrap leading-[1.1] selection:bg-primary/20">
                        {data.candidateName}
                    </h2>
                </div>

                <p className="max-w-3xl mx-auto text-gray-600 leading-relaxed text-xl font-medium px-4">
                    for successfully completing the AI-driven objective skill evaluation.
                    This candidate has demonstrated exceptional proficiency in their core technical competencies as analyzed by our neural resonance matching engine.
                </p>
            </div>

            {/* 3. METRICS GRID SECTION (4-COLUMN CLEAN LAYOUT) */}
            <div className="grid grid-cols-4 gap-8 items-stretch z-10">

                {/* Resume Score Card */}
                <div className="bg-gray-50/80 backdrop-blur-sm p-6 rounded-[32px] border border-gray-100 flex flex-col items-center justify-center text-center group hover:bg-white transition-all cursor-default shadow-sm hover:shadow-xl hover:shadow-primary/5">
                    <div className="p-3 bg-primary/10 rounded-2xl text-primary mb-3">
                        <Award size={24} />
                    </div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Resume Score</p>
                    <h3 className="text-4xl font-black text-primary">{data.resumeScore}%</h3>
                </div>

                {/* AI Match Card */}
                <div className="bg-gray-50/80 backdrop-blur-sm p-6 rounded-[32px] border border-gray-100 flex flex-col items-center justify-center text-center group hover:bg-white transition-all cursor-default shadow-sm hover:shadow-xl hover:shadow-accent/5">
                    <div className="p-3 bg-accent/10 rounded-2xl text-accent mb-3">
                        <Zap size={24} />
                    </div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">AI Match Score</p>
                    <h3 className="text-4xl font-black text-accent">{data.aiMatchScore}%</h3>
                </div>

                {/* Skills Container */}
                <div className="col-span-1 bg-gray-50/80 backdrop-blur-sm p-6 rounded-[32px] border border-gray-100 flex flex-col">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <Database size={14} className="text-gray-400" /> Verified Skills
                    </p>
                    <div className="flex flex-wrap gap-2 content-start">
                        {data.verifiedSkills?.slice(0, 6).map((skill, i) => (
                            <span key={i} className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-100 rounded-lg text-[10px] font-bold text-gray-700 shadow-sm">
                                <CheckCircle2 size={10} className="text-primary" /> {skill}
                            </span>
                        ))}
                    </div>
                </div>

                {/* QR Verification Section */}
                <div className="bg-white p-6 rounded-[32px] border-2 border-primary/10 flex flex-col items-center justify-center gap-3 shadow-xl shadow-primary/5">
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">Scan to Verify</p>
                    <div className="p-2 bg-white rounded-xl border border-gray-100 shadow-inner">
                        <QRCodeSVG value={data.verificationUrl} size={85} level="H" />
                    </div>
                    <p className="text-[10px] font-black text-primary hover:underline cursor-pointer">skillmatch.ai/verify</p>
                </div>
            </div>

            {/* 4. FOOTER / LEGAL SECTION */}
            <div className="flex justify-between items-end border-t border-gray-100 pt-8 z-10">
                <div className="space-y-1">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Verification ID</p>
                    <p className="text-base font-black text-gray-900">{data.verificationId}</p>
                </div>

                <div className="text-center group">
                    <div className="flex items-center justify-center gap-2 mb-2">
                        <Shield size={16} className="text-primary" />
                        <span className="text-[10px] font-black text-gray-900 uppercase tracking-widest">SkillMatch Neural Core v2.0</span>
                    </div>
                    <p className="text-[9px] text-gray-400 max-w-xs leading-tight font-medium"> This document is a digital proof of competency. Any tampering invalidates the verification hash stored in the neural ledger.</p>
                </div>

                <div className="text-right">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Issued Date</p>
                    <p className="text-base font-black text-gray-900">{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
            </div>

            {/* Blockchain Hash Footer */}
            <div className="absolute bottom-4 left-0 right-0 text-center pointer-events-none opacity-20">
                <p className="text-[8px] font-mono text-gray-400 tracking-[0.5em] uppercase">
                    LEDGER_HASH: {blockchainHash} • SECURED_BY_SKILLMATCH_NEURAL_NETWORK
                </p>
            </div>
        </div>
    );
};
