import React, { useState } from 'react';
import { 
  Search, 
  ExternalLink, 
  Video, 
  BookOpen, 
  Compass, 
  Globe, 
  FileText, 
  Award, 
  Flame, 
  Sparkles,
  Link2
} from 'lucide-react';

interface LearningResource {
  title: string;
  url: string;
  type: string; // Video, Article, Course, Interactive, Documentation
  description: string;
  sourceName: string;
}

interface SearchInputProps {
  onSearchComplete?: (results: LearningResource[]) => void;
  defaultSkill?: string;
}

export default function SearchInput({ onSearchComplete, defaultSkill = "" }: SearchInputProps) {
  const [skillQuery, setSkillQuery] = useState(defaultSkill);
  const [isLoading, setIsLoading] = useState(false);
  const [resources, setResources] = useState<LearningResource[]>([]);
  const [lastSearched, setLastSearched] = useState("");
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  const fetchResources = async (queryText: string) => {
    if (!queryText.trim()) return;
    setIsLoading(true);
    setErrorStatus(null);
    try {
      const response = await fetch('/api/search-resources', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ skillName: queryText.trim() })
      });

      if (!response.ok) {
        throw new Error("Failed to reach Google Search Grounding service.");
      }

      const data = await response.json();
      if (data.resources && Array.isArray(data.resources)) {
        setResources(data.resources);
        setLastSearched(queryText.trim());
        if (onSearchComplete) {
          onSearchComplete(data.resources);
        }
      } else {
        throw new Error("No compatible learning resources returned.");
      }
    } catch (err: any) {
      console.error("Resource Search error:", err);
      setErrorStatus(err?.message || "Underlying search channel experienced an outage. Reverting.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchResources(skillQuery);
  };

  const handleQuickPreset = (preset: string) => {
    setSkillQuery(preset);
    fetchResources(preset);
  };

  const getIconForType = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes('video') || t.includes('youtube')) return <Video className="w-4 h-4 text-primary" />;
    if (t.includes('course')) return <Award className="w-4 h-4 text-emerald-400" />;
    if (t.includes('doc') || t.includes('reference')) return <FileText className="w-4 h-4 text-[#ffb68f]" />;
    if (t.includes('article') || t.includes('blog')) return <BookOpen className="w-4 h-4 text-sky-400" />;
    return <Globe className="w-4 h-4 text-outline" />;
  };

  return (
    <div className="space-y-6">
      
      {/* Search Console Input Block */}
      <div className="border border-outline-variant bg-[#111111]/90 p-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-2 h-2 bg-primary" />
        <div className="absolute top-0 right-0 w-32 h-[1px] bg-primary/25 pointer-events-none" />
        <div className="absolute top-0 right-0 w-[1px] h-32 bg-primary/25 pointer-events-none" />

        <div className="mb-4">
          <div className="flex items-center gap-2 font-mono text-[9px] text-primary uppercase font-bold tracking-widest mb-1.5">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>[GOOGLE SEARCH RESOURCE HUNTER]</span>
          </div>
          <h2 className="font-display text-lg uppercase tracking-wide text-on-surface">
            KNOWLEDGE BASE SEARCH
          </h2>
          <p className="text-outline text-xs mt-1 max-w-2xl">
            Query the web to extract elite, real-world educational material, official textbooks, video pathways, and tools for any skill.
          </p>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              maxLength={50}
              value={skillQuery}
              onChange={(e) => setSkillQuery(e.target.value)}
              placeholder="TYPE ANY SKILL OR COGNITIVE AREA (E.G. PIANO, DOCKER, SHADERS, PERSUASION)..."
              className="w-full bg-black border border-outline-variant/60 focus:border-primary p-3 px-10 font-mono text-xs uppercase tracking-wide outline-none transition-all rounded-none placeholder:text-outline-variant/60 text-on-surface"
            />
            <Search className="w-4 h-4 text-outline-variant absolute left-3.5 top-3.5 pointer-events-none" />
          </div>
          <button
            type="submit"
            disabled={isLoading || !skillQuery.trim()}
            className="p-3 px-6 border-2 border-primary bg-primary text-black font-mono font-bold text-xs uppercase tracking-widest hover:bg-transparent hover:text-primary transition-all duration-300 cursor-pointer disabled:opacity-40 disabled:pointer-events-none rounded-none"
          >
            {isLoading ? 'GROUNDING...' : 'EXTRACT RESOURCES'}
          </button>
        </form>

        {/* Quick click preset keywords */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-outline-variant/30 text-[9px] font-mono">
          <span className="text-outline select-none uppercase mr-1">[POPULAR SEALS]:</span>
          {['Docker Containers', 'Directing Films', 'Salsa Dancing', 'Behavioral Psychology', 'Quantum Shaders'].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handleQuickPreset(p)}
              className="px-2 py-1 bg-surface-container-low border border-outline-variant/40 hover:border-primary hover:text-on-surface text-outline cursor-pointer transition-all duration-300 uppercase"
            >
              +{p}
            </button>
          ))}
        </div>
      </div>

      {/* Loading overlay with sci-fi design */}
      {isLoading && (
        <div className="border border-primary bg-black/85 p-8 flex flex-col items-center justify-center space-y-4 relative min-h-[300px]">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,_rgba(0,0,0,0.25)_50%),_linear-gradient(90deg,_rgba(255,0,0,0.06),_rgba(0,255,0,0.02),_rgba(0,0,255,0.06))] bg-[length:100%_4px,_3px_100%] pointer-events-none animate-pulse" />
          
          <div className="relative w-12 h-12 flex items-center justify-center">
            <span className="absolute inset-y-0 w-[2px] bg-primary animate-ping" />
            <span className="absolute inset-x-0 h-[2px] bg-primary animate-ping" />
            <Compass className="w-8 h-8 text-primary animate-spin" />
          </div>

          <div className="text-center space-y-1.5 max-w-md">
            <div className="font-mono text-[10px] text-primary uppercase font-bold tracking-widest animate-pulse">
              [HUNTING LIVE SEARCH PIPELINE...]
            </div>
            <div className="font-mono text-[9px] text-outline uppercase tracking-wider leading-relaxed">
              Contacting high-authority search indexes for current learning material... filtering out content mills... structuring blueprints nodes...
            </div>
          </div>
          
          {/* Tech simulated details */}
          <div className="font-mono text-[8px] text-outline-variant uppercase max-w-xs truncate">
            SYS_QUERY_CONDUIT: {skillQuery.toUpperCase()} | ENGINE: GEMINI_3.5_FLASH
          </div>
        </div>
      )}

      {/* Errored Result Indicator */}
      {errorStatus && !isLoading && (
        <div className="border border-red-500/50 bg-[#150a0a]/90 p-4 font-mono text-[10px] text-red-400 space-y-1.5">
          <div className="font-bold flex items-center gap-1.5 uppercase">
            <span className="w-1.5 h-1.5 bg-red-500 rounded-none animate-pulse" />
            [CONDUIT SEARCH ERROR]
          </div>
          <p className="normal-case text-outline">{errorStatus}</p>
          <p className="uppercase leading-tight text-red-500/70">
            Please retry or refine your search token to bypass standard model filtering thresholds.
          </p>
        </div>
      )}

      {/* Structured learning resources results display */}
      {!isLoading && resources.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-outline-variant/45 pb-2 font-mono text-[10px]">
            <div className="text-outline uppercase flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5 text-primary" />
              <span>EXTRACTED RESOURCES FOR: <b className="text-on-surface">{lastSearched.toUpperCase()}</b></span>
            </div>
            <span className="text-[#ff571a] font-bold">[FOUND 4 CRITICAL Blueprints]</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {resources.map((resItem, index) => (
              <div 
                key={index}
                className="border border-outline-variant bg-[#141414] hover:bg-[#1a1a1a] hover:border-primary transition-all duration-300 p-5 relative flex flex-col justify-between group rounded-none"
              >
                {/* Tech micro corners */}
                <div className="absolute top-0 right-0 w-8 h-[1px] bg-primary/0 group-hover:bg-primary transition-all duration-300" />
                <div className="absolute top-0 right-0 w-[1px] h-8 bg-primary/0 group-hover:bg-primary transition-all duration-300" />
                
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[8px] font-mono text-outline uppercase tracking-wider bg-black/60 border border-outline-variant/30 px-2 py-0.5 rounded-none">
                      {resItem.sourceName || 'Web platform'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {getIconForType(resItem.type)}
                      <span className="text-[8px] font-mono text-outline uppercase tracking-widest font-bold">
                        {resItem.type}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-display text-base tracking-wide uppercase leading-snug text-on-surface group-hover:text-primary transition-all">
                    {resItem.title}
                  </h3>

                  <p className="text-outline text-xs leading-relaxed font-sans font-medium line-clamp-3">
                    {resItem.description}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-outline-variant/25 flex items-center justify-between">
                  <span className="font-mono text-[8px] text-outline-variant uppercase">
                    SEAL_CONDUIT: 0x{index + 1}F{resItem.type.slice(0,2).toUpperCase()}
                  </span>
                  
                  <a
                    href={resItem.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 font-mono text-[10px] text-primary hover:text-primary-container font-bold uppercase hover:underline tracking-wider cursor-pointer"
                  >
                    <span>Inspect Course</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty Landing Prompt */}
      {!isLoading && resources.length === 0 && (
        <div className="border border-dashed border-outline-variant p-10 text-center space-y-3 bg-[#111111]/30">
          <div className="w-10 h-10 border border-outline-variant text-[#ff571a] flex items-center justify-center mx-auto rounded-none select-none">
            <Compass className="w-5 h-5 animate-pulse" />
          </div>
          <div className="space-y-1 max-w-sm mx-auto">
            <h4 className="font-display text-sm uppercase text-[#e4e2e1] tracking-wide">
              Resource Vault is Vacuumed
            </h4>
            <p className="text-outline text-[11px] leading-normal uppercase font-mono">
              Type any skill in the command array above to extract real-world video blueprints, books, or documentation.
            </p>
          </div>
        </div>
      )}

    </div>
  );
}
