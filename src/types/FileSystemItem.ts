export type FileSystemItem = {
  name: string;
  path: string;
  kind: 'file' | 'directory';
  size: number | null;
};
