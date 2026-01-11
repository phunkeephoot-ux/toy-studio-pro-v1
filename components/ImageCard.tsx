
import React from 'react';
import { GeneratedImage } from '../types';

interface Props {
  image: GeneratedImage;
  onRemove: () => void;
}

const ImageCard: React.FC<Props> = ({ image, onRemove }) => {
  const downloadImage = () => {
    const link = document.createElement('a');
    link.href = image.url;
    link.download = `flash-canvas-${image.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const copyPrompt = () => {
    navigator.clipboard.writeText(image.prompt);
    // Simple visual feedback could be added here
  };

  return (
    <div className="group glass rounded-2xl overflow-hidden border border-white/5 hover:border-blue-500/30 transition-all duration-300 shadow-lg">
      <div className="relative aspect-square sm:aspect-video md:aspect-square lg:aspect-video bg-slate-900">
        <img 
          src={image.url} 
          alt={image.prompt} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        
        {/* Badge */}
        <div className="absolute top-3 left-3 flex gap-2">
          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
            image.type === 'generation' ? 'bg-blue-600 text-white' : 'bg-indigo-600 text-white'
          }`}>
            {image.type}
          </span>
          {image.aspectRatio && (
            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-black/60 text-slate-300 backdrop-blur-sm">
              {image.aspectRatio}
            </span>
          )}
        </div>

        {/* Floating Actions */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={onRemove}
            className="w-8 h-8 rounded-full bg-red-500/20 hover:bg-red-500/80 text-white backdrop-blur-md transition-all flex items-center justify-center"
            title="Remove from history"
          >
            <i className="fas fa-trash-alt text-xs"></i>
          </button>
        </div>

        {/* Bottom Actions Bar */}
        <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-between">
          <div className="flex gap-2">
            <button 
              onClick={downloadImage}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all flex items-center"
            >
              <i className="fas fa-download mr-1.5"></i>
              Save
            </button>
            <button 
              onClick={copyPrompt}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-all flex items-center"
              title="Copy prompt"
            >
              <i className="fas fa-copy mr-1.5"></i>
              Prompt
            </button>
          </div>
          <span className="text-[10px] text-slate-400">
            {new Date(image.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
      
      <div className="p-3">
        <p className="text-xs text-slate-400 line-clamp-2 italic leading-relaxed">
          "{image.prompt}"
        </p>
      </div>
    </div>
  );
};

export default ImageCard;
