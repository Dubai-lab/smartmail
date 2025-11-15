import { createContext, useContext, useState } from 'react';

export interface Block {
  id: string;
  type: 'header' | 'text' | 'image' | 'button' | 'divider' | 'frame';
  content?: string;
  styles?: Record<string, string | number>;
  children?: Block[];
  gradient?: {
    enabled: boolean;
    startColor: string;
    endColor: string;
    direction: string;
  };
}

interface TemplateContextType {
  blocks: Block[];
  selectedBlockId: string | null;
  selectedParentId: string | null;
  selectedBlockIds: string[]; // Multi-select support
  addBlock: (type: Block['type']) => void;
  updateBlockContent: (id: string, content: string) => void;
  updateBlockStyle: (id: string, property: string, value: string | number) => void;
  updateBlockGradient: (id: string, gradient: Block['gradient']) => void;
  reorderBlocks: (dragIndex: number, hoverIndex: number) => void;
  reorderChildren: (parentId: string, dragIndex: number, hoverIndex: number) => void;
  selectBlock: (id: string | null, multiSelect?: boolean) => void;
  deleteBlock: (id: string) => void;
  deleteSelectedBlocks: () => void;
  duplicateSelectedBlocks: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  getDesignJson: () => Record<string, unknown>;
  getHtml: () => string;
  clearBlocks: () => void;
  loadTemplate: (designJson: Record<string, unknown>) => void;
}

