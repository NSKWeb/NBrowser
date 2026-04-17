import { useState, useEffect } from 'react';
import { Zap, Plus, Play, Edit2, Trash2, Search, Filter } from 'lucide-react';
import { Automation } from '../lib/types';
import { api } from '../lib/api';
import { AutomationEditor } from '../components/AutomationEditor';

interface AutomationsPageProps {
  onRecord: () => void;
}

export const AutomationsPage: React.FC<AutomationsPageProps> = ({ onRecord }) => {
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingAutomation, setEditingAutomation] = useState<Automation | null>(null);

  const fetchAutomations = async () => {
    try {
      setLoading(true);
      const data = await api.automations.list();
      setAutomations(data);
    } catch (error) {
      console.error('Failed to fetch automations:', error);
      window.electronAPI?.notification?.show({
        title: 'Error',
        body: 'Failed to load automations',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAutomations();
  }, []);

  const handleRun = async (id: string) => {
    try {
      await api.automations.run(id);
      window.electronAPI?.notification?.show({
        title: 'Automation Started',
        body: 'The automation is now running.',
        type: 'success'
      });
    } catch (error: any) {
      window.electronAPI?.notification?.show({
        title: 'Run Failed',
        body: error.message || 'Could not start automation',
        type: 'error'
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this automation?')) return;
    
    try {
      await api.automations.delete(id);
      setAutomations(automations.filter(a => a.id !== id));
      window.electronAPI?.notification?.show({
        title: 'Automation Deleted',
        body: 'Automation has been removed.',
        type: 'success'
      });
    } catch (error) {
      window.electronAPI?.notification?.show({
        title: 'Delete Failed',
        body: 'Could not delete automation',
        type: 'error'
      });
    }
  };

  const handleCreateNew = () => {
    const newAutomation: Partial<Automation> = {
      name: 'New Automation',
      description: '',
      actions: [],
      status: 'idle',
    };
    setEditingAutomation(newAutomation as Automation);
  };

  const handleSaveAutomation = async (automation: Automation) => {
    try {
      if (automation.id) {
        await api.automations.update(automation.id, automation);
      } else {
        await api.automations.create(automation);
      }
      setEditingAutomation(null);
      fetchAutomations();
      window.electronAPI?.notification?.show({
        title: 'Automation Saved',
        body: 'Your changes have been saved.',
        type: 'success'
      });
    } catch (error) {
      window.electronAPI?.notification?.show({
        title: 'Save Failed',
        body: 'Could not save automation',
        type: 'error'
      });
    }
  };

  const filteredAutomations = automations.filter(a => 
    a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (editingAutomation) {
    return (
      <div className="h-full flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">
            {editingAutomation.id ? 'Edit Automation' : 'New Automation'}
          </h1>
          <button 
            className="btn btn-secondary"
            onClick={() => setEditingAutomation(null)}
          >
            Back to List
          </button>
        </div>
        <AutomationEditor 
          automation={editingAutomation} 
          onSave={handleSaveAutomation}
          onCancel={() => setEditingAutomation(null)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Automations</h1>
          <p className="text-dark-400">Create and manage automation scripts</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-secondary" onClick={onRecord}>
            <Zap className="w-4 h-4" />
            Record
          </button>
          <button className="btn btn-primary" onClick={handleCreateNew}>
            <Plus className="w-4 h-4" />
            New Automation
          </button>
        </div>
      </div>

      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
          <input
            type="text"
            className="input pl-10"
            placeholder="Search automations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button className="btn btn-secondary">
          <Filter className="w-4 h-4" />
          Filter
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
        </div>
      ) : filteredAutomations.length === 0 ? (
        <div className="card text-center py-20">
          <Zap className="w-12 h-12 mx-auto mb-4 text-dark-500" />
          <p className="text-dark-400">
            {searchQuery ? 'No automations found matching your search' : 'No automations yet. Create your first one to get started!'}
          </p>
          {!searchQuery && (
            <button className="btn btn-primary mt-4" onClick={handleCreateNew}>
              <Plus className="w-4 h-4" />
              Create Automation
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAutomations.map((automation) => (
            <div key={automation.id} className="card-hover group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary-500/20 text-primary-400">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{automation.name}</h3>
                    <p className="text-sm text-dark-400">{automation.actions.length} steps</p>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    className="p-1.5 hover:bg-dark-700 rounded text-dark-300 hover:text-white"
                    onClick={() => setEditingAutomation(automation)}
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    className="p-1.5 hover:bg-dark-700 rounded text-dark-300 hover:text-red-400"
                    onClick={() => handleDelete(automation.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <p className="text-sm text-dark-300 line-clamp-2 mb-4 h-10">
                {automation.description || 'No description provided.'}
              </p>

              <div className="flex items-center justify-between mt-auto pt-4 border-t border-dark-800">
                <span className="text-xs text-dark-500">
                  Last run: {automation.lastRun ? new Date(automation.lastRun).toLocaleDateString() : 'Never'}
                </span>
                <button 
                  className="btn btn-primary btn-sm px-4"
                  onClick={() => handleRun(automation.id)}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Run
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
