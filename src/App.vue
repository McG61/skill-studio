<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import type { Skill, SkillFile, SkillDirectory } from './types/skill';
import { MOCK_SKILLS } from './mockData';
import SkillList from './components/SkillList.vue';
import FileBrowser from './components/FileBrowser.vue';
import MonacoEditor from './components/MonacoEditor.vue';
import { message } from 'ant-design-vue';
import { 
  SaveOutlined, 
  DeleteOutlined, 
  EditOutlined, 
  CheckOutlined, 
  CloseOutlined 
} from '@ant-design/icons-vue';

const skills = ref<Skill[]>(MOCK_SKILLS);
const selectedSkillId = ref<string | null>(MOCK_SKILLS[0].id);
const selectedKey = ref<string | null>(MOCK_SKILLS[0].files[0].id);
const isEditingSkill = ref(false);
const editName = ref('');
const editDesc = ref('');

const currentSkill = computed(() => skills.value.find(s => s.id === selectedSkillId.value));
const currentSkillRootPath = computed(() => currentSkill.value?.files[0].path);
const currentFile = computed(() => {
  if (!currentSkill.value) return null;
  
  const findFile = (nodes: (SkillFile | SkillDirectory)[]): SkillFile | null => {
    for (const node of nodes) {
      if (node.type === 'file' && node.id === selectedKey.value) {
        return node;
      } else if (node.type === 'directory') {
        const found = findFile(node.children);
        if (found) return found;
      }
    }
    return null;
  };
  
  return findFile(currentSkill.value.files);
});

watch(selectedSkillId, () => {
  if (currentSkill.value) {
    editName.value = currentSkill.value.name;
    editDesc.value = currentSkill.value.description;
    
    const findFirstFile = (nodes: (SkillFile | SkillDirectory)[]): string | null => {
      for (const node of nodes) {
        if (node.type === 'file') {
          return node.id;
        } else if (node.type === 'directory') {
          const found = findFirstFile(node.children);
          if (found) return found;
        }
      }
      return null;
    };
    
    const firstFileId = findFirstFile(currentSkill.value.files);
    selectedKey.value = firstFileId;
  }
}, { immediate: true });

const checkSkillNameExists = (name: string, excludeId?: string): boolean => {
  return skills.value.some(s => s.name.toLowerCase() === name.toLowerCase() && s.id !== excludeId);
};

const checkPathExists = (nodes: (SkillFile | SkillDirectory)[], parentPath: string, name: string): boolean => {
  const targetPath = parentPath ? `${parentPath}/${name}` : name;
  for (const node of nodes) {
    if (node.path === targetPath) {
      return true;
    }
    if (node.type === 'directory') {
      if (checkPathExists(node.children, parentPath, name)) {
        return true;
      }
    }
  }
  return false;
};

const handleAddSkill = () => {
  let baseName = 'New Skill';
  let counter = 1;
  let newName = baseName;
  
  while (checkSkillNameExists(newName)) {
    newName = `${baseName} ${counter}`;
    counter++;
  }
  
  const skillId = Math.random().toString(36).substr(2, 9);
  const dirId = Math.random().toString(36).substr(2, 9);
  const fileId = Math.random().toString(36).substr(2, 9);
  const folderName = newName.toLowerCase().replace(/\s+/g, '-');
  
  const newSkill: Skill = {
    id: skillId,
    name: newName,
    description: 'Add a description...',
    updatedAt: Date.now(),
    files: [
      {
        type: 'directory',
        id: dirId,
        name: folderName,
        path: folderName,
        children: [{
          id: fileId,
          name: 'SKILL.md',
          content: '# New Skill\n\nDescribe your skill here.',
          path: `${folderName}/SKILL.md`,
          type: 'file'
        }]
      },
    ]
  };
  skills.value = [newSkill, ...skills.value];
  selectedSkillId.value = newSkill.id;
  selectedKey.value = newSkill.files[0].id;
  message.success('Skill created');
};

const handleDeleteSkill = () => {
  if (!selectedSkillId.value) return;
  skills.value = skills.value.filter(s => s.id !== selectedSkillId.value);
  selectedSkillId.value = skills.value[0]?.id || null;
  selectedKey.value = skills.value[0]?.files[0]?.id || null;
  message.success('Skill deleted');
};

