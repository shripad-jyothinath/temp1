import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Sparkles, Users, LogIn, LogOut } from "lucide-react";
import { useInfluencerStore } from "@/store/useInfluencerStore";

interface LayoutProps {
  children: ReactNode;
  title?: string;
}

export function Layout({ children, title }: LayoutProps) {
  const selectedCount = useInfluencerStore((state) => state.selectedInfluencers.length);
  const currentUser = useInfluencerStore((state) => state.currentUser);
  const logoutUser = useInfluencerStore((state) => state.logoutUser);
  const setAuthModalOpen = useInfluencerStore((state) => state.setAuthModalOpen);

  return (
    <div className="flex flex-col min-h-screen px-4 md:px-8 py-6 w-full text-left">
      <header className="glass header-accent rounded-2xl px-6 py-4 mb-8 flex justify-between items-center animate-slide-down">
        <Link to="/" className="flex items-center gap-2.5 hover:opacity-90 transition-opacity group">
          <div className="p-2 bg-indigo-500 rounded-xl text-white shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/40 group-hover:scale-105 transition-all duration-300">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-lg md:text-xl tracking-tight gradient-text">
            Wobb Search
          </span>
        </Link>
        
        <div className="flex items-center gap-3">
          <Link 
            to="/" 
            className="text-sm font-semibold hover:text-indigo-500 transition-colors text-gray-500 dark:text-gray-400 mr-2"
          >
            Explore
          </Link>
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-xs font-bold border border-indigo-100 dark:border-indigo-900/50 shadow-sm transition-all duration-300 ${selectedCount > 0 ? 'animate-count-pop' : ''}`}>
            <Users className="w-3.5 h-3.5" />
            <span>Campaign: {selectedCount}</span>
          </div>

          <div className="h-4 w-px bg-gray-200 dark:bg-gray-800 mx-1" />

          {currentUser ? (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                @{currentUser}
              </span>
              <button
                onClick={logoutUser}
                className="p-1.5 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all cursor-pointer"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gray-100 hover:bg-indigo-600 text-gray-700 hover:text-white dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-indigo-600 dark:hover:text-white text-xs font-bold transition-all duration-200 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </header>
      
      {title && (
        <div className="mb-6 px-1 animate-slide-up">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            {title}
          </h1>
        </div>
      )}
      
      <main className="flex-1 w-full flex flex-col animate-fade-in">
        {children}
      </main>
      
      <footer className="mt-16 py-6 text-center relative">
        <div className="absolute top-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-700 to-transparent" />
        <p className="text-xs text-gray-400 font-medium mt-2">
          &copy; {new Date().getFullYear()} Wobb Frontend. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
