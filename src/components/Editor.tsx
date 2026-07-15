import { useEffect, useState } from 'react';
import CodeMirror, { Extension, oneDark } from '@uiw/react-codemirror';
import { markdown } from '@codemirror/lang-markdown';
import { tags as t } from '@lezer/highlight';
import { createTheme } from '@uiw/codemirror-themes';
import { xcodeLight, xcodeDark } from '@uiw/codemirror-theme-xcode';
import Tabs from './Tabs';
import './Editor.css';
import { FileSystemItem } from '../types/FileSystemItem';

export interface EditorProps {
  content: string;
  itemSelected: FileSystemItem;
  items: FileSystemItem[];
  onClickTab: (content: string) => void;
  theme?: 'tindocs' | 'atom-one-dark' | 'xcode' | 'ayu-dark'
}

export interface Tab {
  fileName: string;
}

export interface TabsProps {
  fileName: string;
  filesOpened: string[];
  setContentOnClickTab: (content: string) => void; // retorna el contenido
}

const tindocsTheme = createTheme({
  theme: 'dark',
  settings: {
    background: '#282c34',
    backgroundImage: '',
    foreground: '#abb2bf',
    caret: '#528bff',
    selection: '#3d4353aa',
    selectionMatch: '#3d4353aa',
    lineHighlight: '#2c313c80',
    gutterBackground: '#282c34',
    gutterForeground: '#5c6370',
    gutterBorder: 'transparent',
  },
  styles: [
    { tag: t.comment, color: '#5c6370', fontStyle: 'italic' },
    { tag: t.variableName, color: '#e06c75' },
    { tag: [t.string, t.special(t.brace)], color: '#98c379' },
    { tag: t.number, color: '#d19a66' },
    { tag: t.bool, color: '#d19a66' },
    { tag: t.null, color: '#d19a66' },
    { tag: t.keyword, color: '#c678dd' },
    { tag: t.operator, color: '#56b6c2' },
    { tag: t.className, color: '#e5c07b' },
    { tag: t.definition(t.typeName), color: '#e5c07b' }, { tag: t.typeName, color: '#e5c07b' },
    { tag: t.angleBracket, color: '#abb2bf' },
    { tag: t.tagName, color: '#e06c75' },
    { tag: t.attributeName, color: '#d19a66' },
    { tag: t.definition(t.variableName), color: '#61afef' },
    { tag: t.function(t.variableName), color: '#61afef' },

    { tag: t.heading, color: '#e06c75', fontWeight: 'bold' },
    { tag: [t.heading1, t.heading2], color: '#e06c75', fontWeight: 'bold' },
    { tag: [t.heading3, t.heading4], color: '#e5c07b', fontWeight: 'bold' },
    { tag: [t.heading5, t.heading6], color: '#61afef', fontWeight: 'bold' },

    { tag: t.list, color: '#c678dd' },
    { tag: t.quote, color: '#5c6370', fontStyle: 'italic' },
    { tag: t.link, color: '#61afef', textDecoration: 'underline' },
    { tag: t.url, color: '#98c379' },
    { tag: t.monospace, color: '#98c379' },
    { tag: t.emphasis, color: '#c678dd', fontStyle: 'italic' },
    { tag: t.strong, color: '#e5c07b', fontWeight: 'bold' },
    { tag: t.strikethrough, color: '#5c6370', textDecoration: 'line-through' },
    { tag: t.contentSeparator, color: '#5c6370' },
  ],
});

function loadTheme(theme: string): Extension {
  if (theme === 'tindocs') {
    return tindocsTheme;
  } else if (theme === 'xcode-dark') {
    return xcodeDark;
  } else if (theme === 'xcode-light') {
    return xcodeLight;
  } else {
    return oneDark;
  }
}

function Editor({ content, itemSelected, items, theme = 'tindocs' }: EditorProps) {
  const [value, setValue] = useState("console.log('hello world!')");
  const [filesOpened, setFilesOpened] = useState<FileSystemItem[]>([]);

  useEffect(() => {
    setValue(content);
    if (items.length > 0) {
      if (!filesOpened.includes(itemSelected)) {
        filesOpened.push(itemSelected);
        setFilesOpened(filesOpened)
      }
    }
  }, [content, itemSelected])

  const handleOnTabSelected = (content: string) => {
    setValue(content);
  }

  return (
    <section className="editor-panel">
      <header className="editor-toolbar">
        <Tabs items={filesOpened} onTabSelected={handleOnTabSelected} />
      </header>
      <CodeMirror
        className="editor-content"
        value={value}
        height="100%"
        extensions={[markdown()]}
        onChange={(value) => setValue(value)}
        theme={loadTheme(theme)}
      />
    </section>
  );
}

export default Editor;
