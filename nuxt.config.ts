// https://nuxt.com/docs/api/configuration/nuxt-config
import {defineNuxtConfig} from 'nuxt/config';

export default defineNuxtConfig({

  compatibilityDate: '2024-11-01',
  devtools: {enabled: false},

  app: {
    head: {
      title: 'In Dire Straits',
      htmlAttrs: {
        lang: 'en',
      },
    },
  },

  components: {
    dirs: [
      {
        path: '~/components/',
        pathPrefix: false,
      },
      {
        path: '~/components/search-command-components/',
        pathPrefix: false,
      }
    ]
  },

  content: {
    build: {
      markdown: {
        toc: {
          depth: 2,
          searchDepth: 2,
        },
      }
    },
    renderer: {
      anchorLinks: true,
    },
    experimental: {
      sqliteConnector: 'native'
    },
  },

  css: ['~/assets/main.css'],

  modules: [
    '@nuxt/icon',
    '@vue-final-modal/nuxt',
    '@vueuse/nuxt',
    '@nuxt/content',
  ],

  nitro: {

    routeRules: {
      "/map": {
        redirect: {
          to: "/maps",
          statusCode: 308
        },
      },
      "/sessions": {
        redirect: {
          to: "/campaigns/campaign-1",
          statusCode: 308
        }
      }
    },

    serverAssets: [
      {
        baseName: "characters",
        dir: "../data/characters", // bundle characters/ as server assets
      },
      {
        baseName: "rollable-tables",
        dir: "../data/tables", // bundle characters/ as server assets
      },
    ],

    publicAssets: [
      {
        baseURL: "data/schemas",
        dir: "../data/schemas",
        maxAge: 3600,
      },
    ],

  },

  vite: {
    optimizeDeps: {
      include: [
        '@exodus/schemasafe', // CJS
        '@formkit/drag-and-drop',
        '@formkit/drag-and-drop/vue',
        'minisearch',
        'vue-final-modal',
      ]
    }
  }

})
