<script setup lang="ts">
import { ref, computed } from 'vue';
import { SearchOutlined, PlusOutlined, ClockCircleOutlined } from '@ant-design/icons-vue';
import type { Skill } from '../types/skill';
import { formatDistanceToNow } from 'date-fns';

const props = defineProps<{
  skills: Skill[];
  selectedSkillId: string | null;
}>();

const emit = defineEmits<{
  (e: 'skillSelect', skill: Skill): void;
  (e: 'addSkill'): void;
}>();

const search = ref('');

const filteredSkills = computed(() => 
  props.skills.filter(s => 
    s.name.toLowerCase().includes(search.value.toLowerCase()) ||
    s.description.toLowerCase().includes(search.value.toLowerCase())
  )
);
</script>

<template>
  <div class="flex flex-col h-full bg-white border-r border-gray-200 w-80 shrink-0">
    <div class="p-4 border-b border-gray-200 space-y-4">
      <div class="flex items-center justify-between">
        <span class="text-xl font-bold tracking-tight m-0">Skills</span>
        <a-button  @click="emit('addSkill')">
          <template #icon><PlusOutlined class="inline-flex!" /></template>
        </a-button>
      </div>
      <a-input
        v-model:value="search"
        placeholder="Search skills..."
        allow-clear
      >
        <template #prefix>
          <SearchOutlined class="text-gray-400" />
        </template>
      </a-input>
    </div>
    <div class="flex-1 overflow-y-auto">
      <div class="divide-y divide-gray-100">
        <div
          v-for="skill in filteredSkills"
          :key="skill.id"
          :class="[
            'p-4 cursor-pointer transition-colors hover:bg-blue-50',
            selectedSkillId === skill.id ? 'bg-blue-50 border-l-4 border-blue-500' : 'border-l-4 border-transparent'
          ]"
          @click="emit('skillSelect', skill)"
        >
          <div class="flex justify-between items-start mb-1">
            <h3 class="font-semibold text-sm truncate pr-2 m-0">{{ skill.name }}</h3>
            <span class="text-[10px] text-gray-400 whitespace-nowrap flex items-center gap-1">
              <ClockCircleOutlined />
              {{ formatDistanceToNow(skill.updatedAt) }} ago
            </span>
          </div>
          <p class="text-xs text-gray-500 line-clamp-2 leading-relaxed m-0">
            {{ skill.description }}
          </p>
          <!-- <div class="mt-2 flex gap-2">
            <a-tag color="blue" class="text-[10px] m-0">
              {{ skill.files.length }} files
            </a-tag>
          </div> -->
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
:deep(.ant-input-affix-wrapper) {
  border-radius: 6px;
}
</style>
