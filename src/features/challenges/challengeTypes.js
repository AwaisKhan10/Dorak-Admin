import { emptyVariation } from '@/features/challenges/components/ChallengeBody'
import { layoutForGame } from '@/features/content/data/store'

/** Predefined challenge types shown in the Add Challenge dropdown (app-side layouts). */
export const CHALLENGE_TYPES = [
  'Audio Challenge',
  'Video Challenge',
  'Image Challenge',
  'Spot the Differences',
  'Acting',
  'Describe',
  'Coloring',
  'Guess the Player',
  'Situations',
  'Draw & Guess',
  'Ordering',
  'Players Challenge',
  'No Words',
  '30 Seconds',
  'Last Goal',
  'True or False',
  'Multiple Choice',
]

export function layoutForChallengeType(type = '') {
  return layoutForGame(type)
}

export function defaultsForChallengeType(type) {
  const layout = layoutForChallengeType(type)
  if (type === 'True or False') {
    return {
      variations: [{
        ...emptyVariation(),
        supportedModes: ['True or False'],
        mode: 'True or False',
        answer: 'True',
      }],
    }
  }
  if (type === 'Multiple Choice') {
    return {
      variations: [{
        ...emptyVariation(),
        supportedModes: ['Multiple Choice'],
        mode: 'Multiple Choice',
        options: ['', '', '', ''],
      }],
    }
  }
  if (type === 'Situations') {
    return {
      variations: [{
        ...emptyVariation(),
        supportedModes: ['Situations'],
        mode: 'Situations',
      }],
    }
  }
  if (type === 'Image Challenge') {
    return {
      variations: [{
        ...emptyVariation(),
        content1Type: 'Image',
        // Show Answer in the app displays this media (same idea as Spot).
        answerType: 'Image',
      }],
    }
  }
  if (type === 'Video Challenge') {
    return {
      variations: [{
        ...emptyVariation(),
        content1Type: 'Video',
        // Show Answer plays/shows this answer clip.
        answerType: 'Video',
      }],
    }
  }
  if (type === 'Audio Challenge') {
    return {
      variations: [{
        ...emptyVariation(),
        content1Type: 'Audio',
        answerType: 'Text',
      }],
    }
  }
  if (layout === 'qr') {
    return { qrMode: type === 'Coloring' ? 'Image' : 'Text' }
  }
  if (layout === 'nowords') {
    const noWordsType = type === 'Acting' ? 'Play' : type === 'Describe' ? 'Movie' : type === 'No Words' ? 'Movie' : 'Movie'
    return { noWordsType }
  }
  return {}
}

export function inferChallengeType(existing, gameName = '') {
  if (!existing && !gameName) return ''
  const saved = existing?.challengeType || existing?.gameType || existing?.typeName
  if (saved && CHALLENGE_TYPES.includes(saved)) return saved
  const fromGame = gameName && CHALLENGE_TYPES.includes(gameName) ? gameName : ''
  if (fromGame) return fromGame
  const modes = existing?.variations?.[0]?.supportedModes || []
  if (modes.includes('True or False')) return 'True or False'
  if (modes.includes('Multiple Choice')) return 'Multiple Choice'
  if (modes.includes('Situations')) return 'Situations'
  const contentType = String(existing?.variations?.[0]?.content1Type || '').toLowerCase()
  if (contentType.includes('image')) return 'Image Challenge'
  if (contentType.includes('video')) return 'Video Challenge'
  if (contentType.includes('audio')) return 'Audio Challenge'
  return ''
}
