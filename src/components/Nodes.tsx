import { useState, DragEvent, KeyboardEvent } from 'react';
import { FileSystemItem } from '../types/FileSystemItem';
import { Folder, FolderOpen, File, ChevronRight } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';
import './Nodes.css';

export interface NodesProps {
  items: FileSystemItem[];
  onFileSelected: (content: string, item: FileSystemItem) => void;
  depth?: number;
}

interface NodeProps {
  item: FileSystemItem;
  onFileSelected: (content: string, item: FileSystemItem) => void;
  depth: number;
}

interface DragState {
  sourcePath: string;
  sourceKind: 'file' | 'directory';
}

const DRAG_MIME = 'text/plain';

let activeDrag: DragState | null = null;

function Node({ item, onFileSelected, depth }: NodeProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [children, setChildren] = useState<FileSystemItem[] | null>(null);

  const isDirectory = item.kind === 'directory';

  const onDragStart = (e: DragEvent<HTMLElement>, item: FileSystemItem, isDirectory: boolean) => {
    const payload: DragState = {
      sourcePath: item.path,
      sourceKind: isDirectory ? 'directory' : 'file',
    };
    activeDrag = payload;
    e.dataTransfer.setData(DRAG_MIME, item.path);
    e.dataTransfer.effectAllowed = 'move';
  };

  const onDragEnter = (e: DragEvent<HTMLElement>, _item: FileSystemItem, _isDirectory: boolean) => {
    e.preventDefault();
  };

  const onDragLeave = (_e: DragEvent<HTMLElement>, _item: FileSystemItem, _isDirectory: boolean) => {
    // Evento de salida del área de drop; se puede usar para resaltar visualmente la carpeta objetivo.
  };

  const onDrop = (e: DragEvent<HTMLElement>, item: FileSystemItem, isDirectory: boolean) => {
    e.preventDefault();
    if (!isDirectory) return;

    const source = activeDrag;
    if (!source) return;
    if (source.sourcePath === item.path) return;

    console.log('source: ', source.sourcePath);
    console.log('destinationPath: ', item.path);
    console.log('move', source.sourcePath, '->', item.path);

    activeDrag = null;
  };

  const onDragEnd = () => {
    activeDrag = null;
  };

  const onDragOver = (e: DragEvent<HTMLElement>, _item: FileSystemItem, _isDirectory: boolean) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  const handleClick = async () => {
    if (!isDirectory) {
      try {
        const content = await invoke<string>('read_file_content', { path: item.path });
        onFileSelected(content, item);
      } catch (err) {
        console.error(err);
        return;
      }
    }

    if (children === null) {
      try {
        const folderItems = await invoke<FileSystemItem[]>('get_items_from_directory', { path: item.path });
        setChildren(folderItems);
      } catch (error) {
        console.error(error);
        return;
      }
    }
    setIsOpen((previousValue) => !previousValue);
  };

  const FolderIcon = isOpen ? FolderOpen : Folder;

  return (
    <li className="file-node">
      <div
        role="button"
        tabIndex={0}
        className="file-node__row"
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        style={{ paddingLeft: `${depth * 14 + 8}px` }}
        draggable
        onDragStart={(e) => onDragStart(e, item, isDirectory)}
        onDragEnd={onDragEnd}
        onDragEnter={(e) => onDragEnter(e, item, isDirectory)}
        onDrop={(e) => onDrop(e, item, isDirectory)}
        onDragLeave={(e) => onDragLeave(e, item, isDirectory)}
        onDragOver={(e) => onDragOver(e, item, isDirectory)}
      >
        <span className="file-node__chevron" aria-hidden="true">
          {isDirectory && (
            <ChevronRight size={14} className={isOpen ? 'file-node__chevron--open' : ''} />
          )}
        </span>

        {isDirectory ? (
          <FolderIcon size={16} className="file-node__icon file-node__icon--folder" />
        ) : (
          <File size={16} className="file-node__icon file-node__icon--file" />
        )}

        <span className="file-node__name">{item.name}</span>
      </div>

      {isOpen && children && (
        <Nodes items={children} onFileSelected={onFileSelected} depth={depth + 1} />
      )}
    </li>
  );
}

/*
El comportamiento esperado es:

- Mostrar un icono de papel cuando es archivo
- Mostrar un icono de carpeta cuando es un directorio
- Al abrir una carpeta, se deben ver sus archivos dentro
- Al abrir un archivo, su contenido se va al editor

*/
function Nodes({ items, onFileSelected, depth = 0 }: NodesProps) {
  return (
    <ul className="file-tree">
      {items.map((item) => (
        <Node key={item.path} item={item} onFileSelected={onFileSelected} depth={depth} />
      ))}
    </ul>
  );
}

export default Nodes;
