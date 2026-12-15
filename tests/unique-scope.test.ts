import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial, runCheck } from '../src/model.ts'

const pack = readFileSync(new URL('../rules/warranty-calc.yaml', import.meta.url), 'utf8')
const ruleset = loadRuleset(pack)
const options = { plugin: 'dsh-warranty-calc', checkedAt: '2026-12-14T00:00:00.000Z', disabledRules: [], onlyRules: ['WC-007'] }
function issues(material: unknown) {
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), ruleset, options).issues.filter((issue) => issue.ruleId === 'WC-007')
}

describe('WC-007 claim number uniqueness within one part', () => {
  it('allows one claim number on rows for different parts', () => {
    const material = { rows: [
      { 索赔单号: 'SP-1', 配件名称: '前制动片' },
      { 索赔单号: 'SP-1', 配件名称: '制动液' },
    ] }
    expect(issues(material)).toHaveLength(0)
  })
  it('reports the same claim number on rows for the same part', () => {
    const material = { rows: [
      { 索赔单号: 'SP-1', 配件名称: '前制动片' },
      { 索赔单号: 'SP-1', 配件名称: '前制动片' },
    ] }
    expect(issues(material)).toHaveLength(1)
  })
})
