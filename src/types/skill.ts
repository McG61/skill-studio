export interface FileSystemNode {
  id: string;
  name: string;
  path: string;
  type: 'file' | 'directory';
}

export interface SkillFile extends FileSystemNode {
  content: string;
  type: 'file';
}

export interface SkillDirectory extends FileSystemNode {
  children: (SkillFile | SkillDirectory)[];
  type: 'directory';
}

export interface Skill {
  id: string;
  name: string;
  description: string;
  files: SkillDirectory[];
  updatedAt: number;
}

const languageMap: Record<string, string> = {
  'js': 'javascript',
  'jsx': 'javascript',
  'ts': 'typescript',
  'tsx': 'typescript',
  'json': 'json',
  'html': 'html',
  'htm': 'html',
  'css': 'css',
  'scss': 'scss',
  'less': 'less',
  'md': 'markdown',
  'markdown': 'markdown',
  'py': 'python',
  'rb': 'ruby',
  'go': 'go',
  'rs': 'rust',
  'java': 'java',
  'kt': 'kotlin',
  'c': 'c',
  'cpp': 'cpp',
  'h': 'c',
  'hpp': 'cpp',
  'cs': 'csharp',
  'php': 'php',
  'sql': 'sql',
  'sh': 'shell',
  'bash': 'shell',
  'yaml': 'yaml',
  'yml': 'yaml',
  'xml': 'xml',
  'svg': 'xml',
  'vue': 'vue',
  'svelte': 'svelte',
  'txt': 'plaintext',
};

export function getLanguageFromFileName(fileName: string): string {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  return languageMap[ext] || 'plaintext';
}
