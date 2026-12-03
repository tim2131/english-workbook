<script setup lang="ts">
import type { Book } from '@ewb/shared'
import { money } from '../lib/format'
import BookArt from './BookArt.vue'
import Icon from './Icon.vue'
defineProps<{ b: Book; busy?: boolean }>()
const emit = defineEmits<{ open: []; add: []; buy: []; start: [] }>()
</script>
<template>
  <div class="gcard">
    <button class="ph" style="display:block;width:100%;padding:0" :aria-label="`查看 ${b.name}`" @click="emit('open')"><BookArt :id="b.id" :name="b.name" :kind="b.kind" :skin="b.skin" /></button>
    <div class="gb"><p class="gt">{{ b.name }}</p>
      <p class="gm"><span class="ktag">{{ b.kind }}</span>{{ b.qcount }} 題 · {{ b.minutes ? b.minutes + ' 分鐘' : '不限時' }}</p>
      <p class="gp" :class="{ own: b.owned }">{{ b.owned ? '✓ 已擁有' : money(b.price) }}</p></div>
    <div class="ga">
      <template v-if="b.owned">
        <button class="o" @click="emit('open')"><Icon n="chev" />查看題本</button>
        <button class="b" @click="emit('start')"><Icon n="bolt" />開始作答</button>
      </template>
      <template v-else>
        <button class="o" :disabled="busy" @click="emit('add')"><Icon n="plus" />加入購物車</button>
        <button class="b" :disabled="busy" @click="emit('buy')"><Icon n="bolt" />立即購買</button>
      </template>
    </div>
  </div>
</template>
