
import React, { useState, useRef } from 'react';
import { editImageWithText } from '../services/geminiService';
import { GeneratedImage } from '../types';

interface Props {
  onGenerated: (img: GeneratedImage) => void;
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

const DEFAULT_NEGATIVE = "text, watermark, logo, lowres, blurry, noise, jpeg artifacts, extra limbs, extra fingers, fused fingers, missing fingers, deformed hands, warped face, bad anatomy, asymmetry, duplicate people, distorted eyes, uncanny, creepy, nsfw, nudity, gore, hate symbols";

const ImageEditor: React.FC<Props> = ({ onGenerated, isLoading, setLoading, setError }) => {
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [baseImage, setBaseImage] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setBaseImage(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleEdit = async () => {
    if (!prompt.trim() || !baseImage) return;
    
    setLoading(true);
    setError(null);

    // Combine prompt with negative prompt if present
    const finalPrompt = negativePrompt.trim() 
      ? `${prompt}\n\nNEGATIVE:\n${negativePrompt}` 
      : prompt;
    
    try {
      const url = await editImageWithText(baseImage, finalPrompt);
      onGenerated({
        id: Math.random().toString(36).substring(7),
        url,
        prompt,
        timestamp: Date.now(),
        type: 'edit'
      });
    } catch (err: any) {
      setError(err.message || 'Failed to edit image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const clearSelection = () => {
    setBaseImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
          Base Image
        </label>
        
        {!baseImage ? (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="w-full aspect-video bg-slate-900/50 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-slate-800/50 hover:border-blue-500/50 transition-all group"
          >
            <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <i className="fas fa-cloud-upload-alt text-slate-400 group-hover:text-blue-500"></i>
            </div>
            <p className="text-sm font-medium text-slate-400">Click to upload image</p>
            <p className="text-[10px] text-slate-600 mt-1 uppercase tracking-tighter">JPG, PNG up to 5MB</p>
          </div>
        ) : (
          <div className="relative group">
            <img 
              src={baseImage} 
              alt="Source" 
              className="w-full aspect-video object-cover rounded-2xl border border-white/10"
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl flex items-center justify-center gap-4">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-4 py-2 rounded-lg text-xs font-bold transition-all"
              >
                Change Image
              </button>
              <button 
                onClick={clearSelection}
                className="bg-red-500/20 hover:bg-red-500/40 backdrop-blur-md text-red-400 px-4 py-2 rounded-lg text-xs font-bold transition-all"
              >
                Remove
              </button>
            </div>
          </div>
        )}
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept="image/*" 
          className="hidden" 
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
          Edit Instructions
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="What should we change? e.g., 'Add a futuristic helmet to the person'"
          className="w-full h-24 bg-slate-900/50 border border-white/10 rounded-xl p-4 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all resize-none"
          disabled={isLoading || !baseImage}
        />
      </div>

      <div className="pt-2">
        <button 
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="text-xs font-bold text-slate-500 hover:text-slate-300 flex items-center transition-colors"
          disabled={!baseImage}
        >
          <i className={`fas fa-chevron-${showAdvanced ? 'up' : 'down'} mr-2`}></i>
          {showAdvanced ? 'Hide' : 'Show'} Advanced Options (Negative Prompt)
        </button>

        {showAdvanced && baseImage && (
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
                placeholder="What should the AI avoid? e.g., 'deformed hands, pixelated'"
                className="w-full h-20 bg-slate-900/30 border border-orange-500/10 rounded-xl p-3 text-slate-300 placeholder:text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500/30 transition-all resize-none text-sm"
                disabled={isLoading}
              />
            </div>
          </div>
        )}
      </div>

      <button
        onClick={handleEdit}
        disabled={isLoading || !prompt.trim() || !baseImage}
        className={`w-full py-4 rounded-xl font-bold flex items-center justify-center transition-all ${
          isLoading || !prompt.trim() || !baseImage
            ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
            : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] text-white'
        }`}
      >
        {isLoading ? (
          <>
            <i className="fas fa-spinner fa-spin mr-2"></i>
            Applying AI Edits...
          </>
        ) : (
          <>
            <i className="fas fa-wand-magic-sparkles mr-2"></i>
            Edit Image
          </>
        )}
      </button>

      <div className="bg-indigo-900/10 border border-indigo-500/20 rounded-xl p-4">
        <p className="text-xs text-indigo-400 leading-relaxed">
          <i className="fas fa-lightbulb mr-2"></i>
          <strong>Insight:</strong> Gemini 2.5 Flash Image uses the prompt and negative instructions to perform precise context-aware editing.
        </p>
      </div>
    </div>
  );
};

export default ImageEditor;
