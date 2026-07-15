import './Home.css';
import Editor from '../components/Editor';
import Sidebar from '../components/Sidebar';
import { useState } from 'react';
import { FileSystemItem } from '../types/FileSystemItem';
import { PanelLeftOpen } from 'lucide-react';

export interface HomeProps {}

function EditorLayout() {
  const [content, setContent] = useState('');
  const [hiddenSidebar, setHiddenSidebar] = useState(false);
  const [tabs, setTabs] = useState<FileSystemItem[]>();
  const [tabSelected, setTabSelected] = useState<FileSystemItem>();


  const handleFileSelected = (content: string, item: FileSystemItem) => {
    setContent(content);
    setTabSelected(item)
  }

  const handleOnItemsFound = (items: FileSystemItem[]) => {
    setTabs(items);
  }

  const handleTabSelected = (content: string) => {
    console.log('content abierto desde el tab: ', content)
    setContent(content)
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        {!hiddenSidebar
          ? <Sidebar onFileSelected={handleFileSelected} onItemsFound={handleOnItemsFound} onHideSidebar={() => setHiddenSidebar(true)} />
          : (
            <div className="sidebar-show-button">
              <button title="Show Sidebar" aria-label="Show Sidebar" onClick={() => setHiddenSidebar(false)}>
                <PanelLeftOpen size={14} aria-hidden="true" />
              </button>
            </div>
          )
        }
      </aside>
      <main className="editor">
        <Editor content={content} itemSelected={tabSelected!} items={tabs || []} onClickTab={handleTabSelected} />
      </main>
    </div>
  );
}

function Home(props: HomeProps) {
  return <EditorLayout />;
}

export default Home;
