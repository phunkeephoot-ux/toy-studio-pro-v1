
import React, { useState } from 'react';
import { generateImageFromText } from '../services/geminiService';
import { AspectRatio, GeneratedImage } from '../types';

interface Props {
  onGenerated: (img: GeneratedImage) => void;
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

const DEFAULT_NEGATIVE = "text, watermark, logo, lowres, blurry, noise, jpeg artifacts, extra limbs, extra fingers, fused fingers, missing fingers, deformed hands, warped face, bad anatomy, asymmetry, duplicate people, distorted eyes, uncanny, creepy, nsfw, nudity, gore, hate symbols";

const ASPECT_RATIOS: { label: string; value: AspectRatio; icon: string }[] = [
  { label: 'Square', value: '1:1', icon: 'fa-square' },
  { label: 'Portrait', value: '3:4', icon: 'fa-mobile-screen' },
  { label: 'Landscape', value: '4:3', icon: 'fa-image' },
  { label: 'Wide', value: '16:9', icon: 'fa-tv' },
  { label: 'Social', value: '9:16', icon: 'fa-mobile' },
];

const ImageGenerator: React.FC<Props> = ({ onGenerated, isLoading, setLoading, setError }) => {
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setLoading(true);
    setError(null);
    
    // Combine prompt with negative prompt if present
    const finalPrompt = negativePrompt.trim() 
      ? `${prompt}\n\nNEGATIVE:\n${negativePrompt}` 
      : prompt;
    
    try {
      const url = await generateImageFromText(finalPrompt, aspectRatio);
      onGenerated({
        id: Math.random().toString(36).substring(7),
        url,
        prompt,
        timestamp: Date.now(),
        type: 'generation',
        aspectRatio
      });
      setPrompt('');
    } catch (err: any) {
      setError(err.message || 'Failed to generate image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
          Prompt
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your imagination... e.g., 'A cyberpunk city with neon lights and flying cars, rainy atmosphere, photorealistic'"
          className="w-full h-32 bg-slate-900/50 border border-white/10 rounded-xl p-4 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all resize-none"
          disabled={isLoading}
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
          Aspect Ratio
        </label>
        <div className="grid grid-cols-5 gap-2">
          {ASPECT_RATIOS.map((ratio) => (
            <button
              key={ratio.value}
              onClick={() => setAspectRatio(ratio.value)}
              disabled={isLoading}
              className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${
                aspectRatio === ratio.value
                  ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                  : 'bg-slate-900/50 border-white/5 text-slate-500 hover:border-white/20'
              }`}
            >
              <i className={`fas ${ratio.icon} mb-1`}></i>
              <span className="text-[10px] font-bold">{ratio.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="pt-2">
        <button 
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="text-xs font-bold text-slate-500 hover:text-slate-300 flex items-center transition-colors"
        >
          <i className={`fas fa-chevron-${showAdvanced ? 'up' : 'down'} mr-2`}></i>
          {showAdvanced ? 'Hide' : 'Show'} Advanced Options (Negative Prompt)
        </button>

        {showAdvanced && (
          <div className="mt-4 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-orange-400/80 uppercase tracking-wider">
                  Negative Prompt
                </label>
                <button 
                  onClick={() => setNegativePrompt(DEFAULT_NEGATIVE)}
                  className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded transition-colors"
                >
                  Load Recommended
                </button>
              </div>
              <textarea
                value={negativePrompt}
                onChange={(e) => setNegativePrompt(e.target.value)}
                placeholder="What should the AI avoid? e.g., 'blurry, distorted, text'"
                className="w-full h-24 bg-slate-900/30 border border-orange-500/10 rounded-xl p-3 text-slate-300 placeholder:text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500/30 transition-all resize-none text-sm"
                disabled={isLoading}
              />
            </div>
          </div>
        )}
      </div>

      <button
        onClick={handleGenerate}
        disabled={isLoading || !prompt.trim()}
        className={`w-full py-4 rounded-xl font-bold flex items-center justify-center transition-all ${
          isLoading || !prompt.trim()
            ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
            : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] text-white'
        }`}
      >
        {isLoading ? (
          <>
            <i className="fas fa-spinner fa-spin mr-2"></i>
            Generating your masterpiece...
          </>
        ) : (
          <>
            <i className="fas fa-wand-sparkles mr-2"></i>
            Generate Image
          </>
        )}
      </button>

      <div className="bg-blue-900/10 border border-blue-500/20 rounded-xl p-4">
        <p className="text-xs text-blue-400 leading-relaxed">
          <i className="fas fa-info-circle mr-2"></i>
          <strong>Pro Tip:</strong> Negative prompts help the model understand what details to filter out for cleaner results.
        </p>
      </div>
    </div>
  );
};

export default ImageGenerator;
