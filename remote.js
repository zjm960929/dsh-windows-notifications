/**
 * Typert Remote descriptors for the Windows notification bridge.
 *
 * The DSH page reports the Session it shows and whether its window has focus
 * through the `windowsNotifications` namespace, so Desktop and browser pages
 * share the Connection instead of a plugin-owned HTTP route. The browser half
 * cannot import this module, so `client.js` carries an equivalent descriptor.
 */

const REQUEST_TYPE = 'dsh-windows-notifications#ReportActiveRequest'
const RESULT_TYPE = 'dsh-windows-notifications#ReportActiveResult'

/**
 * Parse one page report. The Host only needs to know which Session is shown;
 * an absent or malformed focus flag reads as unfocused.
 * @returns {{ parse: (value: unknown) => { clientId: string, sessionId: string, focused: boolean } }} schema.
 */
function reportActiveRequestSchema() {
  return {
    parse(value) {
      if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        throw new Error('reportActive expects a report object')
      }
      const report = value
      const sessionId = typeof report.sessionId === 'string' ? report.sessionId : ''
      if (!sessionId) throw new Error('reportActive expects a Session id')
      return {
        clientId: typeof report.clientId === 'string' ? report.clientId : '',
        sessionId,
        focused: report.focused === true,
      }
    },
  }
}

/**
 * Parse the acknowledgement the Host returns.
 * @returns {{ parse: (value: unknown) => { ok: boolean } }} schema.
 */
function reportActiveResultSchema() {
  return {
    parse(value) {
      const result = typeof value === 'object' && value !== null ? value : {}
      return { ok: result.ok === true }
    },
  }
}

/** The single Remote method the Host exposes to a DSH page. */
export const REPORT_ACTIVE_DESCRIPTOR = Object.freeze({
  id: 'dsh-windows-notifications#windowsNotifications/reportActive',
  service: 'windowsNotifications',
  namespace: 'windowsNotifications',
  method: 'reportActive',
  invocation: { kind: 'direct' },
  parameters: [
    {
      name: 'request',
      wire: 'request',
      description: 'the Session this page shows and whether its window has focus.',
      source: 'json',
      codec: {
        mode: 'strict',
        typeSymbol: REQUEST_TYPE,
        create: reportActiveRequestSchema,
      },
    },
  ],
  result: {
    mode: 'strict',
    typeSymbol: RESULT_TYPE,
    create: reportActiveResultSchema,
  },
})

/** The contribution a Client assembly mounts to call the Host method. */
export const TYPERT_REMOTE = Object.freeze({
  package: 'dsh-windows-notifications',
  descriptors: [REPORT_ACTIVE_DESCRIPTOR],
})

export { reportActiveRequestSchema, reportActiveResultSchema }
