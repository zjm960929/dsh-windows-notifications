/**
 * Host-face Typert reflection for `dsh-windows-notifications`.
 *
 * The Loader imports this artifact for the bundle's row and registers its
 * invocation descriptor with `ctx.typert`, which is how the Gateway dispatches
 * `windowsNotifications/reportActive` to the live service.
 */

import { REPORT_ACTIVE_DESCRIPTOR } from './remote.js'

export const TYPERT = {
  package: 'dsh-windows-notifications',
  face: 'host',
  schemas: [],
  invocations: [REPORT_ACTIVE_DESCRIPTOR],
  model: {
    services: [{
      key: 'windowsNotifications',
      exportName: 'WindowsNotificationService',
      description: 'Windows toast delivery plus the active-Session report a DSH page sends.',
      summary: 'Windows notification bridge',
      tags: [],
      members: [
        { kind: 'method', name: 'notify', signature: 'notify(input: { title?: string, body?: string, kind?: string }): Promise<{ ok: boolean, transport?: string, reason?: string }>' },
        { kind: 'method', name: 'status', signature: 'status(): Record<string, unknown>' },
        { kind: 'method', name: 'reportActive', signature: 'reportActive(request: ReportActiveRequest): ReportActiveResult' },
      ],
      types: [
        { name: 'ReportActiveRequest', declaration: 'interface ReportActiveRequest { clientId?: string; sessionId: string; focused?: boolean }' },
        { name: 'ReportActiveResult', declaration: 'interface ReportActiveResult { ok: boolean }' },
      ],
    }],
    events: [],
    objects: [],
  },
}

export default TYPERT
