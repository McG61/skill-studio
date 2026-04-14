import type { Skill } from './types/skill';

export const MOCK_SKILLS: Skill[] = [
  {
    id: '1',
    name: 'Gemini API Helper',
    description: 'A skill to help with Gemini API integration',
    updatedAt: Date.now(),
    files: [
      {
        id: 'd1',
        name: 'gemini-api-helper',
        path: 'gemini-api-helper',
        type: 'directory',
        children: [
          {
            type: 'file',
            id: 'f1',
            name: 'SKILL.md',
            content: '# Gemini API Helper\n\nThis skill provides helper functions for Gemini API.',
            language: 'markdown',
            path: 'gemini-api-helper/SKILL.md'
          },
          {
            type: 'file',
            id: 'f2',
            name: 'helper.ts',
            content: 'export const getGeminiResponse = async (prompt: string) => {\n  // Implementation\n};',
            language: 'typescript',
            path: 'gemini-api-helper/helper.ts'
          }
        ]
      },
    ]
  },
  {
    id: '2',
    name: 'Data Formatter',
    description: 'Format data into various structures',
    updatedAt: Date.now() - 86400000,
    files: [
      {
        type: 'directory',
        id: 'd2',
        name: 'data-formatter',
        path: 'data-formatter',
        children: [
          {
            type: 'file',
            id: 'f3',
            name: 'SKILL.md',
            content: '# Data Formatter\n\nFormats JSON into CSV or XML.',
            language: 'markdown',
            path: 'data-formatter/SKILL.md'
          }
        ]
      },
    ]
  }
];
