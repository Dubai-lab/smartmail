import { useTemplate } from './TemplateContext';
import TemplateBlock from './TemplateBlock';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

export default function TemplateBuilder() {
  const { blocks } = useTemplate();

  return (
    <DndProvider backend={HTML5Backend}>
      <section className="template-builder">
        <div className="builder-preview">
          <div className="email-preview" style={{ position: 'relative' }}>
            {blocks.length === 0 && <p className="placeholder">Start by adding blocks on the left</p>}
            {blocks.map((block, index) => (
              <TemplateBlock key={block.id} block={block} index={index} />
            ))}
          </div>
        </div>
        <div className="builder-actions">
          <button className="btn-outline small">Send Test Email</button>
        </div>
      </section>
    </DndProvider>
  );
}
