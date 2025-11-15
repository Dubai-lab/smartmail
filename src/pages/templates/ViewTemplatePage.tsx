import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { TemplateProvider, useTemplate } from './TemplateContext';
import TemplateList from './TemplateList';
import TemplateBuilder from './TemplateBuilder';
import TemplateProperties from './TemplateProperties';
import ExportHTML from './ExportHTML';
import PreviewEmail from './PreviewEmail';
import { templatesService } from '../../services/templates';

import { PanelGroup, Panel, PanelResizeHandle } from 'react-resizable-panels';
import '../../styles/templates.css';

export default function ViewTemplatePage() {
  return (
    <TemplateProvider>
      <ViewTemplatePageContent />
    </TemplateProvider>
  );
}

function ViewTemplatePageContent() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getDesignJson, getHtml, undo, redo, canUndo, canRedo, deleteSelectedBlocks, duplicateSelectedBlocks, loadTemplate } = useTemplate();
  const [showExport, setShowExport] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [templateData, setTemplateData] = useState<{ id: string; name: string; subject: string; designJson: Record<string, unknown>; html: string; variables: string[] } | null>(null);

  // Load template data
  useEffect(() => {
    const loadTemplateData = async () => {
      if (!id) return;

      try {
        setLoading(true);
        const template = await templatesService.getById(id);
        setTemplateData(template);

        // Load template into context
        if (template.designJson) {
          loadTemplate(template.designJson);
        }
      } catch (err) {
        setError('Failed to load template');
        console.error('Failed to load template:', err);
      } finally {
        setLoading(false);
      }
    };

    loadTemplateData();
  }, [id]); // loadTemplate is stable from context, no need to include it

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
    if (!id || !templateData) return;

    try {
      const designJson = getDesignJson();
      const html = getHtml();

      await templatesService.update(id, {
        designJson,
        html,
      });

      alert('Template updated successfully!');
    } catch (err) {
      console.error('Failed to update template:', err);
      alert('Failed to update template');
    }
  };

  if (loading) {
    return (
      <div className="template-page">
        <div className="canvas-header">
          <div className="canvas-info">Loading template...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="template-page">
        <div className="canvas-header">
          <div className="canvas-info">Error: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="template-page">
      {/* Canvas Header */}
      <div className="canvas-header">
        <div className="canvas-tools">
          <button className="tool-btn" onClick={() => navigate('/dashboard/templates')} title="Back to Templates">
            ← Back
          </button>
          <button className="tool-btn" onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)">
            ↶ Undo
          </button>
          <button className="tool-btn" onClick={redo} disabled={!canRedo} title="Redo (Ctrl+Y)">
            ↷ Redo
          </button>
          <div className="separator"></div>
          <button className="tool-btn" onClick={handleSaveTemplate}>
            💾 Save Changes
          </button>
          <button className="tool-btn" onClick={() => setShowExport(true)}>
            📤 Export
          </button>
          <button className="tool-btn" onClick={() => setShowPreview(true)}>
            👁️ Preview
          </button>
        </div>
        <div className="canvas-info">
          Editing: {templateData?.name} (ID: {templateData?.id})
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
    </div>
  );
}