const handleUpdateSkillMetadata = () => {
  if (!selectedSkillId.value) return;
  
  if (checkSkillNameExists(editName.value, selectedSkillId.value)) {
    message.error('Skill name already exists');
    return;
  }
  
  skills.value = skills.value.map(s => 
    s.id === selectedSkillId.value 
      ? { ...s, name: editName.value, description: editDesc.value, updatedAt: Date.now() } 
      : s
  );
  isEditingSkill.value = false;
  message.success('Skill updated');
};

const addNodeToPath = (nodes: (SkillFile | SkillDirectory)[], path: string, node: SkillFile | SkillDirectory): (SkillFile | SkillDirectory)[] => {
  if (!path) {
    return [...nodes, node];
  }
  
  return nodes.map(n => {
    if (n.type === 'directory' && n.path === path) {
      return { ...n, children: [...n.children, node] };
    } else if (n.type === 'directory') {
      return { ...n, children: addNodeToPath(n.children, path, node) };
    }
    return n;
  });
};

const parsePath = (parentPath: string, path: string) => {
  return [...parentPath.split('/').filter(p => p !== ''), path].join('/');
};

const handleAddFile = (parentPath?: string) => {
  if (!selectedSkillId.value || !currentSkill.value) return;
  const insertDirectoryPath = parentPath || currentSkillRootPath.value || '';
  
  let baseName = 'new_file';
  let counter = 1;
  let fileName = `${baseName}.ts`;
  
  while (checkPathExists(currentSkill.value.files, insertDirectoryPath, fileName)) {
    fileName = `${baseName}_${counter}.ts`;
    counter++;
  }

  const newFile: SkillFile = {
    id: Math.random().toString(36).substr(2, 9),
    name: fileName,
    content: '',
    path: parsePath(insertDirectoryPath, fileName),
    type: 'file'
  };
  skills.value = skills.value.map(s => 
    s.id === selectedSkillId.value 
      ? { ...s, files: addNodeToPath(s.files, insertDirectoryPath, newFile), updatedAt: Date.now() } 
      : s
  );
  selectedKey.value = newFile.id;
  message.success('File added');
};

const handleAddFolder = (parentPath?: string) => {
  if (!selectedSkillId.value || !currentSkill.value) return;
  const insertDirectoryPath = parentPath || currentSkillRootPath.value || '';
  
  let baseName = 'new_folder';
  let counter = 1;
  let folderName = baseName;
  
  while (checkPathExists(currentSkill.value.files, insertDirectoryPath, folderName)) {
    folderName = `${baseName}_${counter}`;
    counter++;
  }
  
  const newFolder: SkillDirectory = {
    id: Math.random().toString(36).substr(2, 9),
    name: folderName,
    path: parsePath(insertDirectoryPath, folderName),
    type: 'directory',
    children: []
  };
  skills.value = skills.value.map(s => 
    s.id === selectedSkillId.value 
      ? { ...s, files: addNodeToPath(s.files, insertDirectoryPath, newFolder), updatedAt: Date.now() } 
      : s
  );
  selectedKey.value = newFolder.id;
  message.success('Folder created');
};

const deleteFileRecursive = (nodes: (SkillFile | SkillDirectory)[], fileId: string): (SkillFile | SkillDirectory)[] => {
  return nodes.filter(node => {
    if (node.id === fileId) return false;
    if (node.type === 'directory') {
      node.children = deleteFileRecursive(node.children, fileId);
    }
    return true;
  });
};

const handleDeleteFile = (fileId: string) => {
  if (!selectedSkillId.value) return;
  skills.value = skills.value.map(s => 
    s.id === selectedSkillId.value 
      ? { ...s, files: deleteFileRecursive(s.files, fileId), updatedAt: Date.now() } 
      : s
  );
  if (selectedKey.value === fileId) {
    const findFirstFile = (nodes: (SkillFile | SkillDirectory)[]): string | null => {
      for (const node of nodes) {
        if (node.type === 'file') {
          return node.id;
        } else if (node.type === 'directory') {
          const found = findFirstFile(node.children);
          if (found) return found;
        }
      }
      return null;
    };
    selectedKey.value = findFirstFile(currentSkill.value?.files || []) || null;
  }
  message.success('File deleted');
};

