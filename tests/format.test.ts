import assert from 'node:assert/strict'
import test from 'node:test'
import { toSkillIndex } from '../src/entities/skill-repo/lib/normalize.ts'
import { matchesQuery } from '../src/features/repo-search/model/match.ts'
import { pageWindow } from '../src/features/pagination/model/usePagination.ts'
import { colorIndexFor, formatCount, formatStars, monogramFor } from '../src/shared/lib/format.ts'

test('formatCount uses thousands separators', () => {
  assert.equal(formatCount(2013), '2,013')
  assert.equal(formatCount(0), '0')
  assert.equal(formatCount(Number.NaN), '0')
})

test('formatStars compacts star counts', () => {
  assert.equal(formatStars(0), '0')
  assert.equal(formatStars(999), '999')
  assert.equal(formatStars(1234), '1.2k')
  assert.equal(formatStars(2013), '2k')
  assert.equal(formatStars(200574), '200.6k')
  assert.equal(formatStars(285792), '285.8k')
  assert.equal(formatStars(1_200_000), '1.2m')
})

test('monogramFor keeps two alphanumeric characters', () => {
  assert.equal(monogramFor('anthropics'), 'AN')
  assert.equal(monogramFor('my-org'), 'MY')
  assert.equal(monogramFor('--'), '?')
})

test('colorIndexFor is stable and in range', () => {
  const first = colorIndexFor('anthropics')
  assert.equal(first, colorIndexFor('anthropics'))
  assert.ok(first >= 0 && first < 6)
})

const repo = {
  id: 'anthropics/skills',
  ownerSlug: 'anthropics',
  slug: 'skills',
  name: 'Anthropic Skills',
  author: 'Anthropic',
  description: 'Anthropic official skills.',
  category: 'development',
  categoryLabel: 'Development',
  stars: 200574,
  skills: ['docx', 'pdf', 'mcp-builder'],
}

test('matchesQuery searches repo, owner and skill names', () => {
  assert.equal(matchesQuery(repo, ''), true)
  assert.equal(matchesQuery(repo, 'anthropic'), true)
  assert.equal(matchesQuery(repo, 'mcp'), true)
  assert.equal(matchesQuery(repo, 'docx pdf'), true)
  assert.equal(matchesQuery(repo, 'docx nope'), false)
  assert.equal(matchesQuery(repo, 'zzz'), false)
})

test('toSkillIndex drops malformed rows', () => {
  const index = toSkillIndex({
    total: 99,
    items: [
      { id: 'a/b', ownerSlug: 'a', slug: 'b', name: 'B', category: 'x', categoryLabel: 'X', skills: ['s1', 2, ''] },
      { ownerSlug: '', slug: 'c' },
      null,
    ],
  })

  assert.equal(index.total, 1)
  assert.equal(index.items[0]?.id, 'a/b')
  assert.deepEqual(index.items[0]?.skills, ['s1'])
})

test('pageWindow collapses long page ranges', () => {
  assert.deepEqual(pageWindow(1, 1), [1])
  assert.deepEqual(pageWindow(2, 5), [1, 2, 3, 4, 5])
  assert.deepEqual(pageWindow(1, 10), [1, 2, 3, 4, '…', 10])
  assert.deepEqual(pageWindow(5, 10), [1, '…', 4, 5, 6, '…', 10])
  assert.deepEqual(pageWindow(10, 10), [1, '…', 7, 8, 9, 10])
})

test('toSkillIndex tolerates a non-object payload', () => {
  assert.deepEqual(toSkillIndex(null), { total: 0, items: [] })
  assert.deepEqual(toSkillIndex('nope'), { total: 0, items: [] })
})
