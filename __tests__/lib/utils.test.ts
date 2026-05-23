import { generatePeerName, cn } from '@/lib/utils'

describe('cn()', () => {
  it('merges class names', () => {
    expect(cn('a', 'b')).toBe('a b')
  })

  it('deduplicates tailwind conflicting classes (last wins)', () => {
    // tailwind-merge collapses conflicting utilities
    const result = cn('text-red-500', 'text-blue-500')
    expect(result).toBe('text-blue-500')
  })

  it('handles falsy values gracefully', () => {
    expect(cn('foo', undefined, false, null as never, 'bar')).toBe('foo bar')
  })

  it('returns empty string when no args given', () => {
    expect(cn()).toBe('')
  })
})

describe('generatePeerName()', () => {
  const ADJECTIVES = ['Anonymous', 'Fast', 'Clever', 'Brave', 'Mighty', 'Radiant', 'Silent', 'Neon', 'Cyber', 'Ghost', 'Swift', 'Rapid', 'Stealth']
  const NOUNS = ['Fox', 'Wolf', 'Eagle', 'Tiger', 'Bear', 'Panther', 'Lion', 'Shark', 'Ninja', 'Rider', 'Pilot', 'Runner', 'Dropper']

  it('returns a non-empty string', () => {
    expect(generatePeerName()).toBeTruthy()
  })

  it('follows the "<Adjective> <Noun>" format', () => {
    const name = generatePeerName()
    const [adj, noun] = name.split(' ')
    expect(ADJECTIVES).toContain(adj)
    expect(NOUNS).toContain(noun)
  })

  it('produces different names across many calls (probabilistic)', () => {
    const names = new Set(Array.from({ length: 50 }, generatePeerName))
    // With 13×13 = 169 combinations, 50 calls should give at least 5 unique names
    expect(names.size).toBeGreaterThan(5)
  })
})
