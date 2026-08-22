import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { ShieldCheck, User, Award, CheckCircle2, ChevronLeft, Database, AlertCircle, Loader2 } from 'lucide-react';
import Logo from '../../components/ui/Logo';
import { certificateService } from '../../services/certificateService';

export const VerifyCertificate = () => {
    const { id } = useParams();
    const [certData, setCertData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const verify = async () => {
            if (!id) return;
            setLoading(true);
            setError(null);
            try {
                const data = await certificateService.verifyCertificate(id);
                setCertData(data);
            } catch (err) {
                console.error("Verification failed:", err);
                setError(err.message || "Certificate Not Found or Invalid ID");
            } finally {
                setLoading(false);
            }
        };
        verify();
    }, [id]);

    const isVerified = certData && certData.status === 'VERIFIED';

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-[#020617] flex flex-col items-center justify-center p-6 font-sans">
                <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
                <p className="font-bold text-gray-500 uppercase tracking-widest text-xs">Verifying Certificate on SkillMatch AI Ledger...</p>
            </div>
        );
    }

    if (error || !isVerified) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-[#020617] flex flex-col items-center justify-center p-6 font-sans">
                <Link to="/" className="mb-12">
                    <Logo size={48} />
                </Link>
                <Card className="max-w-md w-full border-none shadow-2xl overflow-hidden text-center p-8 space-y-6 dark:bg-[#0f172a]">
                    <div className="w-20 h-20 bg-rose-500/10 text-rose-500 rounded-3xl flex items-center justify-center mx-auto">
                        <AlertCircle size={40} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-rose-600 uppercase">Invalid Certificate</h2>
                        <p className="text-sm text-gray-500 mt-2">
                            {error || "The requested certificate ID could not be verified on the official ledger."}
                        </p>
                    </div>
                    <Link to="/">
                        <Button className="w-full">Return Home</Button>
                    </Link>
                </Card>
            </div>
        );
    }

    const scores = certData.scores || {};

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-[#020617] flex flex-col items-center justify-center p-6 font-sans">
            <Link to="/" className="mb-12">
                <Logo size={48} />
            </Link>

            <Card className="max-w-xl w-full border-none shadow-2xl relative overflow-hidden dark:bg-[#0f172a]">
                {/* Status Banner */}
                <div className="bg-emerald-600 p-4 flex items-center justify-center gap-2 text-white font-black uppercase tracking-widest text-xs">
                    <ShieldCheck size={18} /> Official SkillMatch AI Verified Credential
                </div>

                <CardHeader className="text-center pt-12 pb-8 border-b border-gray-100 dark:border-gray-800">
                    <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-6 text-primary shadow-inner">
                        <Award size={40} />
                    </div>
                    <CardTitle className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Certification Verified</CardTitle>
                    <p className="text-gray-500 font-medium mt-1">Credential ID: <span className="text-primary font-bold">{certData.certificate_id}</span></p>
                </CardHeader>

                <CardContent className="p-8 space-y-8">
                    <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-[#111827] rounded-2xl border border-gray-100 dark:border-gray-800">
                        <div className="w-12 h-12 bg-white dark:bg-gray-800 rounded-xl flex items-center justify-center shadow-sm text-primary font-bold border border-gray-100 dark:border-gray-800 text-lg">
                            {(certData.candidate || 'C').charAt(0)}
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest mb-0.5">Certified Candidate</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white">{certData.candidate}</p>
                            <p className="text-xs text-gray-500">{certData.role} • {certData.company}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div className="p-4 rounded-3xl bg-primary/[0.03] border border-primary/10 text-center">
                            <span className="block text-2xl font-black text-primary mb-1">{scores.resume || 0}%</span>
                            <span className="text-[10px] font-black uppercase text-gray-400 tracking-tight">Resume</span>
                        </div>
                        <div className="p-4 rounded-3xl bg-purple-500/[0.03] border border-purple-500/10 text-center">
                            <span className="block text-2xl font-black text-purple-600 mb-1">{scores.interview || 0}%</span>
                            <span className="text-[10px] font-black uppercase text-gray-400 tracking-tight">Interview</span>
                        </div>
                        <div className="p-4 rounded-3xl bg-emerald-500/[0.03] border border-emerald-500/10 text-center">
                            <span className="block text-2xl font-black text-emerald-600 mb-1">{scores.overall || 0}%</span>
                            <span className="text-[10px] font-black uppercase text-gray-400 tracking-tight">Overall</span>
                        </div>
                    </div>

                    <div className="space-y-2 text-xs text-gray-500">
                        <div className="flex justify-between py-1 border-b border-gray-100 dark:border-gray-800">
                            <span className="font-bold text-gray-400">Issue Date:</span>
                            <span className="font-medium text-gray-700 dark:text-gray-300">{certData.issued_date || 'Verified'}</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-gray-100 dark:border-gray-800">
                            <span className="font-bold text-gray-400">Ledger Status:</span>
                            <span className="font-bold text-emerald-600">Tamper-Proof (Verified)</span>
                        </div>
                    </div>

                    <div className="pt-6 flex flex-col items-center gap-4 text-center border-t border-gray-100 dark:border-gray-800">
                        <Link to="/" className="text-primary font-bold text-sm flex items-center gap-2 hover:underline">
                            <ChevronLeft size={16} /> Return to SkillMatch AI
                        </Link>
                    </div>
                </CardContent>
            </Card>

            <div className="mt-8 flex flex-col items-center gap-2">
                <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest text-center">
                    © 2026 SkillMatch AI Neural Engine • Secure Verification Node
                </p>
                <p className="text-gray-400 text-[9px] font-mono tracking-tighter flex items-center gap-1 uppercase">
                    <Database size={10} /> Hash: {certData.hash || 'Verified'}
                </p>
            </div>
        </div>
    );
};

