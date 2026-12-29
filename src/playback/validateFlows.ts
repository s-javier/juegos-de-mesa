import assert from 'node:assert/strict'
import type { Flow } from './progress.ts'

export function validateFlows(flows: Flow[]) {
  const ids = new Set<string>()
  assert.ok(
    flows.length && new Set(flows.map((f) => f.id)).size === flows.length,
    'recorridos duplicados o ausentes',
  )
  for (const flow of flows) {
    assert.ok(flow.id && flow.title && flow.steps.length >= 2, 'recorrido incompleto')
    for (const [i, step] of flow.steps.entries()) {
      assert.ok(!ids.has(step.id), 'paso duplicado: ' + step.id)
      ids.add(step.id)
      assert.ok(
        step.id && step.title && step.body && !!step.next === i < flow.steps.length - 1,
        'paso incompleto: ' + step.id,
      )
      assert.ok(
        !/[¿?]/.test(step.title + step.body + step.next) && !('choices' in step) && !('question' in step),
        step.id,
      )
    }
  }
}