const findNodeParentPath = (nodes: (SkillFile | SkillDirectory)[], fileId: string, parentPath: string = ''): string | null => {
  for (const node of nodes) {
    if (node.id === fileId) {
      return parentPath;
    }
    if (node.type === 'directory') {
      const found = findNodeParentPath(node.children, fileId, node.path);
      if (found !== null) return found;
    }
  }
  return null;
};

const handleRenameFile = (fileId: string, newName: string) => {
  if (!selectedSkillId.value || !currentSkill.value) return;
  
  const findNode = (nodes: (SkillFile | SkillDirectory)[]): SkillFile | SkillDirectory | null => {
    for (const node of nodes) {
      if (node.id === fileId) {
        return node;
      }
      if (node.type === 'directory') {
        const found = findNode(node.children);
        if (found) return found;
      }
    }
    return null;
  };
  
  const nodeToRename = findNode(currentSkill.value.files);
  if (!nodeToRename) return;
  
  const parentPath = findNodeParentPath(currentSkill.value.files, fileId);
  const isFile = nodeToRename.type === 'file';
  const oldPath = nodeToRename.path;
  
  let finalName = newName;
  let fullNewPath: string;
  
  if (isFile) {
    if (!newName.includes('.')) {
      finalName = `${newName}.ts`;
    }
    fullNewPath = parentPath ? `${parentPath}/${finalName}` : finalName;
  } else {
    fullNewPath = parentPath ? `${parentPath}/${newName}` : newName;
  }
  
  const checkPathExistsExceptCurrent = (nodes: (SkillFile | SkillDirectory)[], pp: string, name: string): boolean => {
    const targetPath = pp ? `${pp}/${name}` : name;
    for (const node of nodes) {
      if (node.id === fileId) continue;
      if (node.path === targetPath) {
        return true;
      }
      if (node.type === 'directory') {
        if (checkPathExistsExceptCurrent(node.children, pp, name)) {
          return true;
        }
      }
    }
    return false;
  };
  
  if (checkPathExistsExceptCurrent(currentSkill.value.files, parentPath || '', finalName)) {
    message.error('Name already exists');
    return;
  }
  
  const updateChildPaths = (nodes: (SkillFile | SkillDirectory)[], oldPrefix: string, newPrefix: string): (SkillFile | SkillDirectory)[] => {
    return nodes.map(node => {
      if (node.path.startsWith(oldPrefix + '/')) {
        const newNodePath = newPrefix + node.path.slice(oldPrefix.length);
        if (node.type === 'directory') {
          return { ...node, path: newNodePath, children: updateChildPaths(node.children, oldPrefix, newPrefix) };
        }
        return { ...node, path: newNodePath };
      }
      if (node.type === 'directory') {
        return { ...node, children: updateChildPaths(node.children, oldPrefix, newPrefix) };
      }
      return node;
    });
  };
  
  const renameNode = (nodes: (SkillFile | SkillDirectory)[]): (SkillFile | SkillDirectory)[] => {
    return nodes.map(node => {
      if (node.id === fileId) {
        if (node.type === 'directory') {
          return { 
            ...node, 
            name: finalName,
            path: fullNewPath,
            children: updateChildPaths(node.children, oldPath, fullNewPath)
          };
        }
        return { 
          ...node, 
          name: finalName,
          path: fullNewPath
        };
      } else if (node.type === 'directory') {
        return { ...node, children: renameNode(node.children) };
      }
      return node;
    });
  };
  
  skills.value = skills.value.map(s => 
    s.id === selectedSkillId.value 
      ? { ...s, files: renameNode(s.files), updatedAt: Date.now() } 
      : s
  );
  message.success('File renamed');
};

const updateFileContentRecursive = (nodes: (SkillFile | SkillDirectory)[], fileId: string, content: string): (SkillFile | SkillDirectory)[] => {
  return nodes.map(node => {
    if (node.type === 'file' && node.id === fileId) {
      return { ...node, content: content || '' };
    } else if (node.type === 'directory') {
      return { ...node, children: updateFileContentRecursive(node.children, fileId, content) };
    }
    return node;
  });
};

