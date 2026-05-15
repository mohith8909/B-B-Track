import { CHANNELS, CHANNEL_CONFIG } from '@/lib/constants';
import { ChannelIcon } from '@/components/ui/Avatar';
import { Search } from 'lucide-react';
import { useState } from 'react';

export default function ChannelSelector({ onSelect }) {
  const [search, setSearch] = useState('');

  const filteredChannels = Object.entries(CHANNELS).filter(([key, id]) => 
    CHANNEL_CONFIG[id].label.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input 
          type="text" 
          placeholder="Search channels..."
          className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {filteredChannels.map(([key, id]) => (
          <button
            key={id}
            onClick={() => onSelect(id)}
            className="flex items-center gap-4 p-4 bg-white border-2 border-slate-50 rounded-xl hover:border-accent hover:shadow-md transition-all group text-left"
          >
            <div className="p-2 bg-slate-50 rounded-lg group-hover:bg-accent/10 transition-colors">
              <ChannelIcon channel={id} size={24} />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 group-hover:text-accent transition-colors">
                {CHANNEL_CONFIG[id].label}
              </h4>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                {id.replace('_', ' ')}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
