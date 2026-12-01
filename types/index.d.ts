export type Terms = string[]

declare module 'claude-code' {
  interface PluginState {
    'quote-complete': { terms: Terms }
  }
}
