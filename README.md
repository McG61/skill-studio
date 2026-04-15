# Skill Studio

A Vue 3 + TypeScript application for creating and managing AI skills with an integrated code editor.

## Features

- **Multi-level File Browser** - Organize skills with nested directories
- **Monaco Editor** - Full-featured code editor with syntax highlighting
- **Skill Management** - Create, rename, delete skills and files
- **Auto Language Detection** - Automatically detects language based on file extension

## Tech Stack

- Vue 3 (Composition API)
- TypeScript
- Ant Design Vue
- Monaco Editor
- Vite

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key

3. Run the app:
   ```bash
   npm run dev
   ```

## Project Structure

```
src/
├── components/
│   ├── FileBrowser.vue    # File tree with drag & drop
│   ├── MonacoEditor.vue   # Code editor
│   └── SkillList.vue      # Skill sidebar
├── types/
│   └── skill.ts           # TypeScript definitions
├── App.vue                # Main application
└── main.ts                # Entry point
```

## Usage

- Click a skill in the sidebar to select it
- Use the file browser to navigate and manage files
- Click a file to open it in the Monaco editor
- Add new files/folders using the dropdown menu
- Right-click or hover to rename/delete items
