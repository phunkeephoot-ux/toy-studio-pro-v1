
import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import ImageGenerator from './components/ImageGenerator';
import ImageEditor from './components/ImageEditor';
import ToyStudio from './components/ToyStudio';
import Gallery from './components/Gallery';
import { GeneratedImage } from './types';

// Define explicit interfaces for ErrorBoundary props and state
interface ErrorBoundaryProps {
  // children is made optional to satisfy the JSX parser when passed as nested elements
  children?: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

// Simple Error Boundary Component for top-level stability
// Fix: Use explicit generic types to ensure props and state are correctly typed
class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  // Fix: Explicitly declare state in the class body to resolve 'Property state does not exist' errors
  public state: ErrorBoundaryState = {
    hasError: false
  };

  constructor(props: ErrorBoundaryProps) {
    super(props);
  }

  // Fix: Ensure the static method is correctly typed and named
  static getDerivedStateFromError(_error: any): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    // Fix: access state correctly via 'this.state' which now exists on the typed class
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white p-8 text-center">
          <div className="max-w-md space-y-4">
            <i className="fas fa-exclamation-triangle text-5xl text-red-500"></i>
            <h1 className="text-2xl font-bold">Something went wrong</h1>
            <p className="text-slate-400">The application encountered an unexpected error. This can happen when browser storage is full or the AI connection is interrupted.</p>
            <button 
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-indigo-600 rounded-full font-bold hover:bg-indigo-500 transition-all"
            >
              Reload Studio
            </button>
          </div>
        </div>
      );
    }
    // Fix: return children or null (if undefined) to avoid React render errors
    return this.props.children || null;
  }
}

const MAX_HISTORY = 5; // Limiting history because base64 images are very large for localStorage

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'generate' | 'edit' | 'toy'>('toy');
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load from local storage on mount with safety
  useEffect(() => {
    try {
      const saved = localStorage.getItem('toy-studio-history-v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setImages(parsed);
      }
    } catch (e) {
      console.error("Failed to load history:", e);
      localStorage.removeItem('toy-studio-history-v2');
    }
  }, []);

  // Save to local storage on update with quota safety
  useEffect(() => {
    try {
      if (images.length > 0) {
        // Prune images to keep storage safe
        const pruned = images.slice(0, MAX_HISTORY);
        localStorage.setItem('toy-studio-history-v2', JSON.stringify(pruned));
      }
    } catch (e) {
      console.warn("Storage quota reached. Pruning history further...");
      // If still failing, keep only the very last one
      try {
        localStorage.setItem('toy-studio-history-v2', JSON.stringify(images.slice(0, 1)));
      } catch (innerE) {
        localStorage.removeItem('toy-studio-history-v2');
      }
    }
  }, [images]);

  const addImage = useCallback((img: GeneratedImage) => {
    setImages(prev => [img, ...prev].slice(0, MAX_HISTORY + 5)); // Keep a bit more in memory than in storage
  }, []);

  const clearHistory = useCallback(() => {
    if (confirm('Clear creation history? This will also free up browser memory.')) {
      setImages([]);
      localStorage.removeItem('toy-studio-history-v2');
    }
  }, []);

  const removeImage = useCallback((id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
  }, []);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-slate-950 text-slate-200">
        <Header />
        
        <main className="flex-1 container mx-auto px-4 py-8 lg:px-8 max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Main Controls Area */}
            <div className="lg:col-span-7 space-y-6">
              <div className="glass rounded-2xl p-1 flex">
                <button
                  onClick={() => setActiveTab('toy')}
                  className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    activeTab === 'toy' 
                      ? 'bg-indigo-600 text-white shadow-lg' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                >
                  <i className="fas fa-robot mr-2"></i>
                  Toy Maker
                </button>
                <button
                  onClick={() => setActiveTab('generate')}
                  className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    activeTab === 'generate' 
                      ? 'bg-blue-600 text-white shadow-lg' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                >
                  <i className="fas fa-magic mr-2"></i>
                  Classic AI
                </button>
                <button
                  onClick={() => setActiveTab('edit')}
                  className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    activeTab === 'edit' 
                      ? 'bg-blue-600 text-white shadow-lg' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                >
                  <i className="fas fa-edit mr-2"></i>
                  Edit
                </button>
              </div>

              <div className="glass rounded-2xl p-6 shadow-2xl transition-all duration-300">
                {activeTab === 'toy' && (
                  <ToyStudio 
                    onGenerated={addImage} 
                    setLoading={setIsGenerating} 
                    isLoading={isGenerating}
                    setError={setError}
                  />
                )}
                {activeTab === 'generate' && (
                  <ImageGenerator 
                    onGenerated={addImage} 
                    setLoading={setIsGenerating} 
                    isLoading={isGenerating}
                    setError={setError}
                  />
                )}
                {activeTab === 'edit' && (
                  <ImageEditor 
                    onGenerated={addImage} 
                    setLoading={setIsGenerating} 
                    isLoading={isGenerating}
                    setError={setError}
                  />
                )}
              </div>

              {error && (
                <div className="bg-red-900/30 border border-red-500/50 text-red-200 px-4 py-3 rounded-xl flex items-center animate-in fade-in zoom-in duration-200">
                  <i className="fas fa-exclamation-circle mr-3"></i>
                  <span className="text-sm font-medium flex-1">{error}</span>
                  <button onClick={() => setError(null)} className="ml-2 hover:text-white p-1">
                    <i className="fas fa-times"></i>
                  </button>
                </div>
              )}
            </div>

            {/* Sidebar / History Area */}
            <div className="lg:col-span-5 h-[calc(100vh-12rem)] flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold flex items-center">
                  <i className="fas fa-history mr-2 text-blue-500"></i>
                  Session Log
                </h2>
                {images.length > 0 && (
                  <div className="flex items-center gap-4">
                     <span className="text-[10px] text-slate-600 font-bold uppercase">{images.length} items</span>
                     <button 
                      onClick={clearHistory}
                      className="text-xs text-slate-500 hover:text-red-400 transition-colors uppercase tracking-wider font-bold"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>
              
              <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
                <Gallery images={images} onRemove={removeImage} />
              </div>
            </div>
          </div>
        </main>

        <footer className="py-6 border-t border-slate-900 glass mt-auto">
          <div className="container mx-auto px-4 text-center">
            <p className="text-slate-500 text-sm">
              Powered by <span className="text-blue-500">Gemini 2.5 Flash Image</span> &bull; 3D Designer Toy Studio
            </p>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  );
};

export default App;
