<script setup lang="ts">
import { computed, ref } from 'vue';
import { 
  FileOutlined, 
  FolderOutlined, 
  PlusOutlined, 
  DeleteOutlined,
  FileAddOutlined,
  FolderAddOutlined,
} from '@ant-design/icons-vue';
import type { Skill, SkillFile, SkillDirectory } from '../types/skill';
import type { TreeDataItem } from 'ant-design-vue/es/tree';

import { EditOutlined } from '@ant-design/icons-vue';

const props = withDefaults(defineProps<{
  skill: Skill;
  selectedKey?: string | null;
}>(), {
  selectedKey: null
});

const editingKey = ref<string | null>(null);
const editingName = ref('');

const isRootNode = (key: string): boolean => {
  return props.skill.files.some(node => node.id === key);
};

const startEditing = (key: string, currentName: string) => {
  editingKey.value = key;
  editingName.value = currentName;
};

const cancelEditing = () => {
  editingKey.value = null;
  editingName.value = '';
};

const submitRename = () => {
  if (editingKey.value && editingName.value.trim()) {
    emit('renameFile', editingKey.value, editingName.value.trim());
  }
  cancelEditing();
};

const emit = defineEmits<{
  (e: 'fileSelect', key: string): void;
  (e: 'directorySelect', key: string): void;
  (e: 'addFile', parentPath: string): void;
  (e: 'addFolder', parentPath: string): void;
  (e: 'deleteFile', fileId: string): void;
  (e: 'renameFile', fileId: string, newName: string): void;
}>();

const convertToTreeData = (nodes: (SkillFile | SkillDirectory)[]): TreeDataItem[] => {
  return nodes.map(node => {
    const item: TreeDataItem = {
      key: node.id,
      title: node.name,
      isLeaf: node.type === 'file',
      data: node as unknown as Record<string, unknown>,
    };
    
    if (node.type === 'directory' && node.children) {
      item.children = convertToTreeData(node.children);
    }
    
    return item;
  });
};

const treeData = computed(() => convertToTreeData(props.skill.files));

// const expandedKeys = computed(() => {
//   const keys: (string | number)[] = [];
//   const collectExpanded = (nodes: (SkillFile | SkillDirectory)[]) => {
//     for (const node of nodes) {
//       if (node.type === 'directory') {
//         keys.push(node.id);
//         if (node.children) {
//           collectExpanded(node.children);
//         }
//       }
//     }
//   };
//   collectExpanded(props.skill.files);
//   return keys;
// });

const selectedKeys = computed(() => props.selectedKey ? [props.selectedKey] : []);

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
    return selectedNode.path.substring(0, selectedNode.path.lastIndexOf('/'));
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

const handleSelect = (selectedKeys: string[], info: { node: { dataRef: Record<string, unknown> } }) => {
  const node = info.node.dataRef;
  if (node.type === 'file') {
    emit('fileSelect', selectedKeys[0]);
  } else {
    emit('directorySelect', selectedKeys[0]);
  }
};

const handleDelete = (fileId: string, event: Event) => {
  event.stopPropagation();
  emit('deleteFile', fileId);
};
</script>

<template>
  <div class="flex flex-col h-full bg-gray-50 border-r border-gray-200">
    <div class="p-4 border-b border-gray-200 flex items-center justify-between">
      <span class="text-xs font-semibold uppercase tracking-wider text-gray-500 m-0">Files</span>
      <a-dropdown>
        <a-button type="text" size="small">
          <template #icon><PlusOutlined /></template>
        </a-button>
        <template #overlay>
          <a-menu>
            <a-menu-item @click="handleAddFile">
              <FileAddOutlined class="inline-flex!" />
              <span class="ml-2">New File</span>
            </a-menu-item>
            <a-menu-item @click="handleAddFolder">
              <FolderAddOutlined class="inline-flex!" />
              <span class="ml-2">New Folder</span>
            </a-menu-item>
          </a-menu>
        </template>
      </a-dropdown>
    </div>
    <div class="flex-1 overflow-y-auto p-2">
      <a-tree
        v-if="treeData.length > 0"
        :tree-data="treeData"
        :selected-keys="selectedKeys"
        :show-icon="true"
        :block-node="true"
        :draggable="true"
        :auto-expand-parent="true"
        :default-expand-all="true"
        @select="handleSelect"
      >
        <template #title="{ title, key, isLeaf, dataRef }">
          <div 
            class="group flex items-center justify-between px-2 py-1 rounded hover:bg-gray-200 transition-colors"
          >
            <div class="flex items-center gap-2 overflow-hidden flex-1">
              <component 
                :is="isLeaf ? FileOutlined : FolderOutlined" 
                :class="selectedKey === key ? 'text-blue-600' : (isLeaf ? 'text-gray-400' : 'text-blue-400')"
              />
              <template v-if="editingKey === key">
                <a-input
                  v-model:value="editingName"
                  size="small"
                  class="flex-1 text-sm"
                  @pressEnter="submitRename"
                  @blur="submitRename"
                  @click.stop
                  autofocus
                />
              </template>
              <template v-else>
                <span class="truncate text-sm">{{ title }}</span>
              </template>
            </div>
            <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <a-button
                type="text"
                size="small"
                class="h-6 w-6 p-0 text-gray-500 hover:text-blue-500"
                @click.stop="startEditing(String(key), String(title))"
              >
                <template #icon><EditOutlined class="inline-flex!" /></template>
              </a-button>
              <a-button
                v-if="!isRootNode(String(key))"
                type="text"
                size="small"
                danger
                class="h-6 w-6 p-0"
                @click.stop="handleDelete(String(key), $event)"
              >
                <template #icon><DeleteOutlined class="inline-flex!" /></template>
              </a-button>
            </div>
          </div>
        </template>
      </a-tree>
      <div v-else class="text-center text-gray-400 text-sm py-4">
        No files yet
      </div>
    </div>
  </div>
</template>

<style scoped>
:deep(.ant-tree) {
  background: transparent;
}

:deep(.ant-tree-treenode) {
  padding: 0;
  width: 100%;
}

:deep(.ant-tree-node-content-wrapper) {
  width: 100%;
  padding: 0;
}

:deep(.ant-tree-node-content-wrapper:hover) {
  background: transparent;
}

:deep(.ant-tree-switcher) {
  width: 20px;
}
</style>
