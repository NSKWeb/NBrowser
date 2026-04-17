import { useState } from 'react';
import { 
  Zap, Plus, Trash2, ChevronDown, ChevronUp, 
  MousePointer, Type, Clock, Move, List, 
  Upload, Search, ShieldCheck, Globe,
  Save, X, Settings
} from 'lucide-react';
import { Automation, AutomationAction } from '../lib/types';

interface AutomationEditorProps {
  automation: Automation;
  onSave: (automation: Automation) => void;
  onCancel: () => void;
}

const actionIcons: Record<string, any> = {
  navigate: Globe,
  click: MousePointer,
  type: Type,
  wait: Clock,
  scroll: Move,
  select: List,
  upload: Upload,
  extract: Search,
  assert: ShieldCheck,
};

const arrayMove = (arr: any[], from: number, to: number) => {
  if (to < 0 || to >= arr.length) return arr;
  const newArr = [...arr];
  newArr.splice(to, 0, newArr.splice(from, 1)[0]);
  return newArr;
};

export const AutomationEditor: React.FC<AutomationEditorProps> = ({ 
  automation: initialAutomation, 
  onSave, 
  onCancel 
}) => {
  const [automation, setAutomation] = useState<Automation>({
    ...initialAutomation,
    actions: initialAutomation.actions || []
  });
  const [selectedActionIndex, setSelectedActionIndex] = useState<number | null>(null);

  const handleAddAction = (type: AutomationAction['type']) => {
    const newAction: AutomationAction = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      target: {},
    };
    
    if (type === 'navigate') newAction.url = 'https://';
    if (type === 'wait') newAction.waitTime = 1000;
    
    setAutomation({
      ...automation,
      actions: [...automation.actions, newAction]
    });
    setSelectedActionIndex(automation.actions.length);
  };

  const handleUpdateAction = (index: number, updates: Partial<AutomationAction>) => {
    const newActions = [...automation.actions];
    newActions[index] = { ...newActions[index], ...updates };
    setAutomation({ ...automation, actions: newActions });
  };

  const handleRemoveAction = (index: number) => {
    const newActions = automation.actions.filter((_, i) => i !== index);
    setAutomation({ ...automation, actions: newActions });
    if (selectedActionIndex === index) setSelectedActionIndex(null);
    else if (selectedActionIndex !== null && selectedActionIndex > index) setSelectedActionIndex(selectedActionIndex - 1);
  };

  const handleMoveAction = (index: number, direction: 'up' | 'down') => {
    const to = direction === 'up' ? index - 1 : index + 1;
    if (to < 0 || to >= automation.actions.length) return;
    
    const newActions = arrayMove(automation.actions, index, to);
    setAutomation({ ...automation, actions: newActions });
    if (selectedActionIndex === index) setSelectedActionIndex(to);
    else if (selectedActionIndex === to) setSelectedActionIndex(index);
  };

  const selectedAction = selectedActionIndex !== null ? automation.actions[selectedActionIndex] : null;

  return (
    <div className="flex-1 flex gap-6 min-h-0">
      {/* Actions List */}
      <div className="flex-1 flex flex-col card p-0 overflow-hidden">
        <div className="p-4 border-b border-dark-800 flex items-center justify-between">
          <div className="space-y-1">
            <input 
              type="text" 
              className="text-lg font-bold bg-transparent border-none p-0 focus:ring-0 w-full"
              value={automation.name}
              onChange={(e) => setAutomation({ ...automation, name: e.target.value })}
              placeholder="Automation Name"
            />
            <input 
              type="text" 
              className="text-sm text-dark-400 bg-transparent border-none p-0 focus:ring-0 w-full"
              value={automation.description || ''}
              onChange={(e) => setAutomation({ ...automation, description: e.target.value })}
              placeholder="Add description..."
            />
          </div>
          <div className="flex gap-2">
            <button className="btn btn-secondary btn-sm" onClick={onCancel}>
              <X className="w-4 h-4" />
              Cancel
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => onSave(automation)}>
              <Save className="w-4 h-4" />
              Save
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-4 space-y-2">
          {automation.actions.length === 0 ? (
            <div className="text-center py-12 text-dark-500">
              <Zap className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p>No actions added yet. Use the sidebar to add steps.</p>
            </div>
          ) : (
            automation.actions.map((action, index) => {
              const Icon = actionIcons[action.type] || Zap;
              const isSelected = selectedActionIndex === index;
              
              return (
                <div 
                  key={action.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    isSelected ? 'bg-primary-500/10 border-primary-500/50' : 'bg-dark-800/50 border-dark-700 hover:border-dark-600'
                  }`}
                  onClick={() => setSelectedActionIndex(index)}
                >
                  <div className="text-dark-500 font-mono text-xs w-4">{index + 1}</div>
                  <div className={`p-2 rounded bg-dark-700 ${isSelected ? 'text-primary-400' : 'text-dark-300'}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm capitalize">{action.type}</p>
                    <p className="text-xs text-dark-400 truncate">
                      {action.type === 'navigate' && action.url}
                      {action.type === 'click' && (action.target?.selector || action.target?.text || 'No target')}
                      {action.type === 'type' && `${action.target?.selector || 'No target'}: ${action.value}`}
                      {action.type === 'wait' && `${action.waitTime}ms`}
                      {action.type === 'scroll' && `X: ${action.scrollX}, Y: ${action.scrollY}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button 
                      className="p-1 hover:bg-dark-700 rounded text-dark-400"
                      onClick={(e) => { e.stopPropagation(); handleMoveAction(index, 'up'); }}
                      disabled={index === 0}
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button 
                      className="p-1 hover:bg-dark-700 rounded text-dark-400"
                      onClick={(e) => { e.stopPropagation(); handleMoveAction(index, 'down'); }}
                      disabled={index === automation.actions.length - 1}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                    <button 
                      className="p-1 hover:bg-dark-700 rounded text-red-400/70 hover:text-red-400"
                      onClick={(e) => { e.stopPropagation(); handleRemoveAction(index); }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="p-4 border-t border-dark-800 grid grid-cols-5 gap-2">
          {Object.keys(actionIcons).map((type) => {
            const Icon = actionIcons[type];
            return (
              <button
                key={type}
                className="flex flex-col items-center gap-1 p-2 rounded hover:bg-dark-800 text-dark-400 hover:text-white transition-colors"
                onClick={() => handleAddAction(type as any)}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] uppercase font-bold tracking-wider">{type}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Property Inspector */}
      <div className="w-80 card flex flex-col">
        <div className="p-4 border-b border-dark-800">
          <h3 className="font-semibold flex items-center gap-2">
            <Settings className="w-4 h-4 text-dark-400" />
            Properties
          </h3>
        </div>
        
        <div className="flex-1 overflow-auto p-4">
          {!selectedAction ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-dark-500">
              <MousePointer className="w-8 h-8 mb-2 opacity-20" />
              <p className="text-sm">Select an action to edit its properties</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-dark-400 uppercase tracking-wider">Action Type</label>
                <div className="px-3 py-2 rounded bg-dark-800 border border-dark-700 text-sm capitalize">
                  {selectedAction.type}
                </div>
              </div>

              {(selectedAction.type === 'click' || selectedAction.type === 'type' || selectedAction.type === 'select' || selectedAction.type === 'extract') && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-dark-400 uppercase tracking-wider">Selector (CSS)</label>
                    <input 
                      type="text" 
                      className="input text-sm"
                      value={selectedAction.target?.selector || ''}
                      onChange={(e) => handleUpdateAction(selectedActionIndex!, { 
                        target: { ...selectedAction.target, selector: e.target.value } 
                      })}
                      placeholder="e.g. #submit-button"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-dark-400 uppercase tracking-wider">XPath</label>
                    <input 
                      type="text" 
                      className="input text-sm"
                      value={selectedAction.target?.xpath || ''}
                      onChange={(e) => handleUpdateAction(selectedActionIndex!, { 
                        target: { ...selectedAction.target, xpath: e.target.value } 
                      })}
                      placeholder="e.g. //button[@type='submit']"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-dark-400 uppercase tracking-wider">Text Content</label>
                    <input 
                      type="text" 
                      className="input text-sm"
                      value={selectedAction.target?.text || ''}
                      onChange={(e) => handleUpdateAction(selectedActionIndex!, { 
                        target: { ...selectedAction.target, text: e.target.value } 
                      })}
                      placeholder="e.g. Submit"
                    />
                  </div>
                </>
              )}

              {selectedAction.type === 'navigate' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-dark-400 uppercase tracking-wider">URL</label>
                  <input 
                    type="text" 
                    className="input text-sm"
                    value={selectedAction.url || ''}
                    onChange={(e) => handleUpdateAction(selectedActionIndex!, { url: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
              )}

              {selectedAction.type === 'type' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-dark-400 uppercase tracking-wider">Value to Type</label>
                  <input 
                    type="text" 
                    className="input text-sm"
                    value={selectedAction.value || ''}
                    onChange={(e) => handleUpdateAction(selectedActionIndex!, { value: e.target.value })}
                    placeholder="Enter text..."
                  />
                </div>
              )}

              {selectedAction.type === 'wait' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-dark-400 uppercase tracking-wider">Wait Time (ms)</label>
                  <input 
                    type="number" 
                    className="input text-sm"
                    value={selectedAction.waitTime || 0}
                    onChange={(e) => handleUpdateAction(selectedActionIndex!, { waitTime: parseInt(e.target.value) || 0 })}
                  />
                </div>
              )}

              {selectedAction.type === 'scroll' && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-dark-400 uppercase tracking-wider">Scroll X</label>
                    <input 
                      type="number" 
                      className="input text-sm"
                      value={selectedAction.scrollX || 0}
                      onChange={(e) => handleUpdateAction(selectedActionIndex!, { scrollX: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-dark-400 uppercase tracking-wider">Scroll Y</label>
                    <input 
                      type="number" 
                      className="input text-sm"
                      value={selectedAction.scrollY || 0}
                      onChange={(e) => handleUpdateAction(selectedActionIndex!, { scrollY: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
