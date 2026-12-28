import { useEffect, useState } from 'react'
import { formatLetterTime, type Letter } from '../letterData'

function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="message-dialog__close" aria-label="关闭弹框" onClick={onClick}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
        <path d="m6 6 12 12M18 6 6 18" />
      </svg>
    </button>
  )
}

function MailMark() {
  return (
    <span className="message-dialog__mark" aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="8" width="22" height="16" rx="2.5" />
        <path d="m6.5 10 9.5 7 9.5-7" />
      </svg>
    </span>
  )
}

function useEscapeClose(onClose: () => void) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])
}

export function ComposeLetterDialog({
  furnitureName,
  onClose,
  onConfirm,
}: {
  furnitureName: string
  onClose: () => void
  onConfirm: (content: string) => void
}) {
  const [content, setContent] = useState('')
  const trimmedContent = content.trim()
  useEscapeClose(onClose)

  return (
    <div className="message-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="message-dialog" role="dialog" aria-modal="true" aria-labelledby="compose-letter-title">
        <CloseButton onClick={onClose} />
        <MailMark />
        <p className="message-dialog__eyebrow">留下留言</p>
        <h2 id="compose-letter-title">给「{furnitureName}」留句话</h2>
        <p className="message-dialog__description">
          确定后，家具上会出现一个信封。有人读完后，它会收进左侧的“留言”。
        </p>

        <label className="sr-only" htmlFor="letter-content">留言内容</label>
        <textarea
          id="letter-content"
          className="message-dialog__textarea"
          value={content}
          maxLength={300}
          autoFocus
          placeholder="写下你想对 TA 说的话…"
          onChange={(event) => setContent(event.target.value)}
        />
        <div className="message-dialog__count">{content.length} / 300</div>

        <div className="message-dialog__actions">
          <button type="button" className="message-button message-button--secondary" onClick={onClose}>取消</button>
          <button type="button" className="message-button message-button--primary" disabled={!trimmedContent} onClick={() => onConfirm(trimmedContent)}>确定</button>
        </div>
      </section>
    </div>
  )
}

export function ReadLetterDialog({
  letter,
  onClose,
  onCollect,
}: {
  letter: Letter
  onClose: () => void
  onCollect: () => void
}) {
  const isPending = letter.collectedAt === null
  useEscapeClose(onClose)

  return (
    <div className="message-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="message-dialog message-dialog--letter" role="dialog" aria-modal="true" aria-labelledby="read-letter-title">
        <CloseButton onClick={onClose} />
        <MailMark />
        <p className="message-dialog__eyebrow">{isPending ? '一封未读留言' : '来自留言信箱'}</p>
        <h2 id="read-letter-title">藏在「{letter.furnitureName}」里的话</h2>
        <p className="message-dialog__description">写于 {formatLetterTime(letter.createdAt)}</p>

        <div className="letter-paper">
          <p>{letter.content}</p>
        </div>

        <p className="message-dialog__note">
          {isPending
            ? '读完后，信封会从家具上消失，并收进左侧的“留言”。'
            : `已于 ${formatLetterTime(letter.collectedAt ?? letter.createdAt)} 收进留言。`}
        </p>

        <div className="message-dialog__actions">
          {isPending ? (
            <button type="button" className="message-button message-button--secondary" onClick={onClose}>稍后再读</button>
          ) : null}
          <button type="button" className="message-button message-button--primary" onClick={isPending ? onCollect : onClose}>
            {isPending ? '读完了，收进留言' : '关闭'}
          </button>
        </div>
      </section>
    </div>
  )
}
