import { useState } from 'react';
import { useForm, FormProvider, useFormContext } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
    User, Mail, Phone, Lock, Eye, EyeOff, Briefcase,
    GraduationCap, ChevronRight, ChevronLeft, Check,
    Upload, Link as LinkIcon, BadgeCheck, Sparkles, Loader2,
    Building2, Calendar, Award, Trash2, Plus
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { Progress } from '../../components/ui/Progress';
import { Badge } from '../../components/ui/Badge';
import { notify } from '../../utils/notifications';
import { authService } from '../../services/authService';
import { resumeService } from '../../services/resumeService';

// --- Validation Schema ---
const signupSchema = z.object({
    name: z.string().min(3, 'Name is too short'),
    email: z.string().email('Invalid email address'),
    phone: z.string().min(10, 'Invalid phone number'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Please confirm your password'),
    role: z.enum(['CANDIDATE', 'RECRUITER']),
    candidate_type: z.enum(['fresher', 'experienced']).optional(),
    college: z.string().optional(),
    degree: z.string().optional(),
    department: z.string().optional(),
    cgpa: z.string().optional(),
    twelfthPercentage: z.string().optional(),
    backlogs: z.string().optional(),
    graduationYear: z.string().optional(),
    currentCompany: z.string().optional(),
    totalExperience: z.string().optional(),
    achievements: z.string().optional(),
    projects: z.string().optional(),
    linkedin: z.string().url('Invalid LinkedIn URL').or(z.literal('')).optional(),
    portfolio: z.string().url('Invalid Portfolio URL').or(z.literal('')).optional(),
    companyName: z.string().optional(),
    companyWebsite: z.string().optional(),
    designation: z.string().optional(),
    location: z.string().optional(),
    hiringNeeds: z.string().optional()
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"]
});

const SKILL_DATABASE = [
    "Python", "JavaScript", "React", "Node.js", "SQL", "AWS", "Docker", "Machine Learning",
    "Tailwind CSS", "TypeScript", "Next.js", "PostgreSQL", "MongoDB", "Java", "C++", "C#",
    "Go", "NLP", "Deep Learning", "Git", "Kubernetes", "Figma", "Redux", "GraphQL"
];

const COMPANY_DATABASE = [
    "Google", "Microsoft", "Amazon", "Apple", "Meta", "Netflix", "Tesla", "Adobe", "Salesforce",
    "IBM", "Oracle", "SAP", "NVIDIA", "Intel", "Samsung", "TCS", "Infosys", "Wipro", "Accenture",
    "Cognizant", "Capgemini", "Uber", "Lyft", "Airbnb", "SpaceX", "Stripe", "Palantir", "Zomato",
    "Swiggy", "Paytm", "Flipkart", "Reliance", "Other"
];

// --- STEP COMPONENTS (Moved OUTSIDE for React performance/focus safety) ---

const Step1 = ({ showPassword, setShowPassword }) => {
    const { register, watch, formState: { errors } } = useFormContext();
    const selectedRole = watch('role');

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                Create {selectedRole === 'RECRUITER' ? 'Recruiter' : 'Candidate'} Profile
            </h2>

            {/* Role Selection Tabs */}
            <div className="flex bg-gray-100 dark:bg-cardDark rounded-full p-1 relative border border-gray-100 dark:border-gray-800 mb-6">
                <label className={`flex-1 cursor-pointer text-center py-2 text-sm font-medium rounded-full transition-all duration-300 z-10 ${selectedRole === 'CANDIDATE' ? 'bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'}`}>
                    <input type="radio" value="CANDIDATE" {...register('role')} className="hidden" />
                    Candidate
                </label>
                <label className={`flex-1 cursor-pointer text-center py-2 text-sm font-medium rounded-full transition-all duration-300 z-10 ${selectedRole === 'RECRUITER' ? 'bg-white dark:bg-slate-700 shadow-sm text-gray-900 dark:text-white' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'}`}>
                    <input type="radio" value="RECRUITER" {...register('role')} className="hidden" />
                    Recruiter
                </label>
            </div>

            <div className="space-y-4">
                <div>
                    <div className="relative">
                        <User className="absolute left-3 top-3 text-gray-400" size={18} />
                        <Input placeholder="Full Name" {...register('name')} className="pl-10 h-12" />
                    </div>
                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
                </div>
                <div>
                    <div className="relative">
                        <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
                        <Input type="email" placeholder="Email" {...register('email')} className="pl-10 h-12" />
                    </div>
                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                </div>
                <div>
                    <div className="relative">
                        <Phone className="absolute left-3 top-3 text-gray-400" size={18} />
                        <Input placeholder="Phone Number" {...register('phone')} className="pl-10 h-10" />
                    </div>
                    {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
                </div>
                <div>
                    <div className="relative">
                        <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
                        <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="Create Password"
                            {...register('password')}
                            className="pl-10 h-12"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                    {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                </div>
                <div>
                    <div className="relative">
                        <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
                        <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="Confirm Password"
                            {...register('confirmPassword')}
                            className="pl-10 h-12"
                        />
                    </div>
                    {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>}
                </div>
            </div>
        </div>
    );
};

const Step2 = ({ onNextStep }) => {
    const { watch, setValue } = useFormContext();
    const candidateType = watch('candidate_type');

    return (
        <div className="space-y-6 text-center">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Are you a fresher or experienced?</h2>
            <div className="grid grid-cols-1 gap-4">
                <button
                    type="button"
                    onClick={() => { setValue('candidate_type', 'fresher'); onNextStep(); }}
                    className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-4 ${candidateType === 'fresher' ? 'border-primary bg-primary/5' : 'border-gray-100 hover:border-primary/20 bg-white dark:bg-gray-800'}`}
                >
                    <div className="p-4 bg-blue-100 dark:bg-blue-900/30 rounded-full text-blue-600">
                        <GraduationCap size={32} />
                    </div>
                    <div>
                        <p className="font-bold text-lg dark:text-white">College Student / Fresher</p>
                        <p className="text-sm text-gray-500">I am currently studying or recently graduated</p>
                    </div>
                </button>
                <button
                    type="button"
                    onClick={() => { setValue('candidate_type', 'experienced'); onNextStep(); }}
                    className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-4 ${candidateType === 'experienced' ? 'border-primary bg-primary/5' : 'border-gray-100 hover:border-primary/20 bg-white dark:bg-gray-800'}`}
                >
                    <div className="p-4 bg-orange-100 dark:bg-orange-900/30 rounded-full text-orange-600">
                        <Briefcase size={32} />
                    </div>
                    <div>
                        <p className="font-bold text-lg dark:text-white">Working Professional</p>
                        <p className="text-sm text-gray-500">I have professional work experience</p>
                    </div>
                </button>
            </div>
        </div>
    );
};

const Step3 = () => {
    const { register, watch, setValue, formState: { errors } } = useFormContext();
    const candidateType = watch('candidate_type');
    const companyValue = watch('currentCompany') || '';
    const [companySuggestions, setCompanySuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);

    const handleCompanyInputChange = (e) => {
        const val = e.target.value;
        setValue('currentCompany', val);
        if (val.length > 1) {
            const filtered = COMPANY_DATABASE.filter(c =>
                c.toLowerCase().includes(val.toLowerCase())
            ).slice(0, 5);
            setCompanySuggestions(filtered);
            setShowSuggestions(true);
        } else {
            setCompanySuggestions([]);
            setShowSuggestions(false);
        }
    };

    const selectCompany = (company) => {
        setValue('currentCompany', company);
        setCompanySuggestions([]);
        setShowSuggestions(false);
    };

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                {candidateType === 'fresher' ? 'Education Details' : 'Professional Experience'}
            </h2>
            <p className="text-sm text-gray-500 mb-6 font-medium">Step 3/5: {candidateType === 'fresher' ? 'Tell us about your college' : 'Your current career status'}</p>

            {candidateType === 'fresher' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest pl-1 mb-1">College Name</label>
                        <Input placeholder="e.g. Sri Krishna College Of Technology" {...register('college')} className="h-12" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest pl-1 mb-1">Degree</label>
                        <Input placeholder="e.g. B.Tech" {...register('degree')} className="h-12" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest pl-1 mb-1">Department</label>
                        <Input placeholder="e.g. Information Technology" {...register('department')} className="h-12" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest pl-1 mb-1">CGPA (out of 10)</label>
                        <Input type="number" step="0.01" placeholder="e.g. 8.5" {...register('cgpa')} className="h-12" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest pl-1 mb-1">12th Percentage (%)</label>
                        <Input type="number" placeholder="e.g. 86" {...register('twelfthPercentage')} className="h-12" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest pl-1 mb-1">Current Backlogs</label>
                        <Input type="number" placeholder="e.g. 0" {...register('backlogs')} className="h-12" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest pl-1 mb-1">Graduation Year</label>
                        <Input type="number" placeholder="e.g. 2026" {...register('graduationYear')} className="h-12" />
                    </div>
                </div>
            ) : (
                <div className="space-y-4">
                    <div className="relative">
                        <Building2 className="absolute left-3 top-3 text-gray-400" size={18} />
                        <Input
                            placeholder="Current/Last Company"
                            {...register('currentCompany')}
                            onChange={handleCompanyInputChange}
                            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                            onFocus={() => { if (companyValue.length > 1) setShowSuggestions(true); }}
                            className="pl-10 h-12"
                        />
                        <AnimatePresence>
                            {showSuggestions && companySuggestions.length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="absolute z-20 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl shadow-xl overflow-hidden"
                                >
                                    {companySuggestions.map(c => (
                                        <button
                                            key={c}
                                            type="button"
                                            onClick={() => selectCompany(c)}
                                            className="w-full text-left px-10 py-3 hover:bg-primary/5 transition-colors text-sm font-semibold dark:text-gray-100"
                                        >
                                            {c}
                                        </button>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                    {errors.currentCompany && <p className="text-red-500 text-xs mt-1">{errors.currentCompany.message}</p>}

                    <div className="relative">
                        <Calendar className="absolute left-3 top-3 text-gray-400" size={18} />
                        <Input type="number" placeholder="Total Experience (Years)" {...register('totalExperience')} className="pl-10 h-12" />
                    </div>
                    <textarea
                        className="w-full min-h-[100px] p-4 rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary/20 transition-all outline-none text-gray-700 dark:text-gray-200"
                        placeholder="Key Achievements..."
                        {...register('achievements')}
                    />
                    <textarea
                        className="w-full min-h-[100px] p-4 rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary/20 transition-all outline-none text-gray-700 dark:text-gray-200"
                        placeholder="Notable Projects..."
                        {...register('projects')}
                    />
                </div>
            )}
        </div>
    );
};

const Step4 = ({ skills, skillInput, suggestions, handleSkillInput, addSkill, removeSkill, handleFileChange, resumeFile }) => {
    const { register } = useFormContext();
    return (
        <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Skills & Resume</h2>

            <div className="space-y-6">
                <div className="relative">
                    <div className="flex gap-2">
                        <Input
                            placeholder="Add Skills (e.g. Python, React)"
                            value={skillInput}
                            onChange={handleSkillInput}
                            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(skillInput); } }}
                            className="h-12"
                        />
                        <Button type="button" onClick={() => addSkill(skillInput)} size="icon" className="h-12 w-12 shrink-0">
                            <Plus size={20} />
                        </Button>
                    </div>

                    <AnimatePresence>
                        {suggestions.length > 0 && (
                            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="absolute z-20 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl shadow-xl overflow-hidden">
                                {suggestions.map(s => (
                                    <button
                                        key={s}
                                        type="button"
                                        onClick={() => addSkill(s)}
                                        className="w-full text-left px-10 py-3 hover:bg-primary/5 transition-colors text-sm font-semibold dark:text-gray-100"
                                    >
                                        {s}
                                    </button>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="flex flex-wrap gap-2 mt-4">
                        {skills.map(skill => (
                            <Badge key={skill} className="gap-1 pl-3 pr-1 py-1 bg-primary/10 text-primary border-none text-xs font-bold font-sans">
                                {skill}
                                <button type="button" onClick={() => removeSkill(skill)} className="p-0.5 hover:bg-primary/20 rounded-full transition-colors"><Trash2 size={10} /></button>
                            </Badge>
                        ))}
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-500 uppercase tracking-widest pl-1">Professional Resume</label>
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl cursor-pointer hover:border-primary transition-all bg-gray-50/50 dark:bg-gray-900/20 group">
                        <input type="file" className="hidden" accept=".pdf,.doc,.docx" onChange={handleFileChange} />
                        <Upload className="text-gray-400 group-hover:text-primary transition-colors mb-2" />
                        <span className="text-sm font-medium text-gray-500 group-hover:text-primary transition-colors">
                            {resumeFile ? resumeFile.name : 'Click to upload Resume (PDF/Doc)'}
                        </span>
                    </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="relative">
                        <LinkIcon className="absolute left-3 top-3 text-gray-400" size={18} />
                        <Input placeholder="LinkedIn Profile" {...register('linkedin')} className="pl-10 h-12" />
                    </div>
                    <div className="relative">
                        <Award className="absolute left-3 top-3 text-gray-400" size={18} />
                        <Input placeholder="Portfolio / GitHub" {...register('portfolio')} className="pl-10 h-12" />
                    </div>
                </div>
            </div>
        </div>
    );
};

const Step5 = () => {
    const { watch } = useFormContext();
    const formData = watch();

    return (
        <div className="space-y-6">
            <div className="text-center space-y-2">
                <div className="inline-flex items-center justify-center p-3 bg-green-100 dark:bg-green-900/30 rounded-full text-green-600 mb-2">
                    <Sparkles size={32} />
                </div>
                <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Review & Submit</h2>
                <p className="text-gray-500 font-medium">Almost there! Verify your profile information.</p>
            </div>

            <Card className="bg-gray-50/50 dark:bg-gray-900/20 border-none shadow-none overflow-hidden p-4 space-y-3">
                <div className="flex justify-between border-b border-gray-100 dark:border-gray-800 pb-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Name</span>
                    <span className="text-sm font-bold dark:text-white uppercase tracking-tighter">{formData.name}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 dark:border-gray-800 pb-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Identity</span>
                    <span className="text-sm font-bold dark:text-white capitalize">{formData.candidate_type}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 dark:border-gray-800 pb-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Email</span>
                    <span className="text-sm font-bold dark:text-white">{formData.email}</span>
                </div>
            </Card>

            <div className="bg-primary/10 p-4 rounded-xl flex items-start gap-3">
                <div className="p-1 bg-primary rounded-full text-white mt-1 shrink-0">
                    <Check size={12} />
                </div>
                <p className="text-xs text-primary font-bold leading-relaxed">
                    By submitting, your profile will be analyzed by our AI for matching with premium job roles. You can always update these details later.
                </p>
            </div>
        </div>
    );
};

const RecruiterStep2 = () => {
    const { register } = useFormContext();
    return (
        <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Company Information</h2>
            <div className="space-y-4">
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest pl-1 mb-1">Company Name</label>
                    <Input placeholder="e.g. Acme Corp" {...register('companyName')} className="h-12" />
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest pl-1 mb-1">Company Website</label>
                    <Input placeholder="e.g. https://acme.com" {...register('companyWebsite')} className="h-12" />
                </div>
            </div>
        </div>
    );
};

const RecruiterStep3 = () => {
    const { register } = useFormContext();
    return (
        <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Role & Location</h2>
            <div className="space-y-4">
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest pl-1 mb-1">Your Designation</label>
                    <Input placeholder="e.g. Talent Acquisition Lead" {...register('designation')} className="h-12" />
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest pl-1 mb-1">Location / HQ</label>
                    <Input placeholder="e.g. San Francisco, CA" {...register('location')} className="h-12" />
                </div>
            </div>
        </div>
    );
};

const RecruiterStep4 = () => {
    const { register } = useFormContext();
    return (
        <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Hiring Needs</h2>
            <div className="space-y-4">
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest pl-1 mb-1">What are you looking to hire?</label>
                    <textarea
                        className="w-full min-h-[120px] p-4 rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 text-sm focus:ring-2 focus:ring-primary/20 transition-all outline-none text-gray-700 dark:text-gray-200"
                        placeholder="e.g. We are looking for 5 Senior React Developers and 2 Backend Engineers..."
                        {...register('hiringNeeds')}
                    />
                </div>
            </div>
        </div>
    );
};

const RecruiterStep5 = () => {
    const { watch } = useFormContext();
    const formData = watch();

    return (
        <div className="space-y-6">
            <div className="text-center space-y-2">
                <div className="inline-flex items-center justify-center p-3 bg-green-100 dark:bg-green-900/30 rounded-full text-green-600 mb-2">
                    <Sparkles size={32} />
                </div>
                <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Review & Finalize</h2>
                <p className="text-gray-500 font-medium">Almost there! Verify your recruiter profile.</p>
            </div>

            <Card className="bg-gray-50/50 dark:bg-gray-900/20 border-none shadow-none overflow-hidden p-4 space-y-3">
                <div className="flex justify-between border-b border-gray-100 dark:border-gray-800 pb-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Name</span>
                    <span className="text-sm font-bold dark:text-white uppercase tracking-tighter">{formData.name}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 dark:border-gray-800 pb-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Company</span>
                    <span className="text-sm font-bold dark:text-white">{formData.companyName || 'Not Provided'}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 dark:border-gray-800 pb-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Email</span>
                    <span className="text-sm font-bold dark:text-white">{formData.email}</span>
                </div>
            </Card>

            <div className="bg-primary/10 p-4 rounded-xl flex items-start gap-3">
                <div className="p-1 bg-primary rounded-full text-white mt-1 shrink-0">
                    <Check size={12} />
                </div>
                <p className="text-xs text-primary font-bold leading-relaxed">
                    By submitting, your account will be provisioned to match with premium candidates using our AI pipeline.
                </p>
            </div>
        </div>
    );
};

// --- MAIN SIGNUP COMPONENT ---

export const Signup = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const initialRole = searchParams.get('role') === 'RECRUITER' ? 'RECRUITER' : 'CANDIDATE';

    const [currentStep, setCurrentStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState('filling'); // filling | check-email
    const [showPassword, setShowPassword] = useState(false);

    const [skills, setSkills] = useState([]);
    const [skillInput, setSkillInput] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [resumeFile, setResumeFile] = useState(null);

    const methods = useForm({
        resolver: zodResolver(signupSchema),
        mode: 'onChange',
        defaultValues: {
            role: initialRole,
            candidate_type: 'fresher',
            backlogs: '0',
            graduationYear: new Date().getFullYear().toString(),
            password: '',
            confirmPassword: ''
        }
    });

    const { handleSubmit, trigger, watch, formState: { errors } } = methods;
    const selectedRole = watch('role');

    const nextStep = async () => {
        let fieldsToValidate = [];
        if (currentStep === 1) fieldsToValidate = ['name', 'email', 'phone', 'role', 'password', 'confirmPassword'];

        if (selectedRole === 'CANDIDATE') {
            if (currentStep === 2) fieldsToValidate = ['candidate_type'];
            if (currentStep === 3) fieldsToValidate = ['college', 'currentCompany'];
            if (currentStep === 4) fieldsToValidate = ['linkedin'];
        } else {
            if (currentStep === 2) fieldsToValidate = ['companyName', 'companyWebsite'];
            if (currentStep === 3) fieldsToValidate = ['designation', 'location'];
            if (currentStep === 4) fieldsToValidate = ['hiringNeeds'];
        }

        const result = await trigger(fieldsToValidate);

        if (result) {
            setCurrentStep(prev => Math.min(prev + 1, 5));
        }
    };

    const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

    const handleSkillInput = (e) => {
        const val = e.target.value;
        setSkillInput(val);
        if (val.length > 1) {
            const filtered = SKILL_DATABASE.filter(s =>
                s.toLowerCase().includes(val.toLowerCase()) &&
                !skills.includes(s)
            ).slice(0, 5);
            setSuggestions(filtered);
        } else setSuggestions([]);
    };

    const addSkill = (skill) => {
        if (skill && !skills.includes(skill)) {
            setSkills([...skills, skill]);
            setSkillInput('');
            setSuggestions([]);
        }
    };

    const removeSkill = (skill) => setSkills(skills.filter(s => s !== skill));

    const handleFileChange = (e) => {
        if (e.target.files[0]) {
            setResumeFile(e.target.files[0]);
            notify.success(`Resume attached`);
        }
    };

    const onSubmit = async (data) => {
        setIsLoading(true);
        try {
            const signupData = {
                ...data,
                skills: selectedRole === 'CANDIDATE' ? skills.join(', ') : ''
            };

            const res = await authService.registerUser(signupData);

            if (res.success) {
                // Handle resume upload if it exists
                if (resumeFile && selectedRole === 'CANDIDATE') {
                    try {
                        notify.loading("Uploading your resume...");
                        await resumeService.uploadResume(res.user.id, resumeFile);
                        notify.success("Resume uploaded successfully!");
                    } catch (uploadError) {
                        console.error("Resume upload failed:", uploadError);
                        notify.error("Registration success, but resume upload failed. You can upload it later.");
                    }
                }

                notify.success(`Welcome to SkillMatch, ${data.name}!`);

                // Redirect based on role
                if (data.role === 'CANDIDATE') navigate('/candidate/dashboard');
                else navigate('/recruiter/dashboard');
            }
        } catch (error) {
            console.error("Signup failed:", error);
            notify.error(error.message || "Registration failed");
        } finally {
            setIsLoading(false);
        }
    };

    const onError = (errors) => {
        console.error("Form Validation Errors:", errors);
        const errorKey = Object.keys(errors)[0];
        if (errorKey) {
            const stepMap = {
                name: 1, email: 1, phone: 1, password: 1, confirmPassword: 1,
                college: 3, currentCompany: 3,
                linkedin: 4, portfolio: 4
            };
            const errorStep = stepMap[errorKey] || 1;
            setCurrentStep(errorStep);
            notify.error(`Missing or invalid detail: ${errors[errorKey].message}`);
        }
    };

    const calculateCompletion = () => (currentStep / 5) * 100;

    if (status === 'check-email') {
        return (
            <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 text-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-md p-10 rounded-3xl bg-white dark:bg-gray-800 border-2 border-primary/20 shadow-2xl space-y-6"
                >
                    <div className="inline-flex items-center justify-center p-5 bg-primary/10 rounded-full text-primary">
                        <Mail size={48} className="animate-bounce" />
                    </div>
                    <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Check Your Inbox!</h2>
                    <p className="text-gray-500 font-medium leading-relaxed">
                        We've sent a <b>secure magic link</b> to your email. Click the link in your email to instantly verify your account and start your journey.
                    </p>
                    <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl text-xs text-gray-400 font-bold uppercase tracking-widest border border-gray-100 dark:border-gray-800">
                        Link expires in 1 hour
                    </div>
                    <Button
                        variant="ghost"
                        onClick={() => window.location.reload()}
                        className="text-primary font-bold hover:bg-primary/5"
                    >
                        Didn't get the email? Try again
                    </Button>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-[90vh] py-12 px-4 bg-transparent">
            <div className="w-full max-w-xl">
                {/* Header & Progress */}
                <div className="mb-10 space-y-4">
                    <div className="flex justify-between items-center px-1">
                        <span className="text-[10px] font-black uppercase text-primary tracking-[0.2em]">Step {currentStep} of 5</span>
                        <span className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">{Math.round(calculateCompletion())}% Complete</span>
                    </div>
                    <Progress value={calculateCompletion()} className="h-1.5" />
                    <div className="flex justify-between px-1">
                        {[1, 2, 3, 4, 5].map(s => (
                            <div key={s} className={`w-3 h-3 rounded-full border-2 transition-all ${currentStep >= s ? 'bg-primary border-primary scale-110 shadow-lg shadow-primary/20' : 'bg-gray-200 dark:bg-gray-800 border-transparent'}`} />
                        ))}
                    </div>
                </div>

                <FormProvider {...methods}>
                    <form onSubmit={handleSubmit(onSubmit, onError)}>
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentStep}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.3 }}
                                className="min-h-[400px]"
                            >
                                {currentStep === 1 && <Step1 showPassword={showPassword} setShowPassword={setShowPassword} />}
                                {currentStep === 2 && (selectedRole === 'CANDIDATE' ? <Step2 onNextStep={nextStep} /> : <RecruiterStep2 />)}
                                {currentStep === 3 && (selectedRole === 'CANDIDATE' ? <Step3 /> : <RecruiterStep3 />)}
                                {currentStep === 4 && (selectedRole === 'CANDIDATE' ?
                                    <Step4
                                        skills={skills}
                                        skillInput={skillInput}
                                        suggestions={suggestions}
                                        handleSkillInput={handleSkillInput}
                                        addSkill={addSkill}
                                        removeSkill={removeSkill}
                                        handleFileChange={handleFileChange}
                                        resumeFile={resumeFile}
                                    /> : <RecruiterStep4 />
                                )}
                                {currentStep === 5 && (selectedRole === 'CANDIDATE' ? <Step5 /> : <RecruiterStep5 />)}
                            </motion.div>
                        </AnimatePresence>

                        <div className="mt-10 flex items-center justify-between gap-4">
                            {currentStep > 1 && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={prevStep}
                                    className="gap-2 h-12 px-6"
                                    disabled={isLoading}
                                >
                                    <ChevronLeft size={18} /> Back
                                </Button>
                            )}

                            <div className="flex-1" />

                            {currentStep === 2 && selectedRole === 'CANDIDATE' ? null : currentStep < 5 ? (
                                <Button
                                    type="button"
                                    onClick={nextStep}
                                    className="gap-2 h-12 px-8 btn-primary shadow-lg shadow-primary/20"
                                >
                                    Next Step <ChevronRight size={18} />
                                </Button>
                            ) : (
                                <Button
                                    type="submit"
                                    className="gap-2 h-12 px-10 btn-primary shadow-xl shadow-primary/30"
                                    disabled={isLoading}
                                >
                                    {isLoading ? <Loader2 className="animate-spin" size={18} /> : <BadgeCheck size={18} />}
                                    Finalize Account
                                </Button>
                            )}
                        </div>
                    </form>
                </FormProvider>

                <p className="mt-8 text-center text-sm text-gray-500 font-medium">
                    Already have an account?{' '}
                    <Link to="/login" className="text-primary font-bold hover:underline">Sign In</Link>
                </p>
            </div>
        </div>
    );
};
