// The data table in its own browser window (a second screen): the grid is
// rendered into the window with a portal, so it is the same live component, not
// a copy, and every edit there is an edit of the studio's data.
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import S from './ui.module.scss'
import { useT } from '../biochartist/i18n'

/** @returns {{open: boolean, openWindow: function, closeWindow: function, portal: function}} */
export function useTableWindow(title, onBlocked) {
  const [win, setWin] = useState(null) // { w, root }
  const ref = useRef(null)

  const closeWindow = useCallback(() => {
    const w = ref.current
    ref.current = null
    setWin(null)
    if (w && !w.closed) w.close()
  }, [])

  const openWindow = useCallback(() => {
    if (ref.current && !ref.current.closed) {
      ref.current.focus()
      return
    }
    const w = window.open('', 'biochartist-table', 'popup,width=1100,height=760')
    if (!w) {
      onBlocked && onBlocked()
      return
    }
    const d = w.document
    d.title = title
    d.documentElement.lang = document.documentElement.lang
    Array.from(document.documentElement.attributes).forEach((a) => d.documentElement.setAttribute(a.name, a.value))
    d.body.className = document.body.className
    d.body.style.margin = '0'
    // same look: the page's styles (CSS modules and tokens) are copied over
    document.querySelectorAll('style, link[rel="stylesheet"]').forEach((n) => {
      const c = d.importNode(n, true)
      if (n.tagName === 'LINK') c.href = n.href
      d.head.appendChild(c)
    })
    const root = d.createElement('div')
    d.body.appendChild(root)
    ref.current = w
    setWin({ w, root })
    // the user closes the window (or the studio is closed or reloaded)
    w.addEventListener('pagehide', () => {
      if (ref.current === w) {
        ref.current = null
        setWin(null)
      }
    })
  }, [title, onBlocked])

  useEffect(() => {
    const bye = () => ref.current && !ref.current.closed && ref.current.close()
    window.addEventListener('pagehide', bye)
    return () => {
      window.removeEventListener('pagehide', bye)
      bye()
    }
  }, [])

  const portal = (children) => (win ? createPortal(children, win.root) : null)
  return { open: !!win, openWindow, closeWindow, portal }
}

/** What the studio shows where the table was while it lives in its window. */
export function TableInWindow({ onBack, onFocus }) {
  const t = useT()
  return (
    <div className={S.tableAway}>
      <span>{t('tableEditor.inWindow')}</span>
      <button type="button" className={S.btnSm} onClick={onFocus}>
        {t('tableEditor.focus')}
      </button>
      <button type="button" className={S.btnSm} onClick={onBack}>
        {t('tableEditor.bring')}
      </button>
    </div>
  )
}
