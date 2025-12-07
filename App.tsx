import React, { useState, useEffect } from 'react';
import SafetyMap from './components/SafetyMap';
import MindMap from './components/MindMap';
import ChatBot from './components/ChatBot';
import { Incident } from './types';
import { ShieldAlert, Activity, BrainCircuit, MessageSquare } from 'lucide-react';

const App: React.FC = () => {
  // State for real-time simulation
  const [incidents, setIncidents] = useState<Incident[]>([]);
  // Start with a high base number representing year-to-date est (simplified)
  const [totalDeaths, setTotalDeaths] = useState<number>(1190000); 

  // Simulate real-time data feed
  useEffect(() => {
    const interval = setInterval(() => {
      // Create a random incident
      // Latitude: -90 to 90, Longitude: -180 to 180
      // Weighted slightly towards populated landmasses roughly by simple rejection sampling or just pure random for demo
      const lat = (Math.random() * 140) - 70; // Avoid extreme poles
      const lng = (Math.random() * 360) - 180;
      
      const newIncident: Incident = {
        id: Date.now().toString(),
        lat,
        lng,
        timestamp: Date.now(),
        type: Math.random() > 0.8 ? 'fatal' : 'severe'
      };

      setIncidents(prev => {
        const newer = [...prev, newIncident];
        // Keep only last 50 incidents for performance/visual clarity
        if (newer.length > 50) return newer.slice(newer.length - 50);
        return newer;
      });

      // Increment global counter approx every few seconds to match global stats (1.19m / year = ~2.2 per min)
      // We'll update visuals faster for effect
      setTotalDeaths(prev => prev + 1);

    }, 3000); // New incident every 3 seconds for visual effect

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-200 font-sans selection:bg-indigo-500/30">
      
      {/* Navbar */}
      <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-red-600 to-orange-500 p-2 rounded-lg shadow-lg shadow-red-900/20">
                <ShieldAlert className="text-white" size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">
                Global <span className="text-red-500">Traffic</span> Nexus
            </h1>
        </div>
        <div className="flex gap-6 text-sm font-medium text-slate-400">
            <div className="flex items-center gap-2">
                <Activity size={16} className="text-red-400" /> Live Monitor
            </div>
            <div className="flex items-center gap-2">
                <BrainCircuit size={16} className="text-blue-400" /> Strategy Map
            </div>
            <div className="flex items-center gap-2">
                <MessageSquare size={16} className="text-indigo-400" /> AI Assistant
            </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="flex-1 p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-4rem)]">
        
        {/* Left Col: Map & Stats (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6 h-full min-h-[500px]">
            <div className="flex-1 rounded-2xl overflow-hidden shadow-2xl border border-slate-800 relative group">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-transparent z-10"></div>
                <SafetyMap incidents={incidents} totalDeaths={totalDeaths} />
            </div>
            
            <div className="h-48 bg-slate-900 rounded-xl border border-slate-800 p-5 flex flex-col justify-between">
                <div>
                    <h3 className="text-slate-400 text-sm font-semibold uppercase tracking-wider">Quick Stats</h3>
                    <div className="mt-2 grid grid-cols-2 gap-4">
                        <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
                            <span className="text-2xl font-bold text-white block">~1.19M</span>
                            <span className="text-xs text-slate-500">Annual Fatalities (WHO)</span>
                        </div>
                        <div className="bg-slate-800/50 p-3 rounded border border-slate-700">
                            <span className="text-2xl font-bold text-orange-400 block">#1</span>
                            <span className="text-xs text-slate-500">Cause of death (ages 5-29)</span>
                        </div>
                    </div>
                </div>
                <div className="text-xs text-slate-500 italic">
                    *Map visualizes simulated live feed based on statistical averages.
                </div>
            </div>
        </div>

        {/* Right Col: Mind Map & Chat (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6 h-full">
            
            {/* Mind Map Area (Top) */}
            <div className="flex-[2] min-h-[400px]">
                <div className="h-full flex flex-col">
                    <div className="flex items-center justify-between mb-2 px-1">
                        <h2 className="font-bold text-lg text-blue-100 flex items-center gap-2">
                            <BrainCircuit className="text-blue-500" size={20} />
                            Safety Strategy Mind Map
                        </h2>
                        <span className="text-xs text-slate-500">Interactive: Drag nodes, Scroll to Zoom</span>
                    </div>
                    <MindMap />
                </div>
            </div>

            {/* Chat Area (Bottom) */}
            <div className="flex-1 min-h-[300px]">
                 <ChatBot />
            </div>
        </div>

      </main>
    </div>
  );
};

export default App;