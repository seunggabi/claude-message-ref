import type { EngineInterface, Register } from 'claude-code'

// A reply row's requestId is the API message id plus a block suffix
// ("msg_011Ci...-t0"), not the transcript uuid that #<id> refers to. The
// transcript maps one to the other: each entry carries message.id and uuid.
const ROW_ID = /^(msg_[A-Za-z0-9]+)-t\d+$/
const RETRY_MS = 2000
const TAIL_BYTES = 4 * 1024 * 1024 // the most one $.fs.read returns

const idByMessage = new Map<string, string>()
let lastRead = 0
let retryPending = false

// Reads the end of the transcript again when a row's message is not mapped yet, at most every RETRY_MS.
async function shortId($: EngineInterface, requestId: string): Promise<string | undefined> {
  const message = ROW_ID.exec(requestId)?.[1]
  if (!message) return undefined
  const known = idByMessage.get(message)
  if (known || Date.now() - lastRead < RETRY_MS) return known
  lastRead = Date.now()
  try {
    const { transcriptPath } = await $.session.info()
    if (!transcriptPath) return undefined
    const { size } = await $.fs.stat(transcriptPath)
    const offset = Math.max(0, size - TAIL_BYTES)
    const text = await $.fs.read(transcriptPath, { offset, length: size - offset })
    if (typeof text !== 'string') return undefined
    for (const line of text.split('\n')) {
      if (!line.includes('"text"')) continue
      let entry: any
      try { entry = JSON.parse(line) } catch { continue }
      const id = entry?.message?.id
      const hasText = Array.isArray(entry?.message?.content) && entry.message.content.some((block: any) => block?.type === 'text')
      if (entry?.type === 'assistant' && typeof id === 'string' && typeof entry.uuid === 'string' && hasText && !idByMessage.has(id)) {
        idByMessage.set(id, entry.uuid.slice(0, 7).toLowerCase())
      }
    }
  } catch {
    return undefined
  }
  // A reply still streaming is not in the transcript yet: look again shortly and redraw.
  if (!idByMessage.has(message) && !retryPending) {
    retryPending = true
    $.clock.after(RETRY_MS + 500, async () => {
      retryPending = false
      if (await shortId($, requestId)) $.ui.invalidate('ui.render')
    })
  }
  return idByMessage.get(message)
}

// Another copy of this module (the standalone message-ref plugin next to OMC, or a reload) may have
// tagged the row already: then the tag is in what next(e) drew.
function hasTag(row: unknown, id: string): boolean {
  try { return JSON.stringify(row).includes(`"#${id}"`); } catch { return false; }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'msg-id',
      description: 'Insert the #id of the last reply into the prompt',
    })

    return next(e)
  })

  on('command.run', { command: 'msg-id' }, async $ => {
    const rows = await $.session.messages({ last: 50 })
    if ('deny' in rows) return { text: rows.deny, isTextDisplayOnly: true }
    const last = rows.findLast(row => row.role === 'assistant' && row.text && row.uuid)
    if (!last?.uuid) return { text: 'No earlier reply.', isTextDisplayOnly: true }
    await $.prompt.fill({ text: `#${last.uuid.slice(0, 7)} `, mode: 'insert' })

    return {}
  })

  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    const row = await next(e)
    if (e.props.isSummary || !e.props.text.trim()) return row
    const id = await shortId($, e.requestId)
    if (id === undefined || hasTag(row, id)) return row
    const { Box, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="column">
        {row}
        <Text dimColor>{`#${id}`}</Text>
      </Box>
    )
  })

  on('ui.render', { component: 'ContextMenu' }, async ($, e, next) => {
    const row = e.props.row
    const id = row?.component === 'AssistantMessage' ? await shortId($, row.requestId) : undefined
    if (id === undefined) return next(e)
    const { Button } = $.ui.resolve(e)

    return (
      <Button key="reply" onPress={() => $.prompt.fill({ text: `#${id} `, mode: 'insert' })}>
        Reply to this (#{id})
      </Button>
    )
  })
}
