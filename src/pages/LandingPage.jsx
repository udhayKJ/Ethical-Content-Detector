import React from 'react';
import { Link } from 'react-router-dom';

const LandingPage = () => {
    return (
        <div className="bg-surface overflow-x-hidden min-h-screen">
            {/* TopNavBar */}
            <nav className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-md flex justify-between items-center px-8 py-4 shadow-[0_0_40px_rgba(45,212,191,0.08)]">
                <div className="text-2xl font-bold tracking-tighter text-teal-400 font-headline">Ethical AI</div>
                <div className="hidden md:flex items-center gap-8 font-headline font-bold uppercase tracking-widest text-sm">
                    <a className="text-slate-400 font-medium hover:text-teal-300 transition-colors duration-300 scale-95 active:scale-90 transition-transform"
                        href="#features">Features</a>
                    <a className="text-slate-400 font-medium hover:text-teal-300 transition-colors duration-300 scale-95 active:scale-90 transition-transform"
                        href="#how-it-works">How It Works</a>
                </div>
                <div className="md:hidden">
                    <span className="material-symbols-outlined text-primary text-3xl">menu</span>
                </div>
            </nav>

            <main className="pt-24">
                {/* Hero Section */}
                <section className="relative min-h-[921px] flex flex-col items-center justify-center px-8 text-center overflow-hidden">
                    <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary/10 rounded-full blur-[120px]"></div>
                    <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-primary-container/10 rounded-full blur-[120px]"></div>
                    <div className="max-w-5xl z-10">
                        <span className="inline-block px-4 py-1.5 rounded-full bg-surface-container-high text-primary font-headline text-xs font-bold tracking-[0.2em] uppercase mb-8 border border-outline-variant/15">
                            Trusted by 50,000+ writers worldwide
                        </span>
                        <h1 className="text-6xl md:text-8xl font-bold tracking-tighter text-on-surface leading-[0.9] mb-8">
                            SOUND TRULY <br /> <span className="text-primary italic">HUMAN</span>
                        </h1>
                        <p className="text-on-surface-variant text-lg md:text-xl max-w-2xl mx-auto mb-12 font-body leading-relaxed">
                            The elite laboratory for verifying content authenticity. We deploy advanced neural-scan protocols to
                            differentiate human ingenuity from synthetic generation.
                        </p>
                        <div className="flex flex-col md:flex-row items-center justify-center gap-6">
                            <Link to="/auth">
                                <button className="px-10 py-5 bg-gradient-to-r from-primary to-primary-container text-on-primary-container font-headline font-bold text-lg rounded-full hover:shadow-[0_0_30px_rgba(87,241,219,0.4)] transition-all transform active:scale-95">
                                    Get Started
                                </button>
                            </Link>
                            <button className="px-10 py-5 text-primary font-headline font-bold text-lg border border-primary/20 rounded-full hover:bg-primary/5 transition-all">
                                View Sample
                            </button>
                        </div>
                    </div>
                    <div className="mt-20 w-full max-w-6xl mx-auto relative px-4">
                        <div className="aspect-[16/8] rounded-lg overflow-hidden glass-panel border border-outline-variant/15 shadow-2xl relative">
                            <img alt="Futuristic dark UI dashboard" className="w-full h-full object-cover opacity-60"
                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDx-ykf3ARhjZDtbjLqOh9e_vFGft8Drui8eBc0iIR8-y0Xt4aXQV5MYHK1L8_Mhkm2aIvBVFPAgv9LouQeCKKJSQlM12F6bbOigMHP5YHtl7jB8U7uSAxGpnQ9JIQvIIdKlAZqesksCdp39IPw7XlPqBP4nClY0nlGBZf1qNFHPq7W8zbPXhmJfNyABwZeCFqoHUt3nFEEIii2WP2i7tky5-_jiNcclBFGLEp6MzwR2mSfrER_Jg30xrKvacN3PPSofQKz14OdXlQ" />
                            <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent"></div>
                            <div className="absolute bottom-8 right-8 p-6 glass-panel rounded-full border border-outline-variant/15 flex items-center gap-4">
                                <div className="relative w-16 h-16 flex items-center justify-center">
                                    <svg className="w-full h-full transform -rotate-90">
                                        <circle className="text-surface-variant" cx="32" cy="32" fill="transparent" r="28"
                                            stroke="currentColor" strokeWidth="2"></circle>
                                        <circle className="text-primary" cx="32" cy="32" fill="transparent" r="28"
                                            stroke="currentColor" strokeDasharray="175" strokeDashoffset="40"
                                            strokeWidth="2"></circle>
                                    </svg>
                                    <span className="absolute text-primary text-xs font-bold">84%</span>
                                </div>
                                <div>
                                    <div className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Ethical
                                        Score</div>
                                    <div className="text-sm font-headline text-on-surface">Human Verified</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="py-32 px-8 max-w-7xl mx-auto" id="features">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                        <div className="md:col-span-8 p-12 rounded-lg bg-surface-container-high border border-outline-variant/10 flex flex-col justify-center min-h-[440px] relative overflow-hidden group">
                            <div className="relative z-10 max-w-sm">
                                <span className="material-symbols-outlined text-primary text-4xl mb-6">smart_toy</span>
                                <h3 className="text-4xl font-bold mb-6 tracking-tight text-on-surface">AI Content Detection</h3>
                                <p className="text-on-surface-variant text-lg">Detects AI-written or suspicious content.</p>
                            </div>
                            <div className="absolute right-0 top-0 w-1/2 h-full bg-gradient-to-l from-surface-container-high/50 to-transparent flex items-center justify-center">
                                <img alt="Data visualization" className="w-full h-full object-cover opacity-40"
                                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCD60M1SNMJ7OMwlXt5cs8sgpNZoY4Q0g2b2hAFcZzlj3TZyBaZ_8yZNrAelKL_ZA2dsNPSnBdb0ZBtFFhe0n5uNo0YtvwsnzRbaXAeAPnrwHQIAuAGvpllapkIc-vgTDkrQg-geqEdKG4e9tHfLuVhj3aR74ztYLwmIMY0Vxd73CN9ks9Lh4rZo-GGUdrQ7j7XRLfIyTKkPnPh7myrolT2Pnrwo-F3R2kjTRGBecsYxcDkKOcQmK8EShPYTnTQffqTa2-FEUuwHC4" />
                            </div>
                        </div>
                        <div className="md:col-span-4 p-12 rounded-lg bg-surface-container-high border border-outline-variant/10 flex flex-col items-start gap-6 h-full">
                            <span className="material-symbols-outlined text-primary text-4xl">analytics</span>
                            <h3 className="text-3xl font-bold tracking-tight text-on-surface leading-tight">Ethical Score System</h3>
                            <p className="text-on-surface-variant">Generates an originality score for each submission.</p>
                        </div>
                        <div className="md:col-span-4 p-12 rounded-lg bg-surface-container-high border border-outline-variant/10 flex flex-col items-start gap-6 h-full">
                            <span className="material-symbols-outlined text-primary text-4xl">highlight</span>
                            <h3 className="text-3xl font-bold tracking-tight text-on-surface leading-tight">Sentence Highlighting</h3>
                            <p className="text-on-surface-variant">Highlights AI-like or copied sentences.</p>
                        </div>
                        <div className="md:col-span-8 p-12 rounded-lg bg-surface-container-high border border-outline-variant/10 flex flex-col md:flex-row items-center gap-12 min-h-[360px]">
                            <div className="flex-1">
                                <span className="material-symbols-outlined text-primary text-4xl mb-6">lightbulb</span>
                                <h3 className="text-4xl font-bold mb-6 tracking-tight text-on-surface">Improved Suggestions</h3>
                                <p className="text-on-surface-variant text-lg">Guides students to rewrite ethically.</p>
                            </div>
                            <div className="flex-1 w-full bg-surface-container-lowest/50 p-8 rounded-lg border border-outline-variant/15 flex flex-col gap-6">
                                <div className="space-y-2">
                                    <div className="h-2 w-full bg-surface rounded-full overflow-hidden">
                                        <div className="h-full bg-primary w-3/4"></div>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="h-2 w-full bg-surface rounded-full overflow-hidden">
                                        <div className="h-full bg-primary w-1/2"></div>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="h-2 w-full bg-surface rounded-full overflow-hidden">
                                        <div className="h-full bg-[#f44336] w-1/4"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="md:col-span-6 p-12 rounded-lg bg-surface-container-high border border-outline-variant/10 flex flex-col items-start gap-6 h-full">
                            <span className="material-symbols-outlined text-primary text-4xl">forum</span>
                            <h3 className="text-3xl font-bold tracking-tight text-on-surface leading-tight">Teacher Feedback Panel</h3>
                            <p className="text-on-surface-variant">Teachers review and comment on reports.</p>
                        </div>
                        <div className="md:col-span-6 p-12 rounded-lg bg-surface-container-high border border-outline-variant/10 flex flex-col items-start gap-6 h-full">
                            <span className="material-symbols-outlined text-primary text-4xl">lock</span>
                            <h3 className="text-3xl font-bold tracking-tight text-on-surface leading-tight">Secure Submission</h3>
                            <p className="text-on-surface-variant">Safe, role-based student submission system.</p>
                        </div>
                    </div>
                </section>

                <section className="py-32 px-8 bg-surface relative" id="how-it-works">
                    <div className="max-w-7xl mx-auto">
                        <div className="text-center mb-16">
                            <h2 className="text-6xl font-bold tracking-tight mb-6 text-primary">How It Works</h2>
                            <p className="text-on-surface-variant text-lg max-w-3xl mx-auto">Humanize your AI content in four simple
                                steps to ensure your writing remains authentic and bypasses detection.</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            <div className="p-8 rounded-lg bg-surface-container border border-outline-variant/10 text-center flex flex-col items-center">
                                <div className="text-5xl font-bold text-primary mb-6 opacity-80">01</div>
                                <h3 className="text-xl font-bold mb-4">Paste AI Content</h3>
                                <p className="text-on-surface-variant text-sm">Simply copy and paste your AI-generated text into our secure editor.</p>
                            </div>
                            <div className="p-8 rounded-lg bg-surface-container border border-outline-variant/10 text-center flex flex-col items-center">
                                <div className="text-5xl font-bold text-primary mb-6 opacity-80">02</div>
                                <h3 className="text-xl font-bold mb-4">Humanize Analysis</h3>
                                <p className="text-on-surface-variant text-sm">Our advanced engine analyzes tone, structure, and burstiness to remove robotic patterns.</p>
                            </div>
                            <div className="p-8 rounded-lg bg-surface-container border border-outline-variant/10 text-center flex flex-col items-center">
                                <div className="text-5xl font-bold text-primary mb-6 opacity-80">03</div>
                                <h3 className="text-xl font-bold mb-4">Adjust Parameters</h3>
                                <p className="text-on-surface-variant text-sm">Refine the output by choosing from Formal, Creative, or Balanced humanization modes.</p>
                            </div>
                            <div className="p-8 rounded-lg bg-surface-container border border-outline-variant/10 text-center flex flex-col items-center">
                                <div className="text-5xl font-bold text-primary mb-6 opacity-80">04</div>
                                <h3 className="text-xl font-bold mb-4">Final Human Score</h3>
                                <p className="text-on-surface-variant text-sm">Receive your polished content with a high readability score that bypasses AI detectors.</p>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="w-full py-12 px-8 bg-slate-950 border-t border-slate-800/50 flex flex-col md:flex-row justify-between items-center">
                <div className="flex flex-col items-center md:items-start gap-2 mb-8 md:mb-0">
                    <div className="text-teal-500 font-bold font-headline text-lg">Ethical AI</div>
                    <p className="text-slate-600 font-inter text-xs uppercase tracking-widest text-center md:text-left">© 2024
                        Ethical AI. Digital DNA Verification.</p>
                </div>
                <div className="flex gap-8">
                    <a className="font-inter text-xs uppercase tracking-widest text-slate-600 hover:text-teal-300 underline-offset-4 hover:underline transition-all opacity-80 hover:opacity-100"
                        href="#">Privacy Protocol</a>
                    <a className="font-inter text-xs uppercase tracking-widest text-slate-600 hover:text-teal-300 underline-offset-4 hover:underline transition-all opacity-80 hover:opacity-100"
                        href="#">Terms of Analysis</a>
                    <a className="font-inter text-xs uppercase tracking-widest text-slate-600 hover:text-teal-300 underline-offset-4 hover:underline transition-all opacity-80 hover:opacity-100"
                        href="#">API Docs</a>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
