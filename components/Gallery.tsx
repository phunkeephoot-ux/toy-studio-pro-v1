
import React from 'react';
import ImageCard from './ImageCard';
import { GeneratedImage } from '../types';

interface Props {
  images: GeneratedImage[];
  onRemove: (id: string) => void;
}

const Gallery: React.FC<Props> = ({ images, onRemove }) => {
  if (images.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-white/5 rounded-3xl opacity-50">
        <div className="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center mb-4">
          <i className="fas fa-images text-slate-700 text-2xl"></i>
        </div>
        <h3 className="text-slate-500 font-bold">No history yet</h3>
        <p className="text-xs text-slate-600 mt-2 max-w-[200px]">
          Start generating or editing images to see them here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 pb-8">
      {images.map((image) => (
        <ImageCard 
          key={image.id} 
          image={image} 
          onRemove={() => onRemove(image.id)} 
        />
      ))}
    </div>
  );
};

export default Gallery;
