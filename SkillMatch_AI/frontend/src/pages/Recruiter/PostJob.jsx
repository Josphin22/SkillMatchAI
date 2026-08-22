import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { jobService } from '../../services/jobService';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { notify } from '../../utils/notifications';
import { Loader2, X, Plus } from 'lucide-react';
import { SKILL_DB } from '../../constants/skills'; // Raw db items

export const PostJob = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);

    // Skills multi-select state
    const [selectedSkills, setSelectedSkills] = useState([]);
    const [skillInput, setSkillInput] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);
    const suggestionsRef = useRef(null);

    // Close suggestions when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (suggestionsRef.current && !suggestionsRef.current.contains(event.target)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const filteredSkills = SKILL_DB.filter(
        skill => skill.toLowerCase().includes(skillInput.toLowerCase()) && !selectedSkills.includes(skill)
    );

    const handleAddSkill = (skill) => {
        if (skill && !selectedSkills.includes(skill)) {
            setSelectedSkills([...selectedSkills, skill]);
            setSkillInput('');
            setShowSuggestions(false);
        }
    };

    const handleRemoveSkill = (skillToRemove) => {
        setSelectedSkills(selectedSkills.filter(skill => skill !== skillToRemove));
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && skillInput) {
            e.preventDefault(); // Prevent form submission

            // Add custom skill if not in predefined list or add top match
            if (filteredSkills.length > 0) {
                handleAddSkill(filteredSkills[0]);
            } else {
                handleAddSkill(skillInput.trim());
            }
        }
    };

    const { register, handleSubmit, reset, formState: { errors } } = useForm();

    const onSubmit = async (data) => {
        if (selectedSkills.length === 0) {
            notify.error("Please add at least one required skill.");
            return;
        }

        setIsLoading(true);
        try {
            const formattedData = {
                ...data,
                recruiter_id: user?.uid || user?.id,
                requiredSkills: selectedSkills
            };

            await jobService.postJob(formattedData);
            notify.success("Job posted successfully!");
            reset();
            setSelectedSkills([]);
            navigate('/recruiter/dashboard');
        } catch (error) {
            notify.error(error.message || "Failed to post job");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Post a New Job</h1>
                <p className="text-gray-500 dark:text-gray-400">Create a job listing, and AI will automatically source matching candidates.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Job Details</CardTitle>
                    <CardDescription>All fields are required to enhance AI matching accuracy.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Job Title</label>
                                <Input
                                    placeholder="e.g. Senior Frontend Engineer"
                                    {...register('title', { required: true })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Company Name</label>
                                <Input
                                    placeholder="e.g. TechCorp"
                                    {...register('company', { required: true })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Location</label>
                                <Input
                                    placeholder="e.g. Bangalore, KA"
                                    {...register('location', { required: true })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Salary Range (Annual)</label>
                                <Input
                                    placeholder="e.g. ₹12L - ₹18L"
                                    {...register('salary', { required: true })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Experience Level</label>
                                <select
                                    {...register('experience', { required: true })}
                                    className="flex h-10 w-full rounded-md border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                                >
                                    <option value="Entry Level (0-2 years)">Entry Level (0-2 years)</option>
                                    <option value="Mid Level (3-5 years)">Mid Level (3-5 years)</option>
                                    <option value="Senior Level (5+ years)">Senior Level (5+ years)</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <label className="text-sm font-medium flex justify-between">
                                Required Skills
                                <span className="text-gray-400 font-normal text-xs">Select from list or type and press Enter</span>
                            </label>

                            {/* Skills Tag Container */}
                            <div className="flex flex-wrap gap-2 mb-2">
                                {selectedSkills.map(skill => (
                                    <div key={skill} className="flex items-center gap-1.5 bg-primary/10 text-primary dark:bg-primary/20 px-3 py-1.5 rounded-full text-sm font-medium">
                                        {skill}
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveSkill(skill)}
                                            className="hover:bg-primary/20 dark:hover:bg-primary/30 rounded-full p-0.5 transition-colors"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            {/* Skills Input with Autocomplete */}
                            <div className="relative" ref={suggestionsRef}>
                                <div className="flex relative">
                                    <Input
                                        placeholder="Type a skill..."
                                        value={skillInput}
                                        onChange={(e) => {
                                            setSkillInput(e.target.value);
                                            setShowSuggestions(true);
                                        }}
                                        onClick={() => setShowSuggestions(true)}
                                        onKeyDown={handleKeyDown}
                                        className="pr-10"
                                    />
                                    <Button
                                        type="button"
                                        size="icon"
                                        variant="ghost"
                                        className="absolute right-0 top-0 h-full w-10 text-gray-400 hover:text-primary"
                                        onClick={() => {
                                            if (skillInput) {
                                                handleAddSkill(filteredSkills.length > 0 ? filteredSkills[0] : skillInput.trim());
                                            } else {
                                                setShowSuggestions(!showSuggestions);
                                            }
                                        }}
                                    >
                                        <Plus className="w-5 h-5" />
                                    </Button>
                                </div>

                                {/* Autocomplete Dropdown */}
                                {showSuggestions && (skillInput.length > 0 || filteredSkills.length > 0) && (
                                    <div className="absolute z-10 top-full left-0 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                                        {filteredSkills.length > 0 ? (
                                            <ul className="py-1">
                                                {filteredSkills.map(skill => (
                                                    <li
                                                        key={skill}
                                                        onClick={() => handleAddSkill(skill)}
                                                        className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700/50 cursor-pointer text-sm font-medium text-gray-700 dark:text-gray-200"
                                                    >
                                                        {skill}
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : skillInput.length > 0 ? (
                                            <div
                                                className="px-4 py-3 text-sm text-gray-500 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 flex items-center gap-2"
                                                onClick={() => handleAddSkill(skillInput.trim())}
                                            >
                                                <Plus className="w-4 h-4 text-primary" />
                                                Add "<span className="font-semibold text-gray-900 dark:text-white">{skillInput}</span>"
                                            </div>
                                        ) : null}
                                    </div>
                                )}
                            </div>

                            <p className="text-xs text-gray-500">The AI algorithm will score candidates against these precise requirements. Enter multiple required skills.</p>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Job Description</label>
                            <textarea
                                {...register('description', { required: true })}
                                className="flex min-h-[120px] w-full rounded-md border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-gray-400"
                                placeholder="Describe the role responsibilities and expectations..."
                            />
                        </div>

                        <div className="flex justify-end gap-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                            <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
                            <Button type="submit" disabled={isLoading}>
                                {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                                Post Job & Activate AI
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
};
