<template>
  <figure class="overflow-hidden rounded-2xl border border-gray-700/60 bg-gray-800/30">
    <div class="flex flex-wrap items-center justify-center gap-3 border-b border-gray-700/60 p-3 sm:justify-between">
      <div v-if="stages.length" role="group" :aria-label="t('servicePage.architecture.view')" class="flex gap-1">
        <button type="button" :aria-pressed="!byStage" @click="selection = false">
          {{ t('servicePage.architecture.full') }}
        </button>
        <button type="button" :aria-pressed="byStage" @click="selection = true">
          {{ t('servicePage.architecture.stages') }}
        </button>
      </div>
      <div class="flex items-center gap-1">
        <button type="button" :disabled="zoom <= 100" :aria-label="t('servicePage.architecture.zoomOut')" @click="zoom -= 25">−</button>
        <span class="font-mono text-center w-12 text-sm" aria-live="polite">{{ zoom }}%</span>
        <button type="button" :disabled="zoom >= 300" :aria-label="t('servicePage.architecture.zoomIn')" @click="zoom += 25">+</button>
        <button type="button" :disabled="zoom === 100" @click="zoom = 100">{{ t('servicePage.architecture.reset') }}</button>
      </div>
    </div>
    <div
      ref="viewport"
      class="diagram-viewport overflow-auto"
      :class="{ 'max-h-[72vh]': zoom > 100 }"
      role="region"
      :aria-label="t('servicePage.architecture.diagram')"
      :tabindex="zoom > 100 ? 0 : undefined"
      :aria-busy="pending"
    >
      <p v-if="failed" role="status" class="p-6 text-center text-gray-300">
        {{ t('servicePage.architecture.unavailable') }}
      </p>
      <div v-for="(part, i) in drawings" :key="i" class="part">
        <h3 v-if="part.title" class="text-base font-semibold text-center text-blue-200">{{ part.title }}</h3>
        <div
          class="mermaid-diagram mx-auto"
          :style="{ width: zoom + '%', maxWidth: part.width * zoom / 100 + 'px' }"
          v-html="part.svg"
        />
      </div>
    </div>
    <figcaption v-if="!failed" class="flex justify-center gap-5 border-t border-gray-700/60 p-4 text-sm text-gray-300">
      <span v-if="diagram.includes(':::product')" class="inline-flex items-center gap-2">
        <span class="h-2.5 w-2.5 bg-emerald-400 rounded-sm"></span>{{ t('servicePage.architecture.product') }}
      </span>
      <span class="inline-flex items-center gap-2">
        <span class="h-2.5 w-2.5 bg-blue-400 rounded-sm"></span>{{ t('servicePage.architecture.platform') }}
      </span>
    </figcaption>
  </figure>
</template>

<script setup>
import { computed, ref, watch, onMounted, onUnmounted, nextTick, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import mermaid from 'mermaid'

const props = defineProps({
  diagram: { type: String, required: true },
  stages: { type: Array, required: true }
})
const { t } = useI18n()
const viewport = ref(null)
const drawings = ref([])
const failed = ref(false)
const pending = ref(true)
const zoom = ref(100)
const id = useId()
const narrow = window.matchMedia('(max-width: 767px)')
const mobile = ref(narrow.matches)
const selection = ref(null)
const byStage = computed(() => props.stages.length > 0 && (selection.value ?? mobile.value))
function updateDirection() {
  mobile.value = narrow.matches
  selection.value = null
}

watch(zoom, async (value, previous) => {
  const box = viewport.value
  const ratio = value / previous
  const x = (box.scrollLeft + box.clientWidth / 2) * ratio
  const y = (box.scrollTop + box.clientHeight / 2) * ratio
  await nextTick()
  box.scrollLeft = value === 100 ? 0 : x - box.clientWidth / 2
  box.scrollTop = value === 100 ? 0 : y - box.clientHeight / 2
})

const styles = `
  classDef platform fill:#172f55,stroke:#60a5fa,color:#dbeafe,stroke-width:1.5px
  classDef product fill:#063e35,stroke:#34d399,color:#d1fae5,stroke-width:1.5px`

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
      lineColor: '#94a3b8', edgeLabelBackground: '#111827', textColor: '#e5e7eb',
      clusterBkg: '#151f31', clusterBorder: '#415572', titleColor: '#bfdbfe'
    },
    flowchart: {
      htmlLabels: false, nodeSpacing: 20, rankSpacing: 36, padding: 9, curve: 'basis',
      subGraphTitleMargin: { top: 8, bottom: 8 }
    }
  })
})
onUnmounted(() => narrow.removeEventListener('change', updateDirection))

let revision = 0
watch([() => props.diagram, byStage, mobile, viewport], async ([graph, split, small, box], _, onCleanup) => {
  if (!box) return
  let stale = false
  onCleanup(() => { stale = true })
  pending.value = true
  failed.value = false
  const direction = !small && split ? 'LR' : 'TB'
  const parts = split ? props.stages : [{ graph }]
  const rendered = []
  try {
    for (const part of parts) {
      const source = `flowchart ${direction}\n${part.graph}\n${styles}`
      const { svg } = await mermaid.render(`integration-${id}-${++revision}`, source)
      if (stale) return
      const doc = new DOMParser().parseFromString(svg, 'text/html')
      const drawing = doc.querySelector('svg')
      // Mermaid paints cross-group arrows over the headings. Put the text
      // above the paths so its background can mask the line behind it.
      const root = drawing.querySelector('.root')
      for (const label of drawing.querySelectorAll('.cluster-label')) root.append(label)
      rendered.push({
        title: part.title,
        svg: drawing.outerHTML,
        width: Math.ceil(drawing.viewBox.baseVal.width)
      })
    }
    drawings.value = rendered
    zoom.value = 100
    box.scrollTo(0, 0)
  } catch (error) {
    if (stale) return
    drawings.value = []
    failed.value = true
    console.error('Mermaid rendering error', error)
  } finally {
    if (!stale) pending.value = false
  }
}, { flush: 'post' })
</script>

<style scoped>
.diagram-viewport {
  min-height: 12rem;
  background-image: radial-gradient(#334155 0.8px, transparent 0.8px);
  background-size: 18px 18px;
}
.part { padding: 1.25rem 0.375rem; }
.part + .part { border-top: 1px solid #334155; }
.part h3 { margin-bottom: 0.75rem; }
.mermaid-diagram :deep(svg) { display: block; width: 100%; height: auto; max-width: none !important; }
.mermaid-diagram :deep(.edgeLabel rect) { fill: #111827 !important; opacity: 1 !important; }
.mermaid-diagram :deep(.node rect) { rx: 8px; ry: 8px; }
.mermaid-diagram :deep(.cluster rect) { rx: 12px; ry: 12px; }
.mermaid-diagram :deep(.cluster-label text) {
  stroke: #151f31;
  stroke-width: 5px;
  stroke-linejoin: round;
  paint-order: stroke fill;
  fill: #bfdbfe !important;
}
button {
  @apply min-w-[44px] min-h-[44px] px-3 text-sm rounded-lg bg-gray-800 text-gray-200 enabled:hover:bg-gray-700 disabled:opacity-50 focus-visible:outline-blue-400;
}
button[aria-pressed=true] { @apply bg-blue-500/20 text-blue-200 ring-1 ring-inset ring-blue-400/50; }
button[aria-label] { font-size: 1.25rem; }
</style>
