<template>
  <figure class="rounded-2xl border border-gray-700/60 bg-gray-800/30 overflow-hidden">
    <div
      class="diagram-viewport overflow-auto focus-visible:outline-offset-[-3px]"
      :class="{ 'max-h-[70vh]': zoom > 100 }"
      ref="viewport"
      role="region"
      :aria-label="t('servicePage.architecture.diagram')"
      :tabindex="zoom > 100 ? 0 : undefined"
      :aria-busy="pending"
    >
      <p v-if="failed" role="status" class="p-6 text-center text-gray-300">
        {{ t('servicePage.architecture.unavailable') }}
      </p>
      <div
        v-else
        class="mermaid-diagram mx-auto"
        :style="{ width: zoom + '%', maxWidth: naturalWidth ? naturalWidth * zoom / 100 + 'px' : undefined }"
        v-html="svg"
      />
    </div>
    <figcaption v-if="!failed" class="border-t border-gray-700/60 px-4 py-3 sm:px-6 flex flex-wrap justify-center sm:justify-between items-center gap-x-6 gap-y-2 text-sm text-gray-300">
      <div class="flex flex-wrap justify-center gap-x-5 gap-y-1">
        <span v-if="diagram.includes(':::product')" class="inline-flex items-center gap-2">
          <span class="h-2.5 w-2.5 bg-emerald-400 rounded-sm"></span>{{ t('servicePage.architecture.product') }}
        </span>
        <span class="inline-flex items-center gap-2">
          <span class="h-2.5 w-2.5 bg-blue-400 rounded-sm"></span>{{ t('servicePage.architecture.platform') }}
        </span>
      </div>
      <div class="flex items-center gap-1">
        <button type="button" :disabled="zoom <= 100" :aria-label="t('servicePage.architecture.zoomOut')" @click="setZoom(zoom - 25)">−</button>
        <span class="font-mono text-center w-12" aria-live="polite">{{ zoom }}%</span>
        <button type="button" :disabled="zoom >= 300" :aria-label="t('servicePage.architecture.zoomIn')" @click="setZoom(zoom + 25)">+</button>
        <button type="button" class="px-3 text-sm" :disabled="zoom === 100" @click="setZoom(100)">{{ t('servicePage.architecture.reset') }}</button>
      </div>
    </figcaption>
  </figure>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted, nextTick, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import mermaid from 'mermaid'

const props = defineProps({ diagram: { type: String, required: true } })
const { t } = useI18n()
const viewport = ref(null)
const svg = ref('')
const failed = ref(false)
const pending = ref(true)
const zoom = ref(100)
const naturalWidth = ref(0)
const id = useId()
const narrow = window.matchMedia('(max-width: 959px)')
const vertical = ref(narrow.matches)
const updateDirection = () => { vertical.value = narrow.matches }

async function setZoom(value) {
  const box = viewport.value
  const ratio = value / zoom.value
  const x = (box.scrollLeft + box.clientWidth / 2) * ratio
  const y = (box.scrollTop + box.clientHeight / 2) * ratio
  zoom.value = value
  await nextTick()
  box.scrollLeft = value === 100 ? 0 : x - box.clientWidth / 2
  box.scrollTop = value === 100 ? 0 : y - box.clientHeight / 2
}

onMounted(() => {
  narrow.addEventListener('change', updateDirection)
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    suppressErrorRendering: true,
    theme: 'base',
    themeVariables: {
      darkMode: true, background: '#111827', fontFamily: 'system-ui, sans-serif',
      primaryColor: '#1f2937', primaryBorderColor: '#64748b', primaryTextColor: '#f3f4f6',
      lineColor: '#94a3b8', edgeLabelBackground: '#111827', textColor: '#e5e7eb'
    },
    flowchart: { htmlLabels: false, nodeSpacing: 20, rankSpacing: 44, padding: 10, curve: 'basis' }
  })
})

onUnmounted(() => narrow.removeEventListener('change', updateDirection))

let revision = 0
watch([() => props.diagram, vertical, viewport], async ([graph, isVertical, box], _, onCleanup) => {
  if (!box) return
  let stale = false
  onCleanup(() => { stale = true })
  pending.value = true
  failed.value = false
  const source = `flowchart ${isVertical ? 'TD' : 'LR'}
    ${graph}
    classDef platform fill:#172f55,stroke:#60a5fa,color:#dbeafe,stroke-width:1.5px
    classDef product fill:#063e35,stroke:#34d399,color:#d1fae5,stroke-width:1.5px`
  try {
    const result = await mermaid.render(`integration-${id}-${++revision}`, source)
    if (stale) return
    svg.value = result.svg
    zoom.value = 100
    await nextTick()
    if (stale) return
    const drawing = box.querySelector('svg')
    naturalWidth.value = Math.ceil(drawing.viewBox.baseVal.width)
    drawing.style.maxWidth = 'none'
    box.scrollTo(0, 0)
  } catch (error) {
    if (stale) return
    failed.value = true
    console.error('Mermaid rendering error', error)
  } finally {
    if (!stale) pending.value = false
  }
}, { flush: 'post' })
</script>

<style scoped>
.diagram-viewport {
  padding: 1.5rem 0.5rem;
  min-height: 12rem;
  align-content: center;
  background-image: radial-gradient(#334155 0.8px, transparent 0.8px);
  background-size: 18px 18px;
}
.mermaid-diagram :deep(svg) { display: block; width: 100%; height: auto; }
.mermaid-diagram :deep(.edgeLabel rect) { fill: #111827 !important; opacity: 1 !important; }
.mermaid-diagram :deep(.node rect) { rx: 8px; ry: 8px; }
button {
  @apply min-w-[44px] min-h-[44px] rounded-lg bg-gray-800 text-white enabled:hover:bg-gray-700 disabled:opacity-50 focus-visible:outline-blue-400;
}
button[aria-label] { font-size: 1.25rem; }
</style>
