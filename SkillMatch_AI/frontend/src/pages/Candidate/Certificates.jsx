import { useEffect, useState } from 'react';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../hooks/useAuth';
import { Download, Award, Building, BrainCircuit, ExternalLink, CheckCircle2, Loader2 } from 'lucide-react';
import { notify } from '../../utils/notifications';
import { certificateService } from '../../services/certificateService';

export const Certificates = () => {
    const { user } = useAuth();
    const [certificates, setCertificates] = useState([]);
    const [loading, setLoading] = useState(true);

    const candidateId = user?.uid || user?.id;

    useEffect(() => {
        if (candidateId) {
            fetchCertificates();
        }
    }, [candidateId]);

    const fetchCertificates = async () => {
        try {
            const data = await certificateService.getCandidateCertificates(candidateId);
            setCertificates(data);
        } catch (error) {
            console.error("Failed to fetch certificates:", error);
            notify.error("Failed to sync credential wallet");
        } finally {
            setLoading(false);
        }
    };

    const downloadPdf = (certId) => {
        window.open(certificateService.getDownloadUrl(certId), '_blank');
    };

    const verifyLink = (certId) => {
        const url = `${window.location.origin}/verify/${certId}`;
        window.open(url, '_blank');
    };

    const issueMockCredential = async () => {
        if (!candidateId) return;
        try {
            notify.success("Connecting to Verification Authority...");
            await certificateService.issueCertificate({
                candidate_id: candidateId,
                company_id: 1,
                role: 'SkillMatch Verified Professional',
                resume_score: 85,
                interview_score: 88,
                skill_match_score: 86
            });
            notify.success("Credential Secured! Refreshing Wallet...");
            await fetchCertificates();
        } catch (error) {
            console.error("Credential issuing error:", error);
            notify.error(error.message || "Failed to generate your credential");
        }
    };

    if (loading) {
        return <div className="flex justify-center py-20 animate-pulse text-gray-400">Syncing Credential Wallet...</div>;
    }

    return (
        <div className="space-y-8 max-w-6xl mx-auto pb-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
                        <Award className="w-8 h-8 text-primary" />
                        Verified Credential Wallet
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-2 text-lg">
                        Your official SkillMatch AI verified talent credentials across multiple company evaluations.
                    </p>
                </div>
                <Button variant="accent" onClick={fetchCertificates} className="shadow-sm">
                    <RefreshCw size={16} className="mr-2" /> Refresh Wallet
                </Button>
            </div>

            {certificates.length === 0 ? (
                <div className="bg-gray-50 border border-gray-200 rounded-2xl p-16 text-center">
                    <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-gray-800">No Credentials Yet!</h3>
                    <p className="text-gray-500 mt-2">Take an AI interview to unlock your first verified talent credential.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {certificates.map((cert) => (
                        <Card key={cert.certificate_id} className="overflow-hidden hover:shadow-xl transition-all duration-300 border-gray-200 group">
                            <div className="bg-gradient-to-r from-gray-50 to-white p-6 border-b border-gray-100 flex justify-between items-start">
                                <div className="flex gap-4 items-center">
                                    <div className="w-16 h-16 bg-white shadow-sm border border-gray-100 rounded-xl flex items-center justify-center p-2">
                                        <Building className="w-8 h-8 text-indigo-500" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900">{cert.company_name || 'SkillMatch Direct'}</h3>
                                        <p className="text-sm font-medium text-gray-500 flex items-center gap-1">
                                            Role: <span className="text-gray-700">{cert.role}</span>
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="inline-flex bg-green-50 text-green-700 font-bold px-3 py-1 rounded-full text-xs items-center gap-1 border border-green-200 shadow-sm">
                                        <CheckCircle2 className="w-3 h-3" /> VERIFIED
                                    </div>
                                </div>
                            </div>

                            <CardContent className="p-6">
                                <div className="grid grid-cols-3 gap-4 mb-6">
                                    <div className="bg-gray-50 rounded-lg p-3 border border-gray-100 relative overflow-hidden text-center">
                                        <p className="text-xs text-gray-500 font-semibold uppercase mb-1">Resume</p>
                                        <p className="text-xl font-black text-gray-800">{cert.resume_score}%</p>
                                    </div>
                                    <div className="bg-gray-50 rounded-lg p-3 border border-gray-100 relative overflow-hidden text-center">
                                        <p className="text-xs text-gray-500 font-semibold uppercase mb-1">Interview</p>
                                        <p className="text-xl font-black text-gray-800">{cert.interview_score}%</p>
                                    </div>
                                    <div className="bg-gray-50 rounded-lg p-3 border border-gray-100 relative overflow-hidden text-center">
                                        <p className="text-xs text-gray-500 font-semibold uppercase mb-1">Skill</p>
                                        <p className="text-xl font-black text-gray-800">{cert.skill_match_score}%</p>
                                    </div>
                                </div>

                                <div className="bg-gradient-to-tr from-primary/10 to-indigo-50 rounded-xl p-5 border border-primary/20 flex items-center justify-between mb-6">
                                    <div>
                                        <p className="text-xs text-primary font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                                            <BrainCircuit className="w-3 h-3" /> Aggregate Rating
                                        </p>
                                        <p className="text-sm text-gray-600 font-medium">Weighted AI Analysis Score</p>
                                    </div>
                                    <p className="text-4xl font-black text-primary">{cert.aggregate_score}%</p>
                                </div>

                                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                                    <div className="text-xs text-gray-400 font-medium">
                                        ID: {cert.certificate_id}
                                    </div>
                                    <div className="flex gap-2">
                                        <Button size="sm" variant="outline" onClick={() => verifyLink(cert.certificate_id)} className="text-xs bg-white">
                                            <ExternalLink size={14} className="mr-1" /> Public Link
                                        </Button>
                                        <Button size="sm" variant="accent" onClick={() => downloadPdf(cert.certificate_id)} className="text-xs shadow-sm">
                                            <Download size={14} className="mr-1" /> PDF
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};