const handleFileContentChange = (content: string) => {
  if (!selectedSkillId.value || !selectedKey.value) return;
  skills.value = skills.value.map(s => 
    s.id === selectedSkillId.value 
      ? { 
          ...s, 
          files: updateFileContentRecursive(s.files, selectedKey.value, content),
          updatedAt: Date.now()
        } 
      : s
  );
};

const handleFileSelect = (fileId: string) => {
  selectedKey.value = fileId;
};

const handleDirectorySelect = (directoryId: string) => {
  selectedKey.value = directoryId;
};
</script>

<template>
  <a-layout class="h-screen overflow-hidden bg-white">
    <a-layout-sider width="320" theme="light" class="border-r border-gray-200">
      <SkillList 
        :skills="skills" 
        :selectedSkillId="selectedSkillId" 
        @skillSelect="(s) => {
          selectedSkillId = s.id;
          selectedKey = null;
        }"
        @addSkill="handleAddSkill"
      />
    </a-layout-sider>

    <a-layout class="bg-white">
      <template v-if="currentSkill">
        <a-layout-header class="h-16 !bg-white border-b border-gray-200 flex items-center justify-between px-6 leading-none">
          <div class="flex-1 min-w-0 mr-4">
            <div v-if="isEditingSkill" class="flex items-center gap-2">
              <a-input 
                v-model:value="editName" 
                size="small"
                class="font-bold text-lg max-w-[200px]"
              />
              <a-input 
                v-model:value="editDesc" 
                size="small"
                class="text-sm text-gray-500"
              />
              <a-button type="text" size="small" class="text-green-500" @click="handleUpdateSkillMetadata">
                <template #icon><CheckOutlined class="inline-flex!" /></template>
              </a-button>
              <a-button type="text" size="small" danger @click="isEditingSkill = false">
                <template #icon><CloseOutlined class="inline-flex!" /></template>
              </a-button>
            </div>
            <div v-else class="flex items-center gap-3">
              <span class="text-lg font-bold truncate m-0">{{ currentSkill.name }}</span>
              <span class="text-sm text-gray-500 truncate hidden md:block m-0">{{ currentSkill.description }}</span>
              <a-button type="text" size="small" @click="isEditingSkill = true">
                <template #icon>
                  <EditOutlined class="inline-flex!" />
                  <!-- <div class="flex items-center justify-center h-full">
                    <EditOutlined />
                  </div> -->
                </template>
              </a-button>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <a-button type="primary" @click="message.info('Saving to cloud...')">
              <template #icon>
                <SaveOutlined class="inline-flex!" />
              </template>
              保存
            </a-button>
            <a-popconfirm
              title="Are you sure you want to delete this skill?"
              @confirm="handleDeleteSkill"
              ok-text="Yes"
              cancel-text="No"
            >
              <a-button danger>
                <template #icon><DeleteOutlined class="inline-flex!" /></template>
                删除 Skill
              </a-button>
            </a-popconfirm>
          </div>
        </a-layout-header>

        <a-layout-content class="flex-1 overflow-hidden">
          <div class="flex h-full">
            <div class="w-64 shrink-0 border-r border-gray-200">
              <FileBrowser 
                :skill="currentSkill"
                :selected-key="selectedKey"
                @fileSelect="handleFileSelect"
                @directorySelect="handleDirectorySelect"
                @addFile="handleAddFile"
                @addFolder="handleAddFolder"
                @deleteFile="handleDeleteFile"
                @renameFile="handleRenameFile"
              />
            </div>
            <div class="flex-1 min-w-0">
              <MonacoEditor 
                :file="currentFile"
                @change="handleFileContentChange"
              />
            </div>
          </div>
        </a-layout-content>
      </template>
      <a-layout-content v-else class="flex items-center justify-center text-gray-400">
        <div class="text-center">
          <h2 class="text-xl font-semibold mb-2">Welcome to Skill Studio</h2>
          <p>Select a skill from the left or create a new one to get started.</p>
          <a-button type="primary" size="large" @click="handleAddSkill" class="mt-4">Create Your First Skill</a-button>
        </div>
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<style>
.ant-layout-header {
  padding: 0 24px;
}
</style>
