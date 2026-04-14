<script setup lang="ts">
import { 
  FileOutlined, 
  FolderOutlined, 
  PlusOutlined, 
  DeleteOutlined,
  FileAddOutlined,
  FolderAddOutlined
} from '@ant-design/icons-vue';
import type { Skill, SkillFile, SkillDirectory } from '../types/skill';

const props = defineProps<{
  skill: Skill;
  selectedKey: string | null;
}>();

const emit = defineEmits<{
  (e: 'fileSelect', file: SkillFile): void;
  (e: 'directorySelect', directory: SkillDirectory): void;
  (e: 'addFile', parentPath: string): void;
  (e: 'addFolder', parentPath: string): void;
  (e: 'deleteFile', fileId: string): void;
}>();

const getSelectedPath = () => {
  const findNode = (nodes: (SkillFile | SkillDirectory)[]): SkillFile | SkillDirectory | null => {
    for (const node of nodes) {
      if (node.id === props.selectedKey) {
        return node;
      } else if (node.type === 'directory') {
        const found = findNode(node.children);
        if (found) return found;
      }
    }
    return null;
  };
  
  const selectedNode = findNode(props.skill.files);
  if (!selectedNode) return '';
  
  if (selectedNode.type === 'directory') {
    return selectedNode.path;
  } else {
    // For files, return the parent directory path
    return selectedNode.path.substring(0, selectedNode.path.lastIndexOf('/') + 1);
  }
};

const handleAddFile = () => {
  const parentPath = getSelectedPath();
  emit('addFile', parentPath);
};

const handleAddFolder = () => {
  const parentPath = getSelectedPath();
  emit('addFolder', parentPath);
};
</script>

<template>
  <div class="flex flex-col h-full bg-gray-50 border-r border-gray-200">
    <div class="p-4 border-b border-gray-200 flex items-center justify-between">
      <h2 class="text-xs font-semibold uppercase tracking-wider text-gray-500 m-0">Files</h2>
      <a-dropdown>
        <a-button type="text" size="small">
          <template #icon><PlusOutlined /></template>
        </a-button>
        <template #overlay>
          <a-menu>
            <a-menu-item @click="handleAddFile">
              <FileAddOutlined />
              <span class="ml-2">New File</span>
            </a-menu-item>
            <a-menu-item @click="handleAddFolder">
              <FolderAddOutlined />
              <span class="ml-2">New Folder</span>
            </a-menu-item>
          </a-menu>
        </template>
      </a-dropdown>
    </div>
    <div class="flex-1 overflow-y-auto p-2">
      <div class="border-gray-200">
        <template v-for="node in skill.files" :key="node.id">
          <!-- File -->
          <div
            v-if="node.type === 'file'"
            :class="[
              'group flex items-center justify-between px-3 py-1.5 text-sm cursor-pointer rounded transition-colors',
              selectedKey === node.id 
                ? 'bg-blue-100 text-blue-700 font-medium' 
                : 'text-gray-600 hover:bg-gray-200 hover:text-gray-900'
            ]"
            @click="emit('fileSelect', node)"
          >
            <div class="flex items-center gap-2 overflow-hidden">
              <FileOutlined :class="selectedKey === node.id ? 'text-blue-600' : 'text-gray-400'" />
              <span class="truncate">{{ node.name }}</span>
            </div>
            <a-button
              type="text"
              size="small"
              danger
              class="opacity-0 group-hover:opacity-100 transition-opacity"
              @click.stop="emit('deleteFile', node.id)"
            >
              <template #icon><DeleteOutlined /></template>
            </a-button>
          </div>
          
          <!-- Directory -->
          <div v-else-if="node.type === 'directory'">
            <div
              :class="[
                'group flex items-center justify-between px-3 py-1.5 text-sm cursor-pointer rounded transition-colors',
                selectedKey === node.id 
                  ? 'bg-blue-100 text-blue-700 font-medium' 
                  : 'text-gray-600 hover:bg-gray-200 hover:text-gray-900'
              ]"
              @click="emit('directorySelect', node)"
            >
              <div class="flex items-center gap-2 overflow-hidden">
                <FolderOutlined class="text-blue-400" />
                <span class="truncate">{{ node.name }}</span>
              </div>
              <a-button
                type="text"
                size="small"
                danger
                class="opacity-0 group-hover:opacity-100 transition-opacity"
                @click.stop="emit('deleteFile', node.id)"
              >
                <template #icon><DeleteOutlined /></template>
              </a-button>
            </div>
            <div class="ml-4 border-l border-gray-200">
              <template v-for="childNode in node.children" :key="childNode.id">
                <!-- Recursive rendering for child nodes -->
                <div
                  v-if="childNode.type === 'file'"
                  :class="[
                    'group flex items-center justify-between px-3 py-1.5 text-sm cursor-pointer rounded transition-colors',
                    selectedKey === childNode.id 
                      ? 'bg-blue-100 text-blue-700 font-medium' 
                      : 'text-gray-600 hover:bg-gray-200 hover:text-gray-900'
                  ]"
                  @click="emit('fileSelect', childNode)"
                >
                  <div class="flex items-center gap-2 overflow-hidden">
                    <FileOutlined :class="selectedKey === childNode.id ? 'text-blue-600' : 'text-gray-400'" />
                    <span class="truncate">{{ childNode.name }}</span>
                  </div>
                  <a-button
                    type="text"
                    size="small"
                    danger
                    class="opacity-0 group-hover:opacity-100 transition-opacity"
                    @click.stop="emit('deleteFile', childNode.id)"
                  >
                    <template #icon><DeleteOutlined /></template>
                  </a-button>
                </div>
                
                <div v-else-if="childNode.type === 'directory'">
                  <div
                    :class="[
                      'group flex items-center justify-between px-3 py-1.5 text-sm cursor-pointer rounded transition-colors',
                      selectedKey === childNode.id 
                        ? 'bg-blue-100 text-blue-700 font-medium' 
                        : 'text-gray-600 hover:bg-gray-200 hover:text-gray-900'
                    ]"
                    @click="emit('directorySelect', childNode)"
                  >
                    <div class="flex items-center gap-2 overflow-hidden">
                      <FolderOutlined class="text-blue-400" />
                      <span class="truncate">{{ childNode.name }}</span>
                    </div>
                    <a-button
                      type="text"
                      size="small"
                      danger
                      class="opacity-0 group-hover:opacity-100 transition-opacity"
                      @click.stop="emit('deleteFile', childNode.id)"
                    >
                      <template #icon><DeleteOutlined /></template>
                    </a-button>
                  </div>
                  <div class="ml-4 border-l border-gray-200">
                    <!-- Add more levels of nesting if needed -->
                  </div>
                </div>
              </template>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
