import { useTemplate } from './TemplateContext';
import type { Block } from './TemplateContext';

export default function TemplateProperties() {
  const { blocks, selectedBlockId, updateBlockStyle, updateBlockContent, updateBlockGradient } = useTemplate();

  const findBlockById = (blocks: Block[], id: string): Block | undefined => {
    for (const block of blocks) {
      if (block.id === id) {
        return block;
      }
      if (block.children) {
        const found = findBlockById(block.children, id);
        if (found) return found;
      }
    }
    return undefined;
  };

  const block = findBlockById(blocks, selectedBlockId || '');

  if (!block)
    return (
      <aside className="template-properties">
        <h3>Properties</h3>
        <p style={{ color: '#9aa0b5', fontSize: '0.9rem' }}>Select a block to edit its properties.</p>
      </aside>
    );

  return (
    <aside className="template-properties">
      <h3>Properties</h3>

      {/* Image URL for image blocks */}
      {block.type === 'image' && (
        <div className="property-control">
          <label>Image URL</label>
          <input
            type="url"
            value={block.content || ''}
            onChange={(e) => updateBlockContent(block.id, e.target.value)}
            placeholder="https://example.com/image.jpg"
          />
        </div>
      )}

      {/* Button URL for button blocks */}
      {block.type === 'button' && (
        <div className="property-control">
          <label>Button URL</label>
          <input
            type="url"
            value={block.styles?.href || ''}
            onChange={(e) =>
              updateBlockStyle(block.id, 'href', e.target.value)
            }
            placeholder="https://example.com"
          />
        </div>
      )}

      {/* Insert Link for text blocks */}
      {block.type === 'text' && (
        <div className="property-control">
          <label>Insert Link</label>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <input
              type="url"
              value={block.styles?.linkUrl || ''}
              onChange={(e) =>
                updateBlockStyle(block.id, 'linkUrl', e.target.value)
              }
              placeholder="https://example.com"
              style={{ flex: 1 }}
            />
            <button
              className="btn-outline small"
              onClick={() => {
                const linkUrl = block.styles?.linkUrl;
                if (linkUrl) {
                  // This will be handled by the text editor component
                  // For now, we'll store the URL and let the component handle insertion
                  updateBlockStyle(block.id, 'pendingLinkUrl', linkUrl);
                }
              }}
              disabled={!block.styles?.linkUrl}
            >
              Insert
            </button>
          </div>
          <small style={{ color: '#9aa0b5', fontSize: '0.8rem', marginTop: '0.25rem', display: 'block' }}>
            Select text in the editor and click Insert to create a link
          </small>
        </div>
      )}

      {/* Button Text for button blocks */}
      {block.type === 'button' && (
        <div className="property-control">
          <label>Button Text</label>
          <input
            type="text"
            value={block.content || ''}
            onChange={(e) => updateBlockContent(block.id, e.target.value)}
            placeholder="Click Here"
          />
        </div>
      )}

      {/* Font Size - for text-based blocks */}
      {(block.type === 'header' || block.type === 'text' || block.type === 'button') && (
        <div className="property-control">
          <label>Font Size</label>
          <input
            type="number"
            value={block.styles?.fontSize || 16}
            onChange={(e) =>
              updateBlockStyle(block.id, 'fontSize', Number(e.target.value))
            }
          />
        </div>
      )}

      {/* Text Color - for text-based blocks */}
      {(block.type === 'header' || block.type === 'text' || block.type === 'button') && (
        <div className="property-control">
          <label>Text Color</label>
          <input
            type="color"
            value={block.styles?.color || '#ffffff'}
            onChange={(e) =>
              updateBlockStyle(block.id, 'color', e.target.value)
            }
          />
        </div>
      )}

      {/* Background - for all blocks except text */}
      {block.type !== 'text' && (
        <>
          <div className="property-control">
            <label>Background</label>
            <input
              type="color"
              value={block.styles?.backgroundColor || (block.type === 'button' ? '#00f5a0' : block.type === 'frame' ? '#f0f0f0' : 'transparent')}
              onChange={(e) =>
                updateBlockStyle(block.id, 'backgroundColor', e.target.value)
              }
            />
          </div>

          {/* Gradient */}
          <div className="property-control">
            <label>
              <input
                type="checkbox"
                checked={block.gradient?.enabled || false}
                onChange={(e) => {
                  const enabled = e.target.checked;
                  updateBlockGradient(block.id, {
                    enabled,
                    startColor: block.gradient?.startColor || '#ffffff',
                    endColor: block.gradient?.endColor || '#000000',
                    direction: block.gradient?.direction || 'to right',
                  });
                }}
              />
              Enable Gradient
            </label>
          </div>

          {block.gradient?.enabled && (
            <>
              <div className="property-control">
                <label>Start Color</label>
                <input
                  type="color"
                  value={block.gradient.startColor}
                  onChange={(e) =>
                    updateBlockGradient(block.id, {
                      ...block.gradient!,
                      startColor: e.target.value,
                    })
                  }
                />
              </div>
              <div className="property-control">
                <label>End Color</label>
                <input
                  type="color"
                  value={block.gradient.endColor}
                  onChange={(e) =>
                    updateBlockGradient(block.id, {
                      ...block.gradient!,
                      endColor: e.target.value,
                    })
                  }
                />
              </div>
              <div className="property-control">
                <label>Direction</label>
                <select
                  value={block.gradient.direction}
                  onChange={(e) =>
                    updateBlockGradient(block.id, {
                      ...block.gradient!,
                      direction: e.target.value,
                    })
                  }
                >
                  <option value="to right">Horizontal</option>
                  <option value="to bottom">Vertical</option>
                  <option value="to bottom right">Diagonal</option>
                </select>
              </div>
            </>
          )}
        </>
      )}

      {/* Frame-specific properties */}
      {block.type === 'frame' && (
        <>
          <div className="property-control">
            <label>Width (px)</label>
            <input
              type="number"
              value={block.styles?.width || 600}
              onChange={(e) =>
                updateBlockStyle(block.id, 'width', Number(e.target.value))
              }
            />
          </div>
          <div className="property-control">
            <label>Height (px)</label>
            <input
              type="number"
              value={block.styles?.height || 400}
              onChange={(e) =>
                updateBlockStyle(block.id, 'height', Number(e.target.value))
              }
            />
          </div>
        </>
      )}

      {/* Border Radius - for all blocks */}
      <div className="property-control">
        <label>Border Radius</label>
        <input
          type="number"
          value={block.styles?.borderRadius || 6}
          onChange={(e) =>
            updateBlockStyle(block.id, 'borderRadius', Number(e.target.value))
          }
        />
      </div>

      {/* Padding - for all blocks */}
      <div className="property-control">
        <label>Padding</label>
        <input
          type="number"
          value={block.styles?.padding || 10}
          onChange={(e) =>
            updateBlockStyle(block.id, 'padding', Number(e.target.value))
          }
        />
      </div>

      {/* Width for images */}
      {block.type === 'image' && (
        <div className="property-control">
          <label>Width (px)</label>
          <input
            type="number"
            value={block.styles?.width || 200}
            onChange={(e) =>
              updateBlockStyle(block.id, 'width', Number(e.target.value))
            }
          />
        </div>
      )}

      {/* Height for images */}
      {block.type === 'image' && (
        <div className="property-control">
          <label>Height (px)</label>
          <input
            type="number"
            value={block.styles?.height || 150}
            onChange={(e) =>
              updateBlockStyle(block.id, 'height', Number(e.target.value))
            }
          />
        </div>
      )}

      {/* Alignment - for all blocks */}
      <div className="property-control">
        <label>Alignment</label>
        <select
          value={block.styles?.textAlign || 'center'}
          onChange={(e) =>
            updateBlockStyle(block.id, 'textAlign', e.target.value)
          }
        >
          <option value="left">Left</option>
          <option value="center">Center</option>
          <option value="right">Right</option>
        </select>
      </div>
    </aside>
  );
}
