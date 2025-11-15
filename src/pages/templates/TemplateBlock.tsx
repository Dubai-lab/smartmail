import { useDrag, useDrop } from 'react-dnd';
import { useRef, useEffect } from 'react';
import { getEmptyImage } from 'react-dnd-html5-backend';
import { useTemplate } from './TemplateContext';
import type { Block } from './TemplateContext';

interface TemplateBlockProps {
  block: Block;
  index: number;
  parentId?: string;
}

export default function TemplateBlock({ block, index, parentId }: TemplateBlockProps) {
  const { updateBlockContent, reorderBlocks, reorderChildren, selectBlock, selectedBlockId, deleteBlock, updateBlockStyle } = useTemplate();
  const ref = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [{ isDragging }, dragRef, preview] = useDrag({
    type: 'BLOCK',
    item: { index, blockId: block.id },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  // Hide the default drag preview to prevent screen darkening
  useEffect(() => {
    preview(getEmptyImage(), { captureDraggingState: true });
  }, [preview]);

  const [, dropRef] = useDrop({
    accept: 'BLOCK',
    hover: (item: { index: number; blockId: string }) => {
      if (item.blockId !== block.id) {
        if (parentId) {
          reorderChildren(parentId, item.index, index);
        } else {
          reorderBlocks(item.index, index);
        }
        item.index = index;
      }
    },
  });

  // Frames are not draggable
  if (block.type !== 'frame') {
    dragRef(ref);
  }
  dropRef(ref);

  // Handle link insertion for text blocks
  useEffect(() => {
    if (block.type === 'text' && block.styles?.pendingLinkUrl && textareaRef.current) {
      const textarea = textareaRef.current;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const selectedText = block.content?.substring(start, end) || '';

      if (selectedText) {
        const before = block.content?.substring(0, start) || '';
        const after = block.content?.substring(end) || '';
        const linkHtml = `<a href="${block.styles.pendingLinkUrl}">${selectedText}</a>`;
        const newContent = before + linkHtml + after;

        updateBlockContent(block.id, newContent);
        updateBlockStyle(block.id, 'pendingLinkUrl', '');
      }
    }
  }, [block.styles?.pendingLinkUrl, block.content, block.id, block.type, updateBlockContent, updateBlockStyle]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateBlockContent(block.id, e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      // Allow typing {{variable}} patterns
    }
  };

  const isSelected = selectedBlockId === block.id;

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteBlock(block.id);
  };

  // Compute style with gradient
  const computedStyle: React.CSSProperties = { ...block.styles, position: 'relative' };
  if (block.gradient?.enabled) {
    const direction = block.gradient.direction === 'to right' ? 'to right' :
                     block.gradient.direction === 'to bottom' ? 'to bottom' :
                     block.gradient.direction === 'to bottom right' ? 'to bottom right' : 'to right';
    computedStyle.background = `linear-gradient(${direction}, ${block.gradient.startColor}, ${block.gradient.endColor})`;
    // Remove backgroundColor if gradient is enabled
    delete computedStyle.backgroundColor;
  }

  return (
    <div
      ref={ref}
      className={`block-item ${isDragging ? 'dragging' : ''} ${
        isSelected ? 'selected' : ''
      }`}
      onClick={(e) => {
        e.stopPropagation();
        selectBlock(block.id);
      }}
      onDragStart={(e) => e.preventDefault()}
      style={computedStyle}
    >
      {isSelected && (
        <button
          className="delete-block-btn"
          onClick={handleDelete}
          title="Delete block"
        >
          ×
        </button>
      )}
      {block.type === 'header' && (
        <input
          value={block.content}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          className="block-header"
          placeholder="Type your header text, use {{VARIABLE}} for dynamic content"
        />
      )}
      {block.type === 'text' && (
        <div className="text-editor-container">
          <textarea
            ref={textareaRef}
            value={block.content}
            onChange={(e) => updateBlockContent(block.id, e.target.value)}
            className="block-text"
            placeholder="Type your text, use {{VARIABLE}} for dynamic content"
            rows={3}
            style={{ resize: 'vertical', minHeight: '60px' }}
          />
          {block.styles?.pendingLinkUrl && (
            <div className="link-insert-notification">
              <small style={{ color: '#007bff', fontSize: '0.8rem' }}>
                Click "Insert" in properties panel to add link to selected text
              </small>
            </div>
          )}
        </div>
      )}
      {block.type === 'button' && (
        <button className="btn-primary">{block.content}</button>
      )}
      {block.type === 'image' && (
        <div className="image-block">
          {block.content ? (
            <img
              src={block.content}
              alt="template image"
              style={{
                width: block.styles?.width || 200,
                height: block.styles?.height || 150,
                borderRadius: block.styles?.borderRadius || 8,
                objectFit: 'cover'
              }}
              onError={(e) => {
                e.currentTarget.src = 'https://via.placeholder.com/150?text=Invalid+Image';
              }}
            />
          ) : (
            <div className="image-placeholder">
              <input
                type="url"
                placeholder="Enter image URL"
                value={block.content || ''}
                onChange={(e) => updateBlockContent(block.id, e.target.value)}
                className="image-url-input"
                onClick={(e) => e.stopPropagation()}
              />
              <p>Or paste image URL above</p>
            </div>
          )}
        </div>
      )}
      {block.type === 'divider' && <hr className="divider" />}
      {block.type === 'frame' && (
        <div className="frame-container" style={{ position: 'relative', minHeight: '100px' }}>
          {(block.children || []).map((child, childIndex) => (
            <TemplateBlock key={child.id} block={child} index={childIndex} parentId={block.id} />
          ))}
        </div>
      )}
    </div>
  );
}
