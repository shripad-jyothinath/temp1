import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Sparkles, Users } from "lucide-react";
import { useInfluencerStore } from "@/store/useInfluencerStore";

interface LayoutProps {
  children: ReactNode;
  title?: string;
}

export function Layout({ children, title }: LayoutProps) {
  const selectedCount = useInfluencerStore((state) => state.selectedInfluencers.length);

  return (
    <div className="flex flex-col min-h-screen px-4 md:px-8 py-6 w-full text-left">
      <header className="glass rounded-2xl px-6 py-4 mb-8 flex justify-between items-center transition-all duration-300">
        <Link to="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
          <div className="p-2 bg-indigo-500 rounded-xl text-white shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-lg md:text-xl tracking-tight bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
            Wobb Search
          </span>
        </Link>
        
        <div className="flex items-center gap-4">
          <Link 
            to="/" 
            className="text-sm font-semibold hover:text-indigo-500 transition-colors text-gray-500 dark:text-gray-400"
          >
            Explore
          </Link>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-xs font-bold border border-indigo-100 dark:border-indigo-900/50 shadow-sm">
            <Users className="w-3.5 h-3.5" />
            <span>Campaign: {selectedCount}</span>
          </div>
        </div>
      </header>
      
      {title && (
        <div className="mb-6 px-1">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            {title}
          </h1>
        </div>
      )}
      
      <main className="flex-1 w-full flex flex-col">
        {children}
      </main>
      
      <footer className="mt-16 border-t border-gray-200 dark:border-gray-800 py-6 text-center text-xs text-gray-400">
        &copy; {new Date().getFullYear()} Wobb Frontend. All rights reserved.
      </footer>
    </div>
  );
}