const TemplateContext = createContext<TemplateContextType | null>(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useTemplate = () => useContext(TemplateContext)!;

export const TemplateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);
  const [selectedBlockIds, setSelectedBlockIds] = useState<string[]>([]);

  // Undo/Redo state
  const [history, setHistory] = useState<Block[][]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const addBlockToParent = (blocks: Block[], parentId: string, newBlock: Block): Block[] => {
    return blocks.map((b) => {
      if (b.id === parentId) {
        return { ...b, children: [...(b.children || []), newBlock] };
      }
      if (b.children) {
        return { ...b, children: addBlockToParent(b.children, parentId, newBlock) };
      }
      return b;
    });
  };

  const addBlock = (type: Block['type']) => {
    const newBlock: Block = {
      id: crypto.randomUUID(),
      type,
      content:
        type === 'header'
          ? 'Your Header Text'
          : type === 'text'
          ? 'Write something amazing here...'
          : type === 'button'
          ? 'Click Me'
          : '',
      styles: {
        color: type === 'text' ? '#000000' : '#ffffff',
        backgroundColor: type === 'button' ? '#00f5a0' : type === 'frame' ? '#f0f0f0' : 'transparent',
        fontSize: 16,
        textAlign: 'center',
        borderRadius: 6,
        padding: 10,
        ...(type === 'image' && {
          width: 200,
          height: 150,
        }),
        ...(type === 'frame' && {
          width: 600,
          height: 400,
        }),
      },
      ...(type === 'frame' && { children: [] }),
    };

    setBlocks((prev) => {
      let newBlocks;
      if (selectedParentId) {
        // Add to selected frame's children (works for nested frames)
        newBlocks = addBlockToParent(prev, selectedParentId, newBlock);
      } else {
        newBlocks = [...prev, newBlock];
      }
      saveToHistory(newBlocks);
      return newBlocks;
    });
  };

  const updateBlockContent = (id: string, content: string) => {
    const updateBlockInTree = (blocks: Block[]): Block[] => {
      return blocks.map((b) => {
        if (b.id === id) {
          return { ...b, content };
        }
        if (b.children) {
          return { ...b, children: updateBlockInTree(b.children) };
        }
        return b;
      });
    };
    setBlocks((prev) => {
      const newBlocks = updateBlockInTree(prev);
      saveToHistory(newBlocks);
      return newBlocks;
    });
  };



  const updateBlockStyle = (id: string, property: string, value: string | number) => {
    const updateBlockInTree = (blocks: Block[]): Block[] => {
      return blocks.map((b) => {
        if (b.id === id) {
          return { ...b, styles: { ...b.styles, [property]: value } };
        }
        if (b.children) {
          return { ...b, children: updateBlockInTree(b.children) };
        }
        return b;
      });
    };
    setBlocks((prev) => {
      const newBlocks = updateBlockInTree(prev);
      saveToHistory(newBlocks);
      return newBlocks;
    });
  };

  const updateBlockGradient = (id: string, gradient: Block['gradient']) => {
    const updateBlockInTree = (blocks: Block[]): Block[] => {
      return blocks.map((b) => {
        if (b.id === id) {
          return { ...b, gradient };
        }
        if (b.children) {
          return { ...b, children: updateBlockInTree(b.children) };
        }
        return b;
      });
    };
    setBlocks((prev) => {
      const newBlocks = updateBlockInTree(prev);
      saveToHistory(newBlocks);
      return newBlocks;
    });
  };

  const reorderBlocks = (dragIndex: number, hoverIndex: number) => {
    setBlocks((prev) => {
      const updated = [...prev];
      const [dragged] = updated.splice(dragIndex, 1);
      updated.splice(hoverIndex, 0, dragged);
      return updated;
    });
  };

  const reorderChildren = (parentId: string, dragIndex: number, hoverIndex: number) => {
    const reorderInTree = (blocks: Block[]): Block[] => {
      return blocks.map((b) => {
        if (b.id === parentId && b.children) {
          const updatedChildren = [...b.children];
          const [dragged] = updatedChildren.splice(dragIndex, 1);
          updatedChildren.splice(hoverIndex, 0, dragged);
          return { ...b, children: updatedChildren };
        }
        if (b.children) {
          return { ...b, children: reorderInTree(b.children) };
        }
        return b;
      });
    };
    setBlocks((prev) => reorderInTree(prev));
  };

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

  const selectBlock = (id: string | null, multiSelect = false) => {
    if (multiSelect && id) {
      setSelectedBlockIds(prev => {
        if (prev.includes(id)) {
          return prev.filter(blockId => blockId !== id);
        } else {
          return [...prev, id];
        }
      });
      setSelectedBlockId(id); // Keep single selection for properties
    } else {
      setSelectedBlockIds(id ? [id] : []);
      setSelectedBlockId(id);
    }

    if (id) {
      const block = findBlockById(blocks, id);
      if (block?.type === 'frame') {
        setSelectedParentId(id);
      } else {
        setSelectedParentId(null);
      }
    } else {
      setSelectedParentId(null);
    }
  };

  const deleteBlockFromTree = (blocks: Block[], id: string): Block[] => {
    return blocks
      .filter((b) => b.id !== id)
      .map((b) => ({
        ...b,
        children: b.children ? deleteBlockFromTree(b.children, id) : undefined,
      }));
  };

  const deleteBlock = (id: string) => {
    setBlocks((prev) => deleteBlockFromTree(prev, id));
    if (selectedBlockId === id) {
      setSelectedBlockId(null);
    }
    if (selectedParentId === id) {
      setSelectedParentId(null);
    }
  };

  const getDesignJson = () => {
    const serializeBlock = (block: Block): Record<string, unknown> => ({
      id: block.id,
      type: block.type,
      content: block.content,
      styles: block.styles,
      gradient: block.gradient,
      ...(block.children && { children: block.children.map(serializeBlock) }),
    });

    return {
      blocks: blocks.map(serializeBlock),
      version: '1.0',
    };
  };

  const getHtml = () => {
    // Convert camelCase to kebab-case for email compatibility
    const camelToKebab = (str: string) =>
      str.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

    const renderBlock = (block: Block): string => {
      const styles = { ...block.styles };

      // Handle gradient
      if (block.gradient?.enabled) {
        const direction = block.gradient.direction === 'to right' ? 'to right' :
                         block.gradient.direction === 'to bottom' ? 'to bottom' :
                         block.gradient.direction === 'to bottom right' ? 'to bottom right' : 'to right';
        styles.background = `linear-gradient(${direction}, ${block.gradient.startColor}, ${block.gradient.endColor})`;
        // Remove backgroundColor if gradient is enabled
        delete styles.backgroundColor;
      }

      const style = Object.entries(styles)
        .map(([key, value]) => `${camelToKebab(key)}:${typeof value === 'number' ? value + 'px' : value}`)
        .join(';');

      switch (block.type) {
        case 'header':
          return `<h1 style="${style}">${block.content || ''}</h1>`;
        case 'text': {
          return `<p style="${style}">${(block.content || '').replace(/\n/g, '<br>')}</p>`;
        }
        case 'button':
          return `<a href="${block.styles?.href || '#'}" style="${style}; text-decoration: none; display: inline-block;">${block.content || 'Click Here'}</a>`;
        case 'image':
          return `<img src="${block.content || 'https://via.placeholder.com/150'}" style="max-width: 100%; width: ${block.styles?.width || 200}px; height: auto; ${style}" />`;
        case 'divider':
          return `<hr style="${style}" />`;
        case 'frame':
          return `<div style="${style}">${(block.children || []).map(renderBlock).join('\n')}</div>`;
        default:
          return '';
      }
    };

    return blocks.map(renderBlock).join('\n');
  };

  // Helper function to save state to history
  const saveToHistory = (newBlocks: Block[]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(JSON.parse(JSON.stringify(newBlocks))); // Deep copy
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  // Undo/Redo functions
  const undo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setBlocks(history[historyIndex - 1]);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setBlocks(history[historyIndex + 1]);
    }
  };

  // Delete selected blocks
  const deleteSelectedBlocks = () => {
    if (selectedBlockIds.length === 0) return;

    const newBlocks = deleteBlockFromTree(blocks, selectedBlockIds[0]);
    setBlocks(newBlocks);
    setSelectedBlockIds([]);
    setSelectedBlockId(null);
    setSelectedParentId(null);
    saveToHistory(newBlocks);
  };

  // Duplicate selected blocks
  const duplicateSelectedBlocks = () => {
    if (selectedBlockIds.length === 0) return;

    const newBlocks = [...blocks];
    selectedBlockIds.forEach(id => {
      const blockToDuplicate = findBlockById(newBlocks, id);
      if (blockToDuplicate) {
        const duplicatedBlock = {
          ...blockToDuplicate,
          id: crypto.randomUUID(),
        };
        newBlocks.push(duplicatedBlock);
      }
    });

    setBlocks(newBlocks);
    saveToHistory(newBlocks);
  };

  const clearBlocks = () => {
    setBlocks([]);
    setSelectedBlockId(null);
    setSelectedBlockIds([]);
    setSelectedParentId(null);
    setHistory([]);
    setHistoryIndex(-1);
  };

  const loadTemplate = (designJson: Record<string, unknown>) => {
    const templateBlocks = designJson.blocks as Block[];
    if (templateBlocks && Array.isArray(templateBlocks)) {
      setBlocks(templateBlocks);
      setSelectedBlockId(null);
      setSelectedBlockIds([]);
      setSelectedParentId(null);
      setHistory([JSON.parse(JSON.stringify(templateBlocks))]);
      setHistoryIndex(0);
    }
  };

  return (
    <TemplateContext.Provider
      value={{
        blocks,
        selectedBlockId,
        selectedParentId,
        selectedBlockIds,
        addBlock,
        updateBlockContent,
        updateBlockStyle,
        updateBlockGradient,
        reorderBlocks,
        reorderChildren,
        selectBlock,
        deleteBlock,
        deleteSelectedBlocks,
        duplicateSelectedBlocks,
        undo,
        redo,
        canUndo: historyIndex > 0,
        canRedo: historyIndex < history.length - 1,
        getDesignJson,
        getHtml,
        clearBlocks,
        loadTemplate,
      }}
    >
      {children}
    </TemplateContext.Provider>
  );
};
