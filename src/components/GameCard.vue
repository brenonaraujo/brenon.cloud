<template>
  <component
    :is="game.external ? 'a' : RouterLink"
    v-bind="game.external
      ? { href: game.external, target: '_blank', rel: 'noopener' }
      : { to: { name: 'game-player', params: { slug: game.slug } } }"
    :id="`game-${game.slug}`"
    :aria-labelledby="game.featured ? `play-${game.slug}` : `title-${game.slug} play-${game.slug}`"
    class="group flex flex-col overflow-hidden rounded-2xl border bg-gray-800/50 transition-colors hover:border-blue-400/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400"
    :class="game.featured
      ? 'lg:col-span-3 lg:flex-row-reverse border-blue-400/30 bg-gradient-to-r from-blue-500/10 to-transparent'
      : 'sm:flex-row lg:flex-col border-gray-700/70'"
  >
    <div
      v-if="game.preview"
      class="relative shrink-0 overflow-hidden bg-gray-950"
      :class="game.featured ? 'aspect-video lg:w-[55%]' : 'aspect-[3/2] sm:w-[42%] lg:w-full'"
    >
      <img
        :src="game.preview"
        :alt="game.previewAlt"
        :fetchpriority="game.featured ? 'high' : 'auto'"
        :loading="game.featured ? 'eager' : 'lazy'"
        class="absolute inset-0 h-full w-full object-cover"
        :class="game.previewPosition === 'bottom' ? 'object-bottom' : 'object-center'"
      >
    </div>

    <div class="flex min-w-0 flex-1 flex-col justify-center p-5 sm:p-6" :class="{ 'xl:p-10': game.featured }">
      <div class="flex flex-wrap items-center gap-x-2 sm:gap-x-2.5 gap-y-1 text-sm font-medium">
        <span v-if="game.featured" class="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-emerald-300">
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="m12 1.7 3.2 6.6 7.3 1.1-5.3 5.1 1.3 7.3-6.5-3.5-6.5 3.5 1.3-7.3-5.3-5.1 7.3-1.1z" />
          </svg>
          {{ t('games.featured') }}
        </span>
        <span v-if="game.featured" class="hidden sm:block h-1 w-1 rounded-full bg-gray-500" aria-hidden="true"></span>
        <span :class="game.featured ? 'text-gray-300' : 'text-blue-300'">
          {{ t(`games.categories.${game.category}`, game.category) }}
        </span>
        <template v-if="!game.featured">
          <span class="h-1 w-1 rounded-full bg-gray-500" aria-hidden="true"></span>
          <span class="text-gray-400">{{ players }}</span>
        </template>
        <span v-if="game.locale && game.locale !== locale" class="text-amber-300" :title="t('games.translationFallback')">
          {{ game.locale }}
        </span>
      </div>

      <h2 :id="`title-${game.slug}`" class="mt-2 font-bold tracking-tight text-white" :class="game.featured ? 'text-4xl sm:text-5xl' : 'text-2xl'">
        {{ game.title }}
      </h2>
      <p class="mt-3 leading-relaxed text-gray-300" :class="game.featured ? 'text-base xl:text-lg' : 'flex-1 text-[15px]'">
        {{ game.description }}
      </p>

      <div v-if="game.featured" class="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-gray-200">
        <span v-if="game.detail" class="inline-flex items-center gap-2">
          <svg class="h-4 w-4 text-blue-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
          {{ game.detail }}
        </span>
        <span class="inline-flex items-center gap-2">
          <svg class="h-4 w-4 text-blue-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <circle cx="9" cy="8" r="4" />
            <path d="M2 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1m0-16a4 4 0 0 1 0 8m2 2a5 5 0 0 1 4 5v1" />
          </svg>
          {{ game.modes || players }}
        </span>
      </div>

      <div class="mt-6 flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-2" :class="{ 'justify-between border-t border-gray-700/70 pt-4': !game.featured }">
        <span v-if="!game.featured && game.detail" class="text-sm text-gray-300">{{ game.detail }}</span>
        <span
          :id="`play-${game.slug}`"
          class="inline-flex items-center gap-2 font-semibold"
          :class="game.featured
            ? 'min-h-12 rounded-lg bg-blue-600 px-3 sm:px-5 text-sm sm:text-base text-white transition-colors group-hover:bg-blue-500'
            : 'text-sm text-blue-400 group-hover:text-blue-300'"
        >
          {{ game.featured ? t('games.playTitle', { title: game.title }) : t('games.play') }}
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path v-if="game.external" d="M6 18 18 6M7 6h11v11" />
            <path v-else d="M4 12h16m-7-7 7 7-7 7" />
          </svg>
          <span v-if="game.external" class="sr-only">{{ t('games.newTab') }}</span>
        </span>
        <span v-if="game.requiresLogin || game.external" class="text-sm text-gray-300">
          {{ game.requiresLogin ? t('games.loginRequired') : t('games.noAccount') }}
        </span>
      </div>
    </div>
  </component>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'

const props = defineProps({ game: { type: Object, required: true } })
const { t, locale } = useI18n()
const players = computed(() => {
  if (props.game.players === 'online') return t('games.playersOnline')
  if (props.game.players === 'multi') return t('games.playersMulti')
  return t('games.playersSingle')
})
</script>
