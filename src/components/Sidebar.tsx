import { CSSProperties, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { open } from '@tauri-apps/plugin-dialog';
import './Sidebar.css';
import { FileSystemItem } from '../types/FileSystemItem';
import Nodes from './Nodes';
import { FilePlus, FolderPlus, RefreshCw, ChevronsDownUp, PanelLeftClose } from 'lucide-react';

export interface SidebarProps {
  onFileSelected: (content: string, item: FileSystemItem) => void;
  onItemsFound: (items: FileSystemItem[]) => void;
  onHideSidebar: () => void;
}

interface OpenFolderButtonProps {
  onItemsLoaded: (items: FileSystemItem[]) => void;
}

function OpenFolderButton({ onItemsLoaded }: OpenFolderButtonProps) {
  const handleOpenFolder = async () => {
    const selected = await open({
      directory: true,
      multiple: false,
    });

    if (selected === null || Array.isArray(selected)) {
      return;
    }

    try {
      const fileSystemItems = await invoke<FileSystemItem[]>(
        'get_items_from_directory',
        {
          path: selected,
        },
      );
      onItemsLoaded(fileSystemItems);
    } catch (error) {
      // TODO: abrir un dialog con un mensaje de error
      console.error('No se pudo abrir la carpeta: ', error);
    }
  };

  return <button className="sidebar-open_vault_button" onClick={handleOpenFolder}>Abrir Vault</button>;
}

function SidebarToolbar({ onHideSidebar }: { onHideSidebar: () => void }) {
  return (
    <div className="sidebar-toolbar">
      <div className="sidebar-toolbar__node_system_tools">
        <button title="New File" aria-label="New File">
          <FilePlus size={14} aria-hidden="true" />
        </button>
        <button title="New Folder" aria-label="New Folder">
          <FolderPlus size={14} aria-hidden="true" />
        </button>
        <button title="Reload" aria-label="Reload">
          <RefreshCw size={14} aria-hidden="true" />
        </button>
        <button title="Collapse Folders in Explorer" aria-label="Collapse Folders in Explorer">
          <ChevronsDownUp size={14} aria-hidden="true" />
        </button>
      </div>
      <button title="Hide Sidebar" aria-label="Hide Sidebar" onClick={onHideSidebar}>
        <PanelLeftClose size={14} aria-hidden="true" />
      </button>
    </div>
  )
}


function Sidebar({ onFileSelected, onItemsFound, onHideSidebar }: SidebarProps) {
  const [items, setItems] = useState<FileSystemItem[]>([]);

  if (items.length > 0) {
    onItemsFound(items);
  }

  return (
    <div className="sidebar">
      <SidebarToolbar onHideSidebar={onHideSidebar} />
      <OpenFolderButton onItemsLoaded={setItems} />
      <div className="nodes-scroll">
        <Nodes items={items} onFileSelected={onFileSelected} />
      </div>
    </div>
  );
}

export default Sidebar;
