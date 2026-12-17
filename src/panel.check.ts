// Demo data for `orca plugin check` and for the listing's screenshots
// (`orca plugin shot . --scenario overview`). Every name and number here is made up.
import { defineCheck } from 'orca/testing'
import type { LimitWindow, PanelState } from './protocol.ts'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const now = Date.now()

const limit = (kind: string, used: number, resetsIn: number, more: Partial<LimitWindow> = {}): LimitWindow => ({
  kind,
  usedPercent: used,
  leftPercent: 100 - used,
  resetsAt: now + resetsIn,
  outlook: 'lastsUntilReset',
  runsOutAt: null,
  projectedAtReset: null,
  capPercent: null,
  capReached: false,
  ...more
})

const overview: PanelState = {
  rev: 1,
  checking: false,
  computer: { name: 'this computer', picked: false, why: 'The focused workspace is on it.' },
  lastGoodAt: now - MINUTE,
  problem: null,
  reading: {
    version: '0.1.29',
    gateway: {
      ok: true,
      value: { state: 'up', startedAt: now - 3 * DAY, restarts: 0, lastRestartAt: null, lastRestartReason: null, service: 'launchd' }
    },
    limits: {
      ok: true,
      value: [
        {
          name: 'Work',
          current: true,
          readAt: now - 2 * MINUTE,
          outOfRoom: false,
          runningChats: 3,
          windows: [
            limit('five_hour', 38, 3 * HOUR, { projectedAtReset: 64 }),
            limit('seven_day', 81, 2 * DAY, { outlook: 'runsOut', runsOutAt: now + 20 * HOUR })
          ]
        },
        {
          name: 'Personal',
          current: false,
          readAt: now - 2 * MINUTE,
          outOfRoom: false,
          runningChats: 1,
          windows: [limit('five_hour', 12, 4 * HOUR, { projectedAtReset: 25 }), limit('seven_day', 34, 5 * DAY, { projectedAtReset: 71 })]
        }
      ]
    },
    usage: {
      ok: true,
      value: {
        days: 7,
        bots: [
          { name: 'Frontend Bot', tokens: 48_200_000, account: 'Work' },
          { name: 'Backend Bot', tokens: 31_700_000, account: 'Work' },
          { name: 'Docs Bot', tokens: 9_400_000, account: 'Personal' }
        ],
        accounts: [
          { name: 'Work', tokens: 79_900_000, messages: 2_140 },
          { name: 'Personal', tokens: 14_300_000, messages: 460 }
        ]
      }
    },
    moves: {
      ok: true,
      value: {
        more: false,
        events: [
          { at: now - 2 * HOUR, kind: 'resume', folder: 'web-shop', from: 'Work', to: 'Personal', outcome: 'resumed' },
          { at: now - 2 * HOUR - 4 * MINUTE, kind: 'limitStop', folder: 'web-shop', from: 'Work', to: null, outcome: 'limit' },
          { at: now - 9 * HOUR, kind: 'move', folder: 'handbook', from: 'Work', to: 'Personal', outcome: 'started' }
        ]
      }
    },
    delegates: {
      ok: true,
      value: {
        since: '1 December',
        nightStart: '18:00',
        nightEnd: '06:00',
        day: { calls: 212, failures: 1, tokens: 18_600_000 },
        night: { calls: 540, failures: 0, tokens: 42_300_000 },
        models: [
          { name: 'fast-model', day: 14_100_000, night: 9_800_000 },
          { name: 'large-model', day: 4_500_000, night: 32_500_000 }
        ]
      }
    }
  }
}

/** No limits, so the lower half of the panel fits in one picture. */
const activity: PanelState = {
  ...overview,
  reading: {
    ...overview.reading!,
    limits: { ok: true, value: [] }
  }
}

const remote: PanelState = {
  ...overview,
  computer: { name: 'me@build-box', picked: true, why: "The focused workspace is not in Orca's list, so it is unknown where it is." },
  reading: {
    ...overview.reading!,
    gateway: { ok: true, value: { state: 'up', startedAt: now - 3 * DAY, restarts: 0, lastRestartAt: null, lastRestartReason: null, service: 'systemd' } }
  }
}

const unreachable: PanelState = {
  rev: 1,
  checking: false,
  computer: { name: 'me@build-box', picked: true, why: "The focused workspace is not in Orca's list, so it is unknown where it is." },
  reading: null,
  problem: { code: 'ssh-unreachable', title: "Couldn't reach me@build-box", detail: 'Check the name, the network and the VPN, and that SSH runs there.' },
  lastGoodAt: now - 12 * MINUTE
}

const capabilities = ['workspace:read', 'terminal:send', 'terminal:read', 'settings:own'] as const
const scenario = (state: PanelState) => ({
  capabilities: [...capabilities],
  requests: { state: () => state, refresh: () => state, workspaces: () => [] }
})

export default defineCheck({
  overview: scenario(overview),
  activity: scenario(activity),
  remote: scenario(remote),
  unreachable: scenario(unreachable)
})
