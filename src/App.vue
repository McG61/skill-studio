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
    // Set selectedKey to the first file or directory
    if (currentSkill.value.files.length > 0) {
      selectedKey.value = currentSkill.value.files[0].id;
    } else {
      selectedKey.value = null;
    }
  }
}, { immediate: true });

const handleAddSkill = () => {
  const newSkill: Skill = {
    id: Math.random().toString(36).substr(2, 9),
    name: 'New Skill',
    description: 'Add a description...',
    updatedAt: Date.now(),
    files: [
      {
        type: 'directory',
        id: Math.random().toString(36).substr(2, 9),
        name: 'new-skill',
        path: 'new-skill',
        children: [{
          id: Math.random().toString(36).substr(2, 9),
          name: 'SKILL.md',
          content: '# New Skill\n\nDescribe your skill here.',
          language: 'markdown',
          path: 'SKILL.md',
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

const handleAddFile = (parentPath: string) => {
  if (!selectedSkillId.value) return;
  const newFile: SkillFile = {
    id: Math.random().toString(36).substr(2, 9),
    name: 'new_file.ts',
    content: '',
    language: 'typescript',
    path: parentPath + 'new_file.ts',
    type: 'file'
  };
  skills.value = skills.value.map(s => 
    s.id === selectedSkillId.value 
      ? { ...s, children: addNodeToPath(s.files, parentPath, newFile), updatedAt: Date.now() } 
      : s
  );
  console.log("🚀 ~ handleAddFile ~ skills.value:", skills.value)
  selectedKey.value = newFile.id;
  message.success('File added');
};

const handleAddFolder = (parentPath: string) => {
  if (!selectedSkillId.value) return;
  const newFolder: SkillDirectory = {
    id: Math.random().toString(36).substr(2, 9),
    name: 'new_folder',
    path: parentPath + 'new_folder/',
    type: 'directory',
    children: []
  };
  skills.value = skills.value.map(s => 
    s.id === selectedSkillId.value 
      ? { ...s, files: addNodeToPath(s.files, parentPath, newFolder), updatedAt: Date.now() } 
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
    // Set selectedKey to the first file or directory
    if (currentSkill.value?.files.length > 0) {
      selectedKey.value = currentSkill.value.files[0].id;
    } else {
      selectedKey.value = null;
    }
  }
  message.success('File deleted');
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

const handleFileSelect = (file: SkillFile) => {
  selectedKey.value = file.id;
};

const handleDirectorySelect = (directory: SkillDirectory) => {
  selectedKey.value = directory.id;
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
          selectedFileId = null;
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
                <template #icon><CheckOutlined /></template>
              </a-button>
              <a-button type="text" size="small" danger @click="isEditingSkill = false">
                <template #icon><CloseOutlined /></template>
              </a-button>
            </div>
            <div v-else class="flex items-center gap-3">
              <span class="text-lg font-bold truncate m-0">{{ currentSkill.name }}</span>
              <span class="text-sm text-gray-500 truncate hidden md:block m-0">{{ currentSkill.description }}</span>
              <a-button type="text" size="small" @click="isEditingSkill = true">
                <template #icon>
                  <div class="flex items-center justify-center h-full">
                    <EditOutlined />
                  </div>
                </template>
              </a-button>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <a-button type="primary" @click="message.info('Saving to cloud...')">
              <template #icon>
                <SaveOutlined class="!inline-flex" />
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
                <template #icon><DeleteOutlined class="!inline-flex" /></template>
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
                :selectedKey="selectedKey"
                @fileSelect="handleFileSelect"
                @directorySelect="handleDirectorySelect"
                @addFile="handleAddFile"
                @addFolder="handleAddFolder"
                @deleteFile="handleDeleteFile"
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
