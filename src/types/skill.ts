export interface FileSystemNode {
  id: string;
  name: string;
  path: string;
  type: 'file' | 'directory';
}

export interface SkillFile extends FileSystemNode {
  content: string;
  language: string;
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
