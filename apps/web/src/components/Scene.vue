<script setup lang="ts">
// Part 1 照片題的情境插圖（自繪向量圖，不使用第三方照片）
defineProps<{ name: string }>()
</script>
<template>
  <div class="scene" role="img" :aria-label="`題目圖片：${name}`">
    <svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EAF3FB" /><stop offset="1" stop-color="#D7E7F5" /></linearGradient>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFE6F8" /><stop offset="1" stop-color="#EEF6FC" /></linearGradient>
      </defs>
      <!-- 辦公室：女子在筆電上打字 -->
      <g v-if="name === 'office'">
        <rect width="320" height="180" fill="url(#wall)" /><rect y="132" width="320" height="48" fill="#C9D9E8" />
        <rect x="200" y="22" width="84" height="56" rx="3" fill="#fff" stroke="#9FBAD3" stroke-width="3" /><line x1="242" y1="22" x2="242" y2="78" stroke="#9FBAD3" stroke-width="3" />
        <rect x="70" y="104" width="190" height="8" rx="2" fill="#8C6A4F" /><rect x="84" y="112" width="6" height="40" fill="#6E533E" /><rect x="240" y="112" width="6" height="40" fill="#6E533E" />
        <path d="M150 104 l8 -26 h46 l-6 26 z" fill="#30475E" /><rect x="146" y="102" width="62" height="4" rx="2" fill="#5C7A97" />
        <circle cx="118" cy="62" r="13" fill="#F2C9A5" /><path d="M104 60 q14 -22 28 0 v-6 q-14 -16 -28 0z" fill="#3A2A20" />
        <path d="M100 104 q2 -28 18 -28 q16 0 18 28z" fill="#1B6FB5" /><path d="M130 88 l24 12" stroke="#F2C9A5" stroke-width="6" stroke-linecap="round" />
        <rect x="104" y="104" width="30" height="34" rx="4" fill="#24384D" />
        <rect x="222" y="90" width="12" height="14" rx="2" fill="#F6AD43" />
      </g>
      <!-- 咖啡店：店員倒咖啡 -->
      <g v-else-if="name === 'cafe'">
        <rect width="320" height="180" fill="#F6EDE3" /><rect y="118" width="320" height="62" fill="#8C6A4F" /><rect y="114" width="320" height="8" fill="#6E533E" />
        <rect x="30" y="24" width="120" height="44" rx="4" fill="#3A2A20" /><g fill="#F6EDE3" font-size="9" font-family="monospace"><text x="40" y="40">LATTE  4.5</text><text x="40" y="54">MOCHA  5.0</text></g>
        <circle cx="196" cy="54" r="13" fill="#E8B48C" /><path d="M182 50 q14 -18 28 0z" fill="#2A1E17" />
        <path d="M176 114 q2 -40 20 -40 q18 0 20 40z" fill="#2E5D4B" /><rect x="186" y="78" width="20" height="36" fill="#F6EDE3" opacity=".9" />
        <path d="M212 88 l26 10" stroke="#E8B48C" stroke-width="6" stroke-linecap="round" />
        <path d="M232 92 h22 l-4 14 h-14z" fill="#C0C7CE" /><path d="M248 104 q4 4 2 12" stroke="#6E3B1F" stroke-width="3" fill="none" />
        <path d="M240 116 h18 l-2 -2 h-14z" fill="#fff" /><rect x="242" y="108" width="14" height="10" rx="2" fill="#fff" />
        <rect x="60" y="100" width="30" height="14" rx="3" fill="#fff" /><rect x="96" y="96" width="18" height="18" rx="3" fill="#F6AD43" />
      </g>
      <!-- 倉庫：貨架上堆著箱子 -->
      <g v-else-if="name === 'warehouse'">
        <rect width="320" height="180" fill="#E5EAEE" /><rect y="150" width="320" height="30" fill="#B8C2CB" />
        <g v-for="x in [24, 128, 232]" :key="x"><rect :x="x" y="20" width="6" height="132" fill="#1B6FB5" /><rect :x="x + 70" y="20" width="6" height="132" fill="#1B6FB5" />
          <rect v-for="y in [56, 100, 144]" :key="y" :x="x" :y="y" width="76" height="5" fill="#F6AD43" />
          <rect :x="x + 9" y="30" width="26" height="26" fill="#C89B6D" /><rect :x="x + 38" y="36" width="24" height="20" fill="#B3865A" />
          <rect :x="x + 8" y="72" width="30" height="28" fill="#B3865A" /><rect :x="x + 41" y="78" width="26" height="22" fill="#C89B6D" />
          <rect :x="x + 12" y="118" width="54" height="26" fill="#C89B6D" /></g>
      </g>
      <!-- 會議：男子指著圖表 -->
      <g v-else-if="name === 'meeting'">
        <rect width="320" height="180" fill="url(#wall)" /><rect x="150" y="18" width="140" height="86" rx="4" fill="#fff" stroke="#9FBAD3" stroke-width="2" />
        <rect x="170" y="70" width="16" height="22" fill="#9FBAD3" /><rect x="196" y="54" width="16" height="38" fill="#65BCEA" /><rect x="222" y="40" width="16" height="52" fill="#1B6FB5" /><rect x="248" y="60" width="16" height="32" fill="#F6AD43" />
        <circle cx="118" cy="52" r="13" fill="#E8B48C" /><path d="M105 48 q13 -16 26 0z" fill="#2A2A2A" />
        <path d="M98 124 q2 -54 20 -56 q18 2 20 56z" fill="#30475E" /><path d="M132 78 l44 -14" stroke="#E8B48C" stroke-width="6" stroke-linecap="round" />
        <rect y="128" width="320" height="52" fill="#C9D9E8" /><ellipse cx="160" cy="150" rx="120" ry="14" fill="#8C6A4F" />
        <circle cx="54" cy="118" r="10" fill="#F2C9A5" /><path d="M42 146 q2 -22 12 -22 q10 0 12 22z" fill="#F6AD43" />
        <circle cx="272" cy="120" r="10" fill="#C99A78" /><path d="M260 146 q2 -22 12 -22 q10 0 12 22z" fill="#65BCEA" />
      </g>
      <!-- 公園：步道兩旁的樹 -->
      <g v-else-if="name === 'park'">
        <rect width="320" height="180" fill="url(#sky)" /><rect y="96" width="320" height="84" fill="#9BCB8E" />
        <path d="M130 180 L150 96 h20 L190 180z" fill="#E9DCC6" />
        <g v-for="(t, k) in [[40, 70], [86, 80], [116, 88], [204, 88], [234, 80], [280, 70]]" :key="k">
          <rect :x="t[0] - 3" :y="t[1] + 18" width="6" :height="34 - k % 3 * 4" fill="#7A5A3D" /><circle :cx="t[0]" :cy="t[1]" :r="22 - Math.abs(2.5 - k) * 3" fill="#4E9A5E" /></g>
        <rect x="58" y="128" width="40" height="5" rx="2" fill="#8C6A4F" /><rect x="62" y="133" width="3" height="10" fill="#6E533E" /><rect x="91" y="133" width="3" height="10" fill="#6E533E" />
      </g>
      <!-- 圖書館：女子伸手拿書 -->
      <g v-else-if="name === 'library'">
        <rect width="320" height="180" fill="#F3EEE6" /><rect y="160" width="320" height="20" fill="#C9B79E" />
        <rect x="150" y="14" width="150" height="148" fill="#8C6A4F" />
        <g v-for="y in [20, 56, 92, 128]" :key="y"><rect x="156" :y="y" width="138" height="30" fill="#6E533E" />
          <rect v-for="k in 12" :key="k" :x="158 + k * 11" :y="y + 4 + (k % 3)" width="9" :height="26 - (k % 3)" :fill="['#1B6FB5', '#F6AD43', '#2E5D4B', '#B4530F', '#65BCEA'][k % 5]" /></g>
        <circle cx="106" cy="52" r="13" fill="#F2C9A5" /><path d="M92 54 q14 -26 28 0 v14 h-6 v-12 q-8 -8 -16 0 v12 h-6z" fill="#3A2A20" />
        <path d="M88 150 q2 -70 18 -72 q16 2 18 72z" fill="#B4530F" /><path d="M118 84 l46 -38" stroke="#F2C9A5" stroke-width="6" stroke-linecap="round" />
        <rect x="94" y="150" width="8" height="12" fill="#24384D" /><rect x="110" y="150" width="8" height="12" fill="#24384D" />
      </g>
      <!-- 廚房：廚師切菜 -->
      <g v-else-if="name === 'kitchen'">
        <rect width="320" height="180" fill="#EEF1F3" /><g fill="#D9DFE4"><rect v-for="k in 8" :key="k" :x="k * 40 - 30" y="20" width="36" height="24" /></g>
        <rect y="118" width="320" height="62" fill="#9AA6B1" /><rect y="112" width="320" height="10" fill="#C7D0D8" />
        <circle cx="150" cy="58" r="13" fill="#E8B48C" /><path d="M136 46 q14 -20 28 0 v-8 q-14 -10 -28 0z" fill="#fff" stroke="#D9DFE4" />
        <path d="M130 112 q2 -40 20 -40 q18 0 20 40z" fill="#fff" stroke="#D9DFE4" /><path d="M164 90 l22 14" stroke="#E8B48C" stroke-width="6" stroke-linecap="round" />
        <rect x="170" y="106" width="70" height="8" rx="2" fill="#C89B6D" /><rect x="186" y="98" width="20" height="3" fill="#8D99A4" transform="rotate(-20 196 100)" />
        <circle cx="222" cy="104" r="5" fill="#E74C3C" /><circle cx="232" cy="104" r="5" fill="#4E9A5E" /><rect x="208" y="100" width="8" height="5" rx="2" fill="#F6AD43" />
      </g>
      <!-- 機場候機區：旅客坐著等待 -->
      <g v-else-if="name === 'airport'">
        <rect width="320" height="180" fill="url(#sky)" /><rect x="20" y="16" width="280" height="80" fill="#BFDDF3" stroke="#9FBAD3" stroke-width="3" />
        <path d="M160 52 h60 l12 -8 h6 l-8 10 h22 l6 -4 h4 l-4 6 l4 6 h-4 l-6 -4 h-22 l8 10 h-6 l-12 -8 h-60z" fill="#fff" />
        <rect y="110" width="320" height="70" fill="#C9D9E8" />
        <g v-for="x in [40, 100, 160, 220]" :key="x"><rect :x="x" y="128" width="46" height="12" rx="3" fill="#1B6FB5" /><rect :x="x + 4" y="140" width="4" height="18" fill="#5C7A97" /><rect :x="x + 38" y="140" width="4" height="18" fill="#5C7A97" /></g>
        <circle cx="62" cy="104" r="9" fill="#F2C9A5" /><path d="M52 130 q2 -18 10 -18 q8 0 10 18z" fill="#F6AD43" />
        <circle cx="182" cy="104" r="9" fill="#C99A78" /><path d="M172 130 q2 -18 10 -18 q8 0 10 18z" fill="#2E5D4B" /><rect x="198" y="118" width="14" height="22" rx="2" fill="#30475E" />
      </g>
      <!-- 街道：男子騎腳踏車 -->
      <g v-else-if="name === 'street'">
        <rect width="320" height="180" fill="url(#sky)" /><g fill="#D7E1EA"><rect x="10" y="30" width="60" height="96" /><rect x="80" y="50" width="50" height="76" /><rect x="220" y="24" width="80" height="102" /></g>
        <rect y="126" width="320" height="54" fill="#8D99A4" /><g fill="#fff"><rect v-for="k in 6" :key="k" :x="k * 56 - 40" y="150" width="30" height="4" /></g>
        <circle cx="128" cy="140" r="18" fill="none" stroke="#24384D" stroke-width="4" /><circle cx="196" cy="140" r="18" fill="none" stroke="#24384D" stroke-width="4" />
        <path d="M128 140 l26 -26 h30 l12 26 M154 114 l14 26 l28 -26" stroke="#B4530F" stroke-width="4" fill="none" />
        <circle cx="166" cy="68" r="11" fill="#E8B48C" /><path d="M156 66 q10 -16 22 0z" fill="#2A2A2A" />
        <path d="M154 110 q4 -32 14 -32 q10 4 14 22" fill="#1B6FB5" /><path d="M176 92 l14 14" stroke="#E8B48C" stroke-width="5" stroke-linecap="round" /><path d="M160 108 l8 28" stroke="#24384D" stroke-width="6" stroke-linecap="round" />
      </g>
      <!-- 商店：貨架上陳列商品 -->
      <g v-else-if="name === 'store'">
        <rect width="320" height="180" fill="#F4F6F8" /><rect y="156" width="320" height="24" fill="#D3DBE2" />
        <g v-for="x in [20, 170]" :key="x"><rect :x="x" y="18" width="130" height="140" fill="#fff" stroke="#C9D3DC" stroke-width="2" />
          <g v-for="y in [24, 70, 116]" :key="y"><rect :x="x + 4" :y="y + 36" width="122" height="4" fill="#9FBAD3" />
            <rect v-for="k in 6" :key="k" :x="x + 4 + (k - 1) * 20" :y="y + 10 + (k % 2) * 6" width="16" :height="26 - (k % 2) * 6" rx="2" :fill="['#1B6FB5', '#F6AD43', '#E74C3C', '#4E9A5E', '#65BCEA', '#B4530F'][(k + y / 46) % 6]" /></g></g>
      </g>
      <!-- 工地：戴安全帽的工人 -->
      <g v-else-if="name === 'construction'">
        <rect width="320" height="180" fill="url(#sky)" /><rect y="140" width="320" height="40" fill="#C2A27C" />
        <path d="M230 140 V30 h6 V140 M236 34 h70 M236 34 l60 30" stroke="#F6AD43" stroke-width="5" fill="none" /><rect x="290" y="62" width="2" height="30" fill="#24384D" />
        <rect x="30" y="70" width="90" height="70" fill="#D7E1EA" stroke="#9FBAD3" stroke-width="2" /><g stroke="#9FBAD3" stroke-width="2"><line x1="30" y1="94" x2="120" y2="94" /><line x1="30" y1="118" x2="120" y2="118" /><line x1="60" y1="70" x2="60" y2="140" /><line x1="90" y1="70" x2="90" y2="140" /></g>
        <g v-for="(p, k) in [[150, '#F6AD43'], [196, '#F6AD43']]" :key="k">
          <circle :cx="p[0]" cy="92" r="10" fill="#E8B48C" /><path :d="`M${Number(p[0]) - 12} 90 q12 -18 24 0z`" :fill="String(p[1])" /><rect :x="Number(p[0]) - 13" y="88" width="26" height="4" rx="2" :fill="String(p[1])" />
          <path :d="`M${Number(p[0]) - 12} 140 q2 -38 12 -38 q10 0 12 38z`" fill="#E67E22" /><rect :x="Number(p[0]) - 10" y="114" width="20" height="4" fill="#F4F6F8" /></g>
      </g>
      <!-- 簡報：女子對聽眾演講 -->
      <g v-else-if="name === 'presentation'">
        <rect width="320" height="180" fill="url(#wall)" /><rect x="170" y="16" width="130" height="78" rx="3" fill="#fff" stroke="#9FBAD3" stroke-width="2" />
        <circle cx="210" cy="54" r="20" fill="#65BCEA" /><path d="M210 54 V34 A20 20 0 0 1 228 62z" fill="#1B6FB5" /><rect x="242" y="40" width="44" height="5" fill="#9FBAD3" /><rect x="242" y="52" width="36" height="5" fill="#9FBAD3" />
        <circle cx="120" cy="40" r="12" fill="#F2C9A5" /><path d="M107 42 q13 -24 26 0 v10 h-5 v-9 q-8 -6 -16 0 v9 h-5z" fill="#3A2A20" />
        <path d="M104 106 q2 -50 16 -52 q14 2 16 52z" fill="#1B6FB5" /><path d="M132 66 l16 -10" stroke="#F2C9A5" stroke-width="5" stroke-linecap="round" />
        <rect x="140" y="70" width="4" height="40" fill="#5C7A97" /><circle cx="142" cy="66" r="4" fill="#24384D" />
        <rect y="118" width="320" height="62" fill="#C9D9E8" />
        <g v-for="x in [40, 90, 140, 190, 240]" :key="x"><circle :cx="x" cy="140" r="9" :fill="x % 100 ? '#E8B48C' : '#C99A78'" /><path :d="`M${x - 12} 172 q2 -22 12 -22 q10 0 12 22z`" :fill="['#30475E', '#F6AD43', '#2E5D4B'][x % 3]" /></g>
      </g>
      <g v-else><rect width="320" height="180" fill="url(#wall)" /></g>
    </svg>
  </div>
</template>
