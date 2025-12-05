import vuePlugin from 'eslint-plugin-vue'

export default [
  {
    plugins: {
      vue: vuePlugin
    },
    rules: {
      'vue/component-tags-order': ['error', {
        order: ['template', 'script', 'style']
      }],
      'vue/block-order': ['error', {
        order: ['template', 'script', 'style']
      }]
    }
  }
]