import { Zap, Clock, ArrowRight, Search } from 'lucide-react';
import { AUTOMATION_TEMPLATES } from '../lib/templates';
import { AutomationTemplate } from '../lib/types';
import { useState } from 'react';

interface AutomationLibraryProps {
  onSelectTemplate: (template: AutomationTemplate) => void;
}

export const AutomationLibrary: React.FC<AutomationLibraryProps> = ({ onSelectTemplate }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTemplates = AUTOMATION_TEMPLATES.filter(template =>
    template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getActionCount = (actions: any[]) => actions.length;
  const getEstimatedTime = (actions: any[]) => {
    const totalTime = actions.reduce((acc, action) => {
      return acc + (action.waitTime || 500);
    }, 0);
    return totalTime / 1000;
  };

  return (
    <div className="automation-library">
      <div className="library-header">
        <div>
          <h2 className="text-xl font-bold">Automation Templates</h2>
          <p className="text-sm text-dark-400 mt-1">
            Start with pre-built automation templates
          </p>
        </div>
      </div>

      <div className="search-container mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-dark-500" />
          <input
            type="text"
            className="input pl-10"
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="template-grid">
        {filteredTemplates.map(template => (
          <div key={template.id} className="template-card">
            <div className="template-icon">
              <Zap className="w-6 h-6" />
            </div>
            
            <div className="template-content">
              <h3 className="template-name">{template.name}</h3>
              <p className="template-description">{template.description}</p>
              
              <div className="template-meta">
                <span className="meta-item">
                  <Zap className="w-3.5 h-3.5" />
                  {getActionCount(template.actions)} actions
                </span>
                <span className="meta-item">
                  <Clock className="w-3.5 h-3.5" />
                  ~{getEstimatedTime(template.actions)}s
                </span>
              </div>

              {template.variables && template.variables.length > 0 && (
                <div className="template-variables">
                  <span className="variables-label">Variables:</span>
                  <div className="variables-list">
                    {template.variables.slice(0, 3).map(variable => (
                      <span key={variable.name} className="variable-tag">
                        {variable.name}
                      </span>
                    ))}
                    {template.variables.length > 3 && (
                      <span className="variable-tag">
                        +{template.variables.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            <button 
              className="btn btn-primary btn-sm template-use-btn"
              onClick={() => onSelectTemplate(template)}
            >
              Use Template
              <ArrowRight className="w-4 h-4 ml-2" />
            </button>
          </div>
        ))}
      </div>

      {filteredTemplates.length === 0 && (
        <div className="empty-state">
          <Zap className="w-12 h-12 text-dark-500" />
          <p className="text-dark-400 mt-4">
            No templates found matching "{searchQuery}"
          </p>
        </div>
      )}
    </div>
  );
};

export default AutomationLibrary;
