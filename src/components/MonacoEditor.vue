<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch, shallowRef } from 'vue';
import * as monaco from 'monaco-editor';
import type { SkillFile } from '../types/skill';

const props = defineProps<{
  file: SkillFile | null;
}>();

const emit = defineEmits<{
  (e: 'change', content: string): void;
}>();

const editorContainer = ref<HTMLElement | null>(null);
const editor = shallowRef<monaco.editor.IStandaloneCodeEditor | null>(null);
let resizeObserver: ResizeObserver | null = null;

const initEditor = () => {
  if (!editorContainer.value || editor.value) return;

  editor.value = monaco.editor.create(editorContainer.value, {
    value: props.file?.content || '',
    language: props.file?.language || 'plaintext',
    theme: 'vs-dark',
    minimap: { enabled: false },
    fontSize: 14,
    fontFamily: 'JetBrains Mono, monospace',
    scrollBeyondLastLine: false,
    automaticLayout: true,
    padding: { top: 16 },
    fixedOverflowWidgets: true,
  });

  editor.value.onDidChangeModelContent(() => {
    const value = editor.value?.getValue() || '';
    if (props.file && value !== props.file.content) {
      emit('change', value);
    }
  });

  resizeObserver = new ResizeObserver(() => {
    editor.value?.layout();
  });
  resizeObserver.observe(editorContainer.value);
};

onMounted(() => {
  if (props.file) {
    initEditor();
  }
});

watch(() => props.file, (newFile) => {
  if (newFile && !editor.value) {
    // Wait for DOM update if v-if was used
    setTimeout(initEditor, 0);
  } else if (editor.value && newFile) {
    // Update content if it's a different file or external change
    if (editor.value.getValue() !== newFile.content) {
      editor.value.setValue(newFile.content);
    }
    const model = editor.value.getModel();
    if (model && model.getLanguageId() !== newFile.language) {
      monaco.editor.setModelLanguage(model, newFile.language);
    }
  }
}, { deep: true });

onBeforeUnmount(() => {
  if (editor.value) {
    editor.value.dispose();
  }
  if (resizeObserver) {
    resizeObserver.disconnect();
  }
});
</script>

<template>
  <div class="h-full w-full border-l border-border flex flex-col relative">
    <div v-if="file" class="flex flex-col h-full w-full">
      <div class="flex items-center justify-between px-4 py-2 bg-muted/40 border-b border-border shrink-0">
        <div class="flex items-center gap-2">
          <span class="text-xs font-mono text-muted-foreground">{{ file.path }}</span>
        </div>
        <div class="text-xs font-mono px-2 py-0.5 rounded bg-primary/10 text-primary">
          {{ file.language }}
        </div>
      </div>
      <div ref="editorContainer" class="flex-1 min-h-0"></div>
    </div>
    <div v-else class="flex items-center justify-center h-full text-muted-foreground bg-muted/20">
      <div class="text-center">
        <p class="text-lg font-medium">No file selected</p>
        <p class="text-sm">Select a file from the browser to start editing</p>
      </div>
    </div>
  </div>
</template>
