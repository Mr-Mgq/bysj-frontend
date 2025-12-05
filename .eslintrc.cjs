module.exports = {
  root: true,
  env: {
    node: true,
  },
  extends: [
    'plugin:vue/vue3-essential',
    'eslint:recommended'
  ],
  rules: {
    'vue/component-tags-order': ['error', {
      order: ['template', 'script', 'style']
    }],
    'vue/block-order': ['error', {
      order: ['template', 'script', 'style']
    }]
  }
}