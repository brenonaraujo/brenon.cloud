<template>
  <main class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
    <header class="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 mb-5 sm:mb-7">
      <h1 class="text-gradient text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
        {{ t('games.title') }}
      </h1>
      <p class="inline-flex items-center gap-2 text-sm sm:text-base text-gray-300">
        <svg class="h-5 w-5 text-emerald-400" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none" aria-hidden="true">
          <path d="M7 5h10a4 4 0 0 1 4 3.5l1.4 8a2.5 2.5 0 0 1-4.3 2.1L15 15H9l-3.1 3.6a2.5 2.5 0 0 1-4.3-2.1l1.4-8A4 4 0 0 1 7 5Z" />
          <path d="M6 10h4M8 8v4m7-1h.1M18 9h.1" />
        </svg>
        {{ t('games.subtitle') }}
      </p>
    </header>

    <div v-if="loading" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-600 border-t-blue-500"></div>
      <p class="mt-4 text-gray-400">{{ t('common.loading') }}</p>
    </div>

    <div v-else-if="error" class="text-center py-12">
      <p class="text-red-400 mb-4">{{ t('common.error') }}: {{ error }}</p>
      <button
        @click="loadGames(true)"
        class="px-5 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white"
      >
        {{ t('common.retry') }}
      </button>
    </div>

    <div v-else-if="!games.length" class="text-center py-16">
      <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-500/10 mb-6">
        <svg class="w-8 h-8 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M14.752 11.168l-5.197-3.03A1 1 0 008 9v6a1 1 0 001.555.832l5.197-3.03a1 1 0 000-1.664z" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h2 class="text-2xl font-semibold text-white mb-2">{{ t('games.empty.title') }}</h2>
      <p class="text-gray-400 max-w-md mx-auto">{{ t('games.empty.description') }}</p>
    </div>

    <div v-else class="grid gap-5 lg:grid-cols-3 lg:gap-6">
      <GameCard v-for="game in games" :key="game.slug" :game="game" />
    </div>
  </main>
</template>

<script setup>
import { nextTick, onMounted, watch } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useGames } from '../composables/useGames'
import GameCard from '../components/GameCard.vue'

const { t } = useI18n()
const { games, loading, error, locale, loadGames, listPosition } = useGames()

onBeforeRouteLeave(to => {
  if (to.name !== 'game-player') return
  const id = `game-${to.params.slug}`
  const card = document.getElementById(id)
  if (card) listPosition.value = { id, top: card.getBoundingClientRect().top }
})

onMounted(async () => {
  await loadGames()
  await nextTick()
  const saved = listPosition.value
  listPosition.value = null
  const card = saved && document.getElementById(saved.id)
  if (card) {
    window.scrollBy(0, card.getBoundingClientRect().top - saved.top)
    card.focus({ preventScroll: true })
  } else {
    window.scrollTo(0, 0)
  }
})
watch(locale, () => loadGames())
</script>
