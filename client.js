/**
 * Client half of Windows notifications for DeepSeek Harness.
 *
 * Renders the live switches on the bundle's page. Values and writes come from
 * the shared configuration form that `ctx.configForms` derives from the Host
 * Config schema; every read and write rides the settings Remote namespace and
 * survives both the browser page and the Desktop page. The page also reports
 * the Session it shows through the plugin's own `windowsNotifications` Remote
 * method, so the Host keeps reminders quiet while that Session is watched.
 */

window.__ModuleLoader__.load({
  id: 'dsh-windows-notifications',

  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'dsh-windows-notifications'
    const PACKAGE = 'dsh-windows-notifications'
    // The bundle patch names the profile entry, and the settings service keys a
    // plugin's form by that entry id.
    const ENTRY_ID = 'windows-notifications'
    const FLAGS = ['turnEnd', 'approval', 'question', 'signIn']

    const zh = {
      title: '通知类型',
      hint: '选择哪些事件弹出 Windows 通知；保存后立即生效。',
      turnEnd: '任务完成',
      turnEndHint: '任意会话的一轮对话结束时提醒。',
      approval: '等待授权',
      approvalHint: '工具调用等待你授权时提醒。',
      question: '等待回答',
      questionHint: '有提问等待你回答时提醒。',
      signIn: '需要登录',
      signInHint: '账号需要重新登录时提醒。',
      updateCheck: '更新提示',
      updateCheckHint: '启动时检查 npm 上的新版本并提醒。',
      repeatReminder: '重复提醒',
      repeatReminderHint: '等待授权、等待回答或任务完成时，按间隔重复提醒。',
      interval: '提醒间隔',
      intervalHint: '拖动滑块设置提醒间隔。',
      minutes: '分钟',
      save: '保存',
      on: '开',
      off: '关',
      loading: '正在读取设置…',
      unavailable: '这个 profile 还没有提供该插件的实时设置表单。重新加载 DSH 后再试。',
      saveFailed: '保存失败，请重试。',
    }

    const en = {
      title: 'Notification types',
      hint: 'Choose which events raise a Windows notification. Changes apply immediately.',
      turnEnd: 'Turn finished',
      turnEndHint: 'A turn in any session finishes.',
      approval: 'Approval needed',
      approvalHint: 'A tool call waits for your permission.',
      question: 'Question waiting',
      questionHint: 'A question waits for your answer.',
      signIn: 'Sign-in required',
      signInHint: 'The account needs you to sign in again.',
      updateCheck: 'Update alerts',
      updateCheckHint: 'Check npm for a newer version at startup and notify you.',
      repeatReminder: 'Repeat reminders',
      repeatReminderHint: 'Remind you at the interval while an approval, a question, or a finished task waits.',
      interval: 'Reminder interval',
      intervalHint: 'Drag the slider to set the reminder interval.',
      minutes: 'min',
      save: 'Save',
      on: 'On',
      off: 'Off',
      loading: 'Loading settings…',
      unavailable: 'This profile does not expose the plugin settings form yet. Reload DSH and try again.',
      saveFailed: 'Could not save. Try again.',
    }

    const styles = `
.dwn-card{display:flex;flex-direction:column;gap:14px;padding:16px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);font:inherit}
.dwn-head{display:flex;flex-direction:column;gap:4px}
.dwn-title{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary)}
.dwn-hint{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}
.dwn-row{display:flex;align-items:center;justify-content:space-between;gap:16px}
.dwn-text{display:flex;flex-direction:column;gap:2px;min-width:0}
.dwn-label{font-size:13px;color:var(--dsw-alias-label-primary)}
.dwn-desc{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}
.dwn-switch{position:relative;flex:none;width:36px;height:20px;padding:0;border:0;border-radius:999px;background:var(--dsw-alias-border-l2);cursor:pointer;transition:background .15s ease}
.dwn-switch[aria-checked="true"]{background:var(--dsw-alias-state-business-primary)}
.dwn-switch:disabled{opacity:.55;cursor:default}
.dwn-thumb{position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:var(--dsw-alias-switch-thumb);transition:transform .15s ease;box-shadow:0 1px 2px rgba(0,0,0,.18)}
.dwn-switch[aria-checked="true"] .dwn-thumb{transform:translateX(16px)}
.dwn-error{font-size:12px;color:var(--dsw-alias-state-error-primary)}
.dwn-sep{height:1px;background:var(--dsw-alias-border-l1)}
.dwn-intervalBox{display:flex;align-items:center;gap:6px}
.dwn-range{width:160px;accent-color:var(--dsw-alias-state-business-primary)}
.dwn-saveBtn{height:28px;padding:0 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;cursor:pointer}
.dwn-saveBtn:disabled{opacity:.5;cursor:default}
.dwn-unit{font-size:12px;color:var(--dsw-alias-label-tertiary)}
`

    // The browser half cannot import ./remote.js, so it carries the same
    // descriptor the Host registers from ./typert.js.
    const REPORT_ACTIVE_DESCRIPTOR = {
      id: 'dsh-windows-notifications#windowsNotifications/reportActive',
      service: 'windowsNotifications',
      namespace: 'windowsNotifications',
      method: 'reportActive',
      invocation: { kind: 'direct' },
      parameters: [{
        name: 'request',
        wire: 'request',
        source: 'json',
        codec: {
          mode: 'strict',
          typeSymbol: 'dsh-windows-notifications#ReportActiveRequest',
          create: () => ({
            parse(value) {
              if (typeof value !== 'object' || value === null || Array.isArray(value)) {
                throw new Error('reportActive expects a report object')
              }
              const sessionId = typeof value.sessionId === 'string' ? value.sessionId : ''
              if (!sessionId) throw new Error('reportActive expects a Session id')
              return {
                clientId: typeof value.clientId === 'string' ? value.clientId : '',
                sessionId,
                focused: value.focused === true,
              }
            },
          }),
        },
      }],
      result: {
        mode: 'strict',
        typeSymbol: 'dsh-windows-notifications#ReportActiveResult',
        create: () => ({
          parse(value) {
            return { ok: Boolean(value && value.ok === true) }
          },
        }),
      },
    }
    const REMOTE_CONTRIBUTION = { package: PACKAGE, descriptors: [REPORT_ACTIVE_DESCRIPTOR] }

    /**
     * Follow one shared configuration form.
     * @param {{ getSnapshot: Function, subscribe: Function }} form configuration form.
     * @returns {object} the current snapshot.
     */
    function useFormSnapshot(form) {
      const subscribe = React.useCallback(notify => form.subscribe(notify), [form])
      const snapshot = React.useCallback(() => form.getSnapshot(), [form])
      return React.useSyncExternalStore(subscribe, snapshot)
    }

    /**
     * Build the card rendered on the bundle's page.
     * @param {Function} t dictionary translate function.
     * @param {{ get: Function }} forms shared configuration forms.
     * @returns {Function} React component.
     */
    function createCard(t, forms) {
      return function NotificationSettingsCard(props) {
        // The slot also asks for a one-line summary; the switches belong to the
        // page view only.
        if (props.view === 'summary') return null
        const form = forms.get(ENTRY_ID)
        const snapshot = useFormSnapshot(form)
        const config = snapshot.value ?? null
        const [error, setError] = React.useState('')
        const [saving, setSaving] = React.useState('')
        const [minutes, setMinutes] = React.useState('')

        const storedMinutes = config && typeof config.repeatIntervalMinutes === 'number'
          ? config.repeatIntervalMinutes
          : undefined
        React.useEffect(() => {
          if (storedMinutes !== undefined) setMinutes(String(storedMinutes))
        }, [storedMinutes])

        const write = (key, value) => {
          if (!config || saving) return
          setSaving(key)
          setError('')
          form.set(key, value)
            .then((ok) => {
              if (!ok) setError(t('saveFailed'))
            })
            .catch(() => { setError(t('saveFailed')) })
            .finally(() => { setSaving('') })
        }

        const toggle = (key) => {
          if (!config || saving) return
          write(key, !config[key])
        }

        const renderRow = (key) => {
          const checked = Boolean(config && config[key])
          return h('div', { className: 'dwn-row', key },
            h('div', { className: 'dwn-text' },
              h('span', { className: 'dwn-label' }, t(key)),
              h('span', { className: 'dwn-desc' }, t(`${key}Hint`)),
            ),
            h('button', {
              type: 'button',
              role: 'switch',
              className: 'dwn-switch',
              'aria-checked': checked,
              'aria-label': `${t(key)}: ${checked ? t('on') : t('off')}`,
              disabled: !config || Boolean(saving),
              onClick: () => toggle(key),
            }, h('span', { className: 'dwn-thumb' })),
          )
        }

        const parsedMinutes = Number(minutes)
        const minutesValid = Number.isFinite(parsedMinutes) && parsedMinutes >= 1 && parsedMinutes <= 60
        const minutesDirty = Boolean(config) && minutesValid
          && Math.round(parsedMinutes) !== config.repeatIntervalMinutes

        // The interval is an explicit save: the slider does not write the config.
        const commitMinutes = () => {
          if (!config) return
          if (!minutesValid) {
            setMinutes(String(config.repeatIntervalMinutes ?? 5))
            return
          }
          const rounded = Math.min(60, Math.max(1, Math.round(parsedMinutes)))
          setMinutes(String(rounded))
          if (rounded !== config.repeatIntervalMinutes) {
            write('repeatIntervalMinutes', rounded)
          }
        }

        const intervalRow = config && config.repeatReminder
          ? h('div', { className: 'dwn-row', key: 'interval' },
              h('div', { className: 'dwn-text' },
                h('span', { className: 'dwn-label' }, t('interval')),
                h('span', { className: 'dwn-desc' }, t('intervalHint')),
              ),
              h('div', { className: 'dwn-intervalBox' },
                h('input', {
                  type: 'range',
                  className: 'dwn-range',
                  min: 1,
                  max: 60,
                  step: 1,
                  value: minutes || String(storedMinutes ?? 5),
                  'aria-label': t('interval'),
                  onChange: event => setMinutes(event.target.value),
                }),
                h('span', { className: 'dwn-unit' }, `${minutes || '1'} ${t('minutes')}`),
                h('button', {
                  type: 'button',
                  className: 'dwn-saveBtn',
                  disabled: !minutesDirty || Boolean(saving),
                  onClick: commitMinutes,
                }, t('save')),
              ),
            )
          : null

        let body
        if (config) {
          body = h(React.Fragment, null,
            FLAGS.map(renderRow),
            h('div', { className: 'dwn-sep', key: 'sep' }),
            ['updateCheck', 'repeatReminder'].map(renderRow),
            intervalRow,
          )
        } else if (snapshot.status === 'unavailable') {
          body = h('span', { className: 'dwn-hint' }, t('unavailable'))
        } else {
          body = h('span', { className: 'dwn-hint' }, t('loading'))
        }

        return h('section', { className: 'dwn-card' },
          h('style', null, styles),
          h('div', { className: 'dwn-head' },
            h('span', { className: 'dwn-title' }, t('title')),
            h('span', { className: 'dwn-hint' }, t('hint')),
          ),
          body,
          error ? h('div', { className: 'dwn-error' }, error) : null,
        )
      }
    }

    return {
      inject: ['slots', 'locale'],

      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'windows-notifications: dictionaries')
        const t = ctx.locale.bind(NS)

        // Settings ride the shared configuration form: the page owner and the
        // settings Remote namespace own validation, revisions, and persistence.
        ctx.inject(['configForms'], (scope) => {
          const Card = createCard(t, scope.configForms)
          scope.slots.inject('plugins.bundle.config', () => scope.slots.register({
            name: 'plugins.bundle.config',
            id: 'dsh-windows-notifications-config',
            key: 'dsh-windows-notifications',
            locale: NS,
            order: 10,
          }, Card))
        })

        // The Session this page shows is reported through the plugin's own
        // Remote method; a monitor that never mounts simply leaves focus
        // tracking off.
        const clientId = (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function')
          ? crypto.randomUUID()
          : `client-${Date.now()}-${Math.random().toString(16).slice(2)}`
        let activeSessionId = ''
        let reportActive = () => {}

        const setActiveSession = (id) => {
          const next = typeof id === 'string' ? id : ''
          if (next === activeSessionId) return
          activeSessionId = next
          reportActive()
        }

        const SessionReporter = (props) => {
          React.useEffect(() => {
            setActiveSession(props.sessionId)
            return () => setActiveSession('')
          }, [props.sessionId])
          return null
        }
        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'dsh-windows-notifications-session',
          order: 100,
        }, SessionReporter))

        ctx.inject(['remote'], (scope) => {
          if (typeof scope.remote?.$mount !== 'function') return
          // $mount owns its effect on this fiber; failure only disables focus
          // reporting and never affects notification delivery.
          Promise.resolve(scope.remote.$mount(REMOTE_CONTRIBUTION)).catch(() => {})
          scope.inject(['remote.windowsNotifications'], (namespace) => {
            const service = namespace.remote.windowsNotifications
            reportActive = () => {
              if (!activeSessionId) return
              const focused = typeof document !== 'undefined' && document.hasFocus()
              Promise.resolve(service.reportActive({
                clientId,
                sessionId: activeSessionId,
                focused,
              })).catch(() => {})
            }
            namespace.effect(() => {
              // Send on every change and as a heartbeat well inside the Host TTL.
              const timer = setInterval(reportActive, 3000)
              reportActive()
              const onFocusChange = () => reportActive()
              window.addEventListener('focus', onFocusChange)
              window.addEventListener('blur', onFocusChange)
              document.addEventListener('visibilitychange', onFocusChange)
              return () => {
                clearInterval(timer)
                window.removeEventListener('focus', onFocusChange)
                window.removeEventListener('blur', onFocusChange)
                document.removeEventListener('visibilitychange', onFocusChange)
                reportActive = () => {}
              }
            }, 'windows-notifications: active-session reporter')
          })
        })
      },
    }
  },
})
