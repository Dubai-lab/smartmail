import { useState, useEffect } from 'react';
import { TemplateProvider, useTemplate } from './TemplateContext';
import TemplateList from './TemplateList';
import TemplateBuilder from './TemplateBuilder';
import TemplateProperties from './TemplateProperties';
import ExportHTML from './ExportHTML';
import PreviewEmail from './PreviewEmail';
import { templatesService } from '../../services/templates';
import { PanelGroup, Panel, PanelResizeHandle } from 'react-resizable-panels';
import '../../styles/templates.css';

export default function TemplatePage() {
  return (
    <TemplateProvider>
      <TemplatePageContent />
    </TemplateProvider>
  );
}

function TemplatePageContent() {
  const { getDesignJson, getHtml, undo, redo, canUndo, canRedo, deleteSelectedBlocks, duplicateSelectedBlocks } = useTemplate();
  const [showExport, setShowExport] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [templateSubject, setTemplateSubject] = useState('');
  const [saveError, setSaveError] = useState('');
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'z':
            if (e.shiftKey) {
              e.preventDefault();
              redo();
            } else {
              e.preventDefault();
              undo();
            }
            break;
          case 'y':
            e.preventDefault();
            redo();
            break;
          case 'd':
            e.preventDefault();
            duplicateSelectedBlocks();
            break;
        }
      } else if (e.key === 'Delete') {
        e.preventDefault();
        deleteSelectedBlocks();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, deleteSelectedBlocks, duplicateSelectedBlocks]);

  const handleSaveTemplate = async () => {
    if (!templateName.trim() || !templateSubject.trim()) {
      alert('Please enter template name and subject');
      return;
    }

    setLoading(true);
    setSaveError('');
    try {
      // Get current template data from context
      const designJson = getDesignJson();
      const html = getHtml();

      // Extract variables from HTML content (look for {{variable}} patterns)
      const variableRegex = /\{\{(\w+)\}\}/g;
      const variables: string[] = [];
      let match;

      // Extract from HTML
      while ((match = variableRegex.exec(html)) !== null) {
        const variable = match[1];
        if (!variables.includes(variable)) {
          variables.push(variable);
        }
      }

      // Extract from subject (reset regex)
      variableRegex.lastIndex = 0;
      while ((match = variableRegex.exec(templateSubject)) !== null) {
        const variable = match[1];
        if (!variables.includes(variable)) {
          variables.push(variable);
        }
      }

      const templateData = {
        name: templateName,
        subject: templateSubject,
        designJson,
        html,
        variables,
      };

      if (editingTemplateId) {
        // Update existing template
        await templatesService.update(editingTemplateId, templateData);
        alert('Template updated successfully!');
      } else {
        // Create new template
        await templatesService.create(templateData);
        alert('Template saved successfully!');
      }

      setShowSaveDialog(false);
      setTemplateName('');
      setTemplateSubject('');
      setEditingTemplateId(null);
    } catch (error) {
      const errorMessage = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to save template. Please try again.';
      setSaveError(errorMessage);
      console.error('Failed to save template:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="template-page">
      {/* Canvas Header */}
      <div className="canvas-header">
        <div className="canvas-tools">
          <button className="tool-btn" onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)">
            ↶ Undo
          </button>
          <button className="tool-btn" onClick={redo} disabled={!canRedo} title="Redo (Ctrl+Y)">
            ↷ Redo
          </button>
          <div className="separator"></div>
          <button className="tool-btn" onClick={() => setShowSaveDialog(true)}>
            💾 Save
          </button>
          <button className="tool-btn" onClick={() => setShowExport(true)}>
            📤 Export
          </button>
          <button className="tool-btn" onClick={() => setShowPreview(true)}>
            👁️ Preview
          </button>
        </div>
        <div className="canvas-info">
          {editingTemplateId ? `Editing: ${templateName}` : 'New Template'}
        </div>
      </div>

      {/* Canvas Body */}
      <PanelGroup direction="horizontal" className="canvas-body">
        <Panel defaultSize={20} minSize={15} maxSize={40}>
          <TemplateList />
        </Panel>
        <PanelResizeHandle className="resize-handle" />
        <Panel defaultSize={60} minSize={30}>
          <TemplateBuilder />
        </Panel>
        <PanelResizeHandle className="resize-handle" />
        <Panel defaultSize={20} minSize={15} maxSize={40}>
          <TemplateProperties />
        </Panel>
      </PanelGroup>

      {/* Modals */}
      <ExportHTML isOpen={showExport} onClose={() => setShowExport(false)} />
      <PreviewEmail isOpen={showPreview} onClose={() => setShowPreview(false)} />

      {/* Save Template Dialog */}
      {showSaveDialog && (
        <div className="save-dialog-overlay">
        <div className="save-dialog">
            <h3>{editingTemplateId ? 'Update Template' : 'Save Template'}</h3>
            {saveError && <div className="error-message">{saveError}</div>}
            <div className="form-group">
              <label>Template Name</label>
              <input
                type="text"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder="Enter template name"
              />
            </div>
            <div className="form-group">
              <label>Email Subject</label>
              <input
                type="text"
                value={templateSubject}
                onChange={(e) => setTemplateSubject(e.target.value)}
                placeholder="Enter email subject"
              />
            </div>
            <div className="dialog-actions">
              <button
                className="btn"
                onClick={handleSaveTemplate}
                disabled={loading}
              >
                {loading ? 'Saving...' : (editingTemplateId ? 'Update Template' : 'Save Template')}
              </button>
              <button
                className="btn-outline"
                onClick={() => {
                  setShowSaveDialog(false);
                  setTemplateName('');
                  setTemplateSubject('');
                  setEditingTemplateId(null);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
