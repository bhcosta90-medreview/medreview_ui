import type { Component } from 'vue'
import { getCurrentInstance } from 'vue'

/**
 * Componente de link de rota registrado no app (`NuxtLink` ou `RouterLink`),
 * lido de `appContext.components`, sem depender de vue-router. Chame no setup.
 */
export function useRouterLink(): () => Component | undefined {
  const instance = getCurrentInstance()
  return () => {
    const registered = instance?.appContext.components ?? {}
    return (registered.NuxtLink ?? registered.RouterLink) as Component | undefined
  }
}
