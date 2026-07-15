import { useState } from 'react';
import { FileSystemItem } from '../types/FileSystemItem';
import { File } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';
import './Tabs.css';

export interface TabsNodesProps {
  items: FileSystemItem[];
  onTabSelected: (content: string) => void;
  depth?: number;
}

interface TabNodeProps {
  item: FileSystemItem;
  onFileSelected: (content: string) => void;
  depth: number;
}

function TabNode({ item, onFileSelected, depth }: TabNodeProps) {
  const [isSelected, setIsSelected] = useState(false);

  const handleClick = async () => {
    try {
      const content = await invoke<string>('read_file_content', {
        path: item.path,
      });
      onFileSelected(content);
    } catch (error) {
      console.error(error);
      return;
    }
    setIsSelected((previousValue) => !previousValue);
  };

  return (
    <li className="tab-item">
      <button
        type="button"
        className={`tab-item__button${isSelected ? ' tab-item__button--selected' : ''}`}
        onClick={handleClick}
        aria-pressed={isSelected}
        style={{ paddingInlineStart: `${depth * 14 + 10}px` }}
      >
        <File size={16} className="tab-item__icon" aria-hidden="true" />
        <span className="tab-item__name">{item.name}</span>
      </button>
    </li>
  );
}

function Tabs({
  items,
  onTabSelected: onFileSelected,
  depth = 0,
}: TabsNodesProps) {
  return (
    <ul className="tabs-list">
      {items.map((item) => (
        <TabNode
          key={item.path}
          item={item}
          onFileSelected={onFileSelected}
          depth={depth}
        />
      ))}
    </ul>
  );
}

export default Tabs;
