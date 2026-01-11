
import React, { useState, useRef } from 'react';
import { generateImageFromText, editImageWithText } from '../services/geminiService';
import { GeneratedImage } from '../types';

interface Props {
  onGenerated: (img: GeneratedImage) => void;
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

const DEFAULT_NEGATIVE = "text, watermark, logo, lowres, blurry, noise, jpeg artifacts, extra limbs, extra fingers, fused fingers, missing fingers, deformed hands, warped face, bad anatomy, asymmetry, duplicate people, distorted eyes, uncanny, creepy, nsfw, nudity, gore, hate symbols";

const RANDOM_OPTIONS = {
  subject: ['A futuristic cyber-ninja', 'A street-smart graffiti artist', 'A tech-obsessed college student', 'A mysterious space traveler', 'A casual skate-park skater', 'An urban minimalist architect'],
  outfit: ['Oversized techwear hoodie with reflective straps', 'Luxury streetwear bomber jacket', 'Aged denim overalls over a bright neon shirt', 'Sleek matte-black jumpsuit', 'Vintage flannel with cargo joggers'],
  accessories: ['Oversized wireless headphones and a digital watch', 'A mini robotic drone pet', 'Translucent blue eyewear and a tiny spray can', 'A gold chain with a micro-chip pendant', 'A miniature holographic skateboard'],
  hair: ['Vibrant turquoise undercut', 'Messy white dreadlocks', 'Perfectly styled pompadour', 'Natural curls with purple highlights', 'Neon pink space buns'],
  skinTone: ['Golden olive', 'Warm mahogany', 'Porcelain fair', 'Rich deep ebony', 'Neutral sun-kissed'],
  mood: ['Determined and focused', 'Cool and nonchalant', 'Cheerful and energetic', 'Mischievous smirk', 'Calm and zen'],
  pose: ['Sitting on an invisible chair with one leg crossed', 'Leaning back with hands in pockets', 'Giving a peace sign', 'Dynamic walking pose', 'Standing with arms crossed confidently'],
  background: ['A blurry neon Tokyo street at night', 'A minimal white studio with soft color gradients', 'A cluttered urban toy workshop with tools', 'A vibrant geometric abstract 3D pattern', 'An industrial concrete rooftop with sunset lighting']
};

const ToyStudio: React.FC<Props> = ({ onGenerated, isLoading, setLoading, setError }) => {
  // Technical Parameters
  const [headScale, setHeadScale] = useState(165);
  const [shoeScale, setShoeScale] = useState(150);
  const [glossLevel, setGlossLevel] = useState(0.85);
  const [stylizeStrength, setStylizeStrength] = useState(0.65);
  const [referenceStrength, setReferenceStrength] = useState(0.70);

  // Identity Parameters
  const [subject, setSubject] = useState('A street-smart urban explorer');
  const [outfit, setOutfit] = useState('Oversized pastel hoodie with embroidered patches');
  const [accessories, setAccessories] = useState('Digital visor and a tiny glowing handheld console');
  const [hair, setHair] = useState('Short messy platinum blonde hair');
  const [skinTone, setSkinTone] = useState('Warm tan');
  const [mood, setMood] = useState('Chill and confident');
  const [pose, setPose] = useState('Standing with one hand in pocket');
  const [background, setBackground] = useState('Blurry urban back-alley with neon signage');
  
  const [baseImage, setBaseImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const randomize = () => {
    const r = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
    setSubject(r(RANDOM_OPTIONS.subject));
    setOutfit(r(RANDOM_OPTIONS.outfit));
    setAccessories(r(RANDOM_OPTIONS.accessories));
    setHair(r(RANDOM_OPTIONS.hair));
    setSkinTone(r(RANDOM_OPTIONS.skinTone));
    setMood(r(RANDOM_OPTIONS.mood));
    setPose(r(RANDOM_OPTIONS.pose));
    setBackground(r(RANDOM_OPTIONS.background));
    setHeadScale(Math.floor(Math.random() * (200 - 120) + 120));
    setShoeScale(Math.floor(Math.random() * (200 - 100) + 100));
    setGlossLevel(parseFloat((Math.random() * 0.4 + 0.6).toFixed(2)));
    setStylizeStrength(parseFloat((Math.random() * 0.5 + 0.4).toFixed(2)));
  };

  const constructPrompt = () => {
    const glossDesc = glossLevel > 0.7 ? 'ULTRA high-gloss vinyl + premium clear coat' : glossLevel > 0.4 ? 'semi-gloss high-quality vinyl' : 'matte finish designer vinyl';
    
    // Override identity and outfit if reference image is present
    const subjectFinal = baseImage ? "[OVERRIDDEN BY REFERENCE IMAGE CONTENT]" : subject;
    const outfitFinal = baseImage ? "[OVERRIDDEN BY REFERENCE IMAGE CONTENT]" : outfit;

    return `ULTRA hyper-realistic premium 3D urban big-head designer toy character render. Resolution: 1024x1024.
Big-head proportions: head_scale=${headScale}%, shoe_scale=${shoeScale}%, compact toy body, oversized toy feet.
Stylize level: ${stylizeStrength * 100}%.
Subject/identity: ${subjectFinal}.
Wardrobe: ${outfitFinal}. Accessories: ${accessories}.
Hair: ${hair}. Skin tone: ${skinTone}.
Mood/expression: ${mood}. Pose: ${pose}.
Materials: ${glossDesc}, realistic micro-scratches, subtle fingerprints, accurate reflections. Gloss factor: ${glossLevel}.
Lighting: cinematic 3-point studio lighting with rim light, realistic shadows, subtle neon edge accent.
Camera: 70mm portrait look, shallow depth of field, crisp facial focus.
Background/environment: ${background}.
Color grade: cinematic contrast, clean highlights, detailed midtones.
${baseImage ? `CRITICAL INSTRUCTION: Ignore 'Subject/identity' and 'Wardrobe' text prompts. Instead, use the provided reference image as the SOLE SOURCE for the character's identity, facial features, and outfit. Apply ${referenceStrength * 100}% fidelity to the image content while morphing the subject into the 3D designer toy aesthetic.` : ''}

NEGATIVE:
${DEFAULT_NEGATIVE}`;
  };

  const handleCreate = async () => {
    setLoading(true);
    setError(null);
    const finalPrompt = constructPrompt();
    
    try {
      let url;
      if (baseImage) {
        url = await editImageWithText(baseImage, finalPrompt);
      } else {
        url = await generateImageFromText(finalPrompt, "1:1");
      }

      onGenerated({
        id: Math.random().toString(36).substring(7),
        url,
        prompt: baseImage ? `Ref-based: Toy Character` : `Toy: ${subject}`,
        timestamp: Date.now(),
        type: baseImage ? 'edit' : 'generation',
        aspectRatio: "1:1"
      });
    } catch (err: any) {
      setError(err.message || 'Toy creation failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => setBaseImage(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-widest flex items-center">
          <i className="fas fa-microchip mr-2"></i> Toy Configuration
        </h3>
        <button 
          onClick={randomize}
          disabled={isLoading}
          className="text-xs bg-indigo-900/50 hover:bg-indigo-800 text-indigo-200 px-3 py-1.5 rounded-lg border border-indigo-500/30 transition-all"
        >
          <i className="fas fa-dice mr-2"></i> Surprise Me
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Basic Info */}
        <div className="space-y-4">
          <div className={`space-y-1 transition-opacity duration-300 ${baseImage ? 'opacity-40' : 'opacity-100'}`}>
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter flex items-center justify-between">
              Identity
              {baseImage && <span className="text-[9px] text-indigo-400 italic">Overridden by image</span>}
            </label>
            <input 
              value={baseImage ? "Source Photo Content" : subject} 
              onChange={e => setSubject(e.target.value)}
              disabled={!!baseImage}
              className={`w-full bg-slate-900/50 border border-white/5 rounded-lg px-3 py-2 text-sm focus:border-indigo-500/50 outline-none transition-all ${baseImage ? 'cursor-not-allowed italic' : ''}`}
              placeholder="e.g. Street samurai"
            />
          </div>
          <div className={`space-y-1 transition-opacity duration-300 ${baseImage ? 'opacity-40' : 'opacity-100'}`}>
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter flex items-center justify-between">
              Outfit
              {baseImage && <span className="text-[9px] text-indigo-400 italic">Overridden by image</span>}
            </label>
            <input 
              value={baseImage ? "Source Photo Outfit" : outfit} 
              onChange={e => setOutfit(e.target.value)}
              disabled={!!baseImage}
              className={`w-full bg-slate-900/50 border border-white/5 rounded-lg px-3 py-2 text-sm focus:border-indigo-500/50 outline-none transition-all ${baseImage ? 'cursor-not-allowed italic' : ''}`}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Accessories</label>
            <input 
              value={accessories} onChange={e => setAccessories(e.target.value)}
              className="w-full bg-slate-900/50 border border-white/5 rounded-lg px-3 py-2 text-sm focus:border-indigo-500/50 outline-none transition-all"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Background</label>
            <input 
              value={background} onChange={e => setBackground(e.target.value)}
              className="w-full bg-slate-900/50 border border-white/5 rounded-lg px-3 py-2 text-sm focus:border-indigo-500/50 outline-none transition-all"
            />
          </div>
        </div>

        {/* Character Attributes */}
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Hair Style/Color</label>
            <input 
              value={hair} onChange={e => setHair(e.target.value)}
              className="w-full bg-slate-900/50 border border-white/5 rounded-lg px-3 py-2 text-sm focus:border-indigo-500/50 outline-none transition-all"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Pose & Mood</label>
            <div className="grid grid-cols-2 gap-2">
              <input 
                value={pose} onChange={e => setPose(e.target.value)}
                className="bg-slate-900/50 border border-white/5 rounded-lg px-3 py-2 text-sm focus:border-indigo-500/50 outline-none transition-all"
                placeholder="Pose"
              />
              <input 
                value={mood} onChange={e => setMood(e.target.value)}
                className="bg-slate-900/50 border border-white/5 rounded-lg px-3 py-2 text-sm focus:border-indigo-500/50 outline-none transition-all"
                placeholder="Mood"
              />
            </div>
          </div>
          
          <div className="pt-2 border-t border-white/5 space-y-3">
             <div className="space-y-1">
               <div className="flex justify-between items-center">
                 <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Head Scale</label>
                 <span className="text-[10px] text-indigo-400 font-bold">{headScale}%</span>
               </div>
               <input 
                 type="range" min="80" max="250" value={headScale} 
                 onChange={e => setHeadScale(parseInt(e.target.value))}
                 className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
               />
             </div>

             <div className="space-y-1">
               <div className="flex justify-between items-center">
                 <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Shoe Scale</label>
                 <span className="text-[10px] text-indigo-400 font-bold">{shoeScale}%</span>
               </div>
               <input 
                 type="range" min="80" max="250" value={shoeScale} 
                 onChange={e => setShoeScale(parseInt(e.target.value))}
                 className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
               />
             </div>
             
             <div className="space-y-1">
               <div className="flex justify-between items-center">
                 <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Gloss Level</label>
                 <span className="text-[10px] text-indigo-400 font-bold">{(glossLevel * 100).toFixed(0)}%</span>
               </div>
               <input 
                 type="range" min="0" max="1" step="0.01" value={glossLevel} 
                 onChange={e => setGlossLevel(parseFloat(e.target.value))}
                 className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
               />
             </div>

             <div className="space-y-1">
               <div className="flex justify-between items-center">
                 <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Stylize Strength</label>
                 <span className="text-[10px] text-indigo-400 font-bold">{(stylizeStrength * 100).toFixed(0)}%</span>
               </div>
               <input 
                 type="range" min="0" max="1" step="0.01" value={stylizeStrength} 
                 onChange={e => setStylizeStrength(parseFloat(e.target.value))}
                 className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
               />
             </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Reference Photo (Source of Character & Outfit)</label>
          <div 
            onClick={() => fileInputRef.current?.click()}
            className={`w-full rounded-xl border-2 border-dashed flex flex-col p-4 cursor-pointer transition-all ${
              baseImage ? 'border-indigo-500/50 bg-indigo-500/5' : 'border-white/5 bg-slate-900/30 hover:bg-slate-800/50'
            }`}
          >
            {baseImage ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <img src={baseImage} className="w-16 h-16 rounded-lg object-cover border border-white/10" alt="ref" />
                  <div className="flex-1">
                    <p className="text-xs text-indigo-400 font-bold flex items-center">
                      <i className="fas fa-lock mr-2"></i> Identity & Outfit Locked
                    </p>
                    <p className="text-[10px] text-slate-500">Extracting features from reference image.</p>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setBaseImage(null); }}
                    className="w-8 h-8 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center hover:bg-red-500/40 transition-all"
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>
                
                <div className="space-y-1 px-1">
                   <div className="flex justify-between items-center">
                     <label className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Reference Influence</label>
                     <span className="text-[10px] text-indigo-400 font-bold">{(referenceStrength * 100).toFixed(0)}%</span>
                   </div>
                   <input 
                     type="range" min="0" max="1" step="0.01" value={referenceStrength} 
                     onChange={e => { e.stopPropagation(); setReferenceStrength(parseFloat(e.target.value)); }}
                     className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                   />
                 </div>
              </div>
            ) : (
              <div className="text-center py-2">
                <i className="fas fa-camera text-slate-600 mb-2 text-xl"></i>
                <p className="text-xs text-slate-400 font-medium">Add source photo to stylize</p>
                <p className="text-[10px] text-slate-600 mt-1 uppercase tracking-tighter">Overrides Identity & Outfit fields</p>
              </div>
            )}
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
          </div>
        </div>
      </div>

      <button
        onClick={handleCreate}
        disabled={isLoading}
        className={`w-full py-4 rounded-xl font-black text-lg uppercase tracking-widest flex items-center justify-center transition-all shadow-xl ${
          isLoading
            ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
            : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:shadow-indigo-500/20 text-white hover:scale-[1.01]'
        }`}
      >
        {isLoading ? (
          <><i className="fas fa-circle-notch fa-spin mr-3"></i> Crafting Vinyl...</>
        ) : (
          <><i className="fas fa-robot mr-3"></i> Render Premium Toy</>
        )}
      </button>

      <div className="bg-indigo-950/30 border border-indigo-500/10 rounded-xl p-3">
        <p className="text-[10px] text-indigo-300 italic leading-relaxed text-center opacity-80">
          "Current Spec: {headScale}% head, {shoeScale}% shoe, {glossLevel.toFixed(2)} gloss, {stylizeStrength.toFixed(2)} stylize, 1024x1024 master render"
        </p>
      </div>
    </div>
  );
};

export default ToyStudio;
