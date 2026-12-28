import { useState } from 'react'
import {
  FURNITURE_CATEGORIES,
  FURNITURE_ITEMS,
  type FurnitureFilter,
  type FurnitureIconType,
  type FurnitureId,
  type PlacedFurniture,
} from '../furnitureData'
import { formatLetterTime, type Letter } from '../letterData'

type SectionId = 'space' | 'furniture' | 'messages'

type IconProps = {
  className?: string
}

type SidebarProps = {
  placedFurniture: PlacedFurniture[]
  collectedLetters: Letter[]
  onAddFurniture: (id: FurnitureId) => void
  onClearFurniture: () => void
  onOpenLetter: (letterId: string) => void
}

function HouseCubeIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 8.2 12 4l8 4.2v7.6L12 20l-8-4.2Z" />
      <path d="m4 8.2 8 4.2 8-4.2M12 12.4V20" />
    </svg>
  )
}

function SofaIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6.2 11V8.6A2.6 2.6 0 0 1 8.8 6h6.4a2.6 2.6 0 0 1 2.6 2.6V11" />
      <path d="M5.4 10.5a2.1 2.1 0 0 0-2.1 2.1v3.9h17.4v-3.9a2.1 2.1 0 0 0-2.1-2.1 2.1 2.1 0 0 0-2.1 2.1v.9H7.5v-.9a2.1 2.1 0 0 0-2.1-2.1Z" />
      <path d="M6.2 16.5v1.3M17.8 16.5v1.3" />
    </svg>
  )
}

function MailIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.2" />
      <path d="m5 7.2 7 5.1 7-5.1" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  )
}

function ClearIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4.5 7h15M9.5 7V4.8h5V7M7 7l.8 12.2h8.4L17 7M10 10.5v5M14 10.5v5" />
    </svg>
  )
}

function FurnitureIcon({ type }: { type: FurnitureIconType }) {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }

  return (
    <svg viewBox="0 0 32 32" {...common}>
      {type === 'sofa' ? (
        <>
          <path d="M7.5 14v-3.5A2.5 2.5 0 0 1 10 8h12a2.5 2.5 0 0 1 2.5 2.5V14" />
          <path d="M7 13.5a2.5 2.5 0 0 0-2.5 2.5v5h23v-5a2.5 2.5 0 0 0-5 0v1h-13v-1a2.5 2.5 0 0 0-2.5-2.5Z" />
          <path d="M8 21v2M24 21v2" />
        </>
      ) : null}
      {type === 'chair' ? (
        <>
          <path d="M10 7.5h12v9.5H10z" />
          <path d="M8.5 17h15M10.5 17v8M21.5 17v8M9 22.5h14" />
        </>
      ) : null}
      {type === 'table' ? (
        <>
          <path d="M5 12h22" />
          <path d="M8.5 12v12M23.5 12v12M8.5 17.5h15" />
        </>
      ) : null}
      {type === 'shelf' ? (
        <>
          <rect x="7" y="5" width="18" height="22" rx="1.5" />
          <path d="M7 12h18M7 19h18M13 8v4M20 15v4" />
        </>
      ) : null}
      {type === 'cabinet' ? (
        <>
          <rect x="6.5" y="8" width="19" height="17" rx="2" />
          <path d="M16 8v17M13.8 16h.2M18 16h.2M9 25v2M23 25v2" />
        </>
      ) : null}
      {type === 'lamp' ? (
        <>
          <path d="M10 13.5h12l3.2 9H6.8z" />
          <path d="M16 13.5v13.2M11 27h10" />
        </>
      ) : null}
      {type === 'rug' ? (
        <>
          <rect x="5.5" y="9" width="21" height="14" rx="3" />
          <rect x="10" y="12.5" width="12" height="7" rx="1.5" />
        </>
      ) : null}
    </svg>
  )
}

function getInitialSection(): SectionId {
  if (
    typeof window !== 'undefined' &&
    window.matchMedia('(max-width: 640px)').matches
  ) {
    return 'space'
  }

  return 'furniture'
}

export function Sidebar({
  placedFurniture,
  collectedLetters,
  onAddFurniture,
  onClearFurniture,
  onOpenLetter,
}: SidebarProps) {
  const [activeSection, setActiveSection] =
    useState<SectionId>(getInitialSection)
  const [category, setCategory] = useState<FurnitureFilter>('all')

  const visibleFurniture = FURNITURE_ITEMS.filter((item) => {
    return category === 'all' || item.category === category
  })

  const placedCounts = placedFurniture.reduce<
    Partial<Record<FurnitureId, number>>
  >((counts, instance) => {
    counts[instance.furnitureId] = (counts[instance.furnitureId] ?? 0) + 1
    return counts
  }, {})

  return (
    <aside
      className={`sidebar sidebar--${activeSection}`}
      aria-label="侧边导航"
    >
      <a className="brand" href="/" aria-label="Cozy Ehome 首页">
        <span className="brand__mark" aria-hidden="true">
          <HouseCubeIcon className="brand__icon" />
        </span>
        <span className="brand__text">
          <strong className="brand__name">Cozy Ehome</strong>
          <span className="brand__tagline">一起构想未来的家</span>
        </span>
      </a>

      <div className="sidebar-tabs" role="group" aria-label="工作区切换">
        <button
          type="button"
          className={`sidebar-tab${
            activeSection === 'space' ? ' sidebar-tab--active' : ''
          }`}
          aria-pressed={activeSection === 'space'}
          title="空间"
          onClick={() => setActiveSection('space')}
        >
          <HouseCubeIcon className="sidebar-tab__icon" />
          <span className="sidebar-tab__text">空间</span>
        </button>
        <button
          type="button"
          className={`sidebar-tab${
            activeSection === 'furniture' ? ' sidebar-tab--active' : ''
          }`}
          aria-pressed={activeSection === 'furniture'}
          title="家具"
          onClick={() => setActiveSection('furniture')}
        >
          <SofaIcon className="sidebar-tab__icon" />
          <span className="sidebar-tab__text">家具</span>
          {placedFurniture.length > 0 ? (
            <span className="sidebar-tab__count">{placedFurniture.length}</span>
          ) : null}
        </button>
        <button
          type="button"
          className={`sidebar-tab${activeSection === 'messages' ? ' sidebar-tab--active' : ''}`}
          aria-pressed={activeSection === 'messages'}
          title="留言"
          onClick={() => setActiveSection('messages')}
        >
          <MailIcon className="sidebar-tab__icon" />
          <span className="sidebar-tab__text">留言</span>
          {collectedLetters.length > 0 ? (
            <span className="sidebar-tab__count">{collectedLetters.length}</span>
          ) : null}
        </button>
      </div>

      <div className="sidebar__content">
        {activeSection === 'space' ? (
          <div className="space-panel">
            <p className="panel-eyebrow">空间信息</p>
            <h2>一个完整的方形空间</h2>
            <p className="panel-description">
              暂时不划分房间，用来自由尝试不同的家具组合。
            </p>

            <dl className="space-specs">
              <div>
                <dt>空间尺寸</dt>
                <dd>7.2 × 7.2 m</dd>
              </div>
              <div>
                <dt>层高</dt>
                <dd>3.0 m</dd>
              </div>
              <div>
                <dt>已放家具</dt>
                <dd>{placedFurniture.length} 件</dd>
              </div>
            </dl>

            <button
              type="button"
              className="panel-primary"
              onClick={() => setActiveSection('furniture')}
            >
              <SofaIcon className="panel-primary__icon" />
              打开家具库
            </button>
          </div>
        ) : activeSection === 'furniture' ? (
          <div className="furniture-panel">
            <div className="panel-heading">
              <div>
                <p className="panel-eyebrow">家具库</p>
                <h2>选择家具</h2>
              </div>
              <div className="panel-heading__actions">
                <span className="panel-count">{placedFurniture.length} 件</span>
                <button
                  type="button"
                  className="panel-close"
                  aria-label="关闭家具面板"
                  onClick={() => setActiveSection('space')}
                >
                  <CloseIcon />
                </button>
              </div>
            </div>

            <p className="panel-description">
              点击卡片添加家具，可重复添加多件。
            </p>

            <div className="category-list" role="group" aria-label="家具分类">
              {FURNITURE_CATEGORIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`category-button${
                    category === item.id ? ' category-button--active' : ''
                  }`}
                  aria-pressed={category === item.id}
                  onClick={() => setCategory(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <ul className="furniture-list">
              {visibleFurniture.map((item) => {
                const quantity = placedCounts[item.id] ?? 0

                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`furniture-card${
                        quantity > 0 ? ' furniture-card--used' : ''
                      }`}
                      aria-label={`添加一件${item.name}，当前已有 ${quantity} 件`}
                      onClick={() => onAddFurniture(item.id)}
                    >
                      <span className="furniture-card__visual" aria-hidden="true">
                        <FurnitureIcon type={item.icon} />
                        {quantity > 0 ? (
                          <span className="furniture-card__quantity">
                            ×{quantity}
                          </span>
                        ) : null}
                      </span>
                      <span className="furniture-card__content">
                        <span className="furniture-card__top">
                          <strong>{item.name}</strong>
                          <span>{item.dimensions}</span>
                        </span>
                        <span className="furniture-card__description">
                          {item.description}
                        </span>
                      </span>
                      <span className="furniture-card__action" aria-hidden="true">
                        <PlusIcon />
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>

            {placedFurniture.length > 0 ? (
              <button
                type="button"
                className="clear-furniture"
                onClick={onClearFurniture}
              >
                <ClearIcon />
                清空已放入的 {placedFurniture.length} 件家具
              </button>
            ) : (
              <p className="furniture-empty">还没有放入家具</p>
            )}
          </div>
        ) : (
          <div className="messages-panel">
            <div className="panel-heading">
              <div>
                <p className="panel-eyebrow">留言信箱</p>
                <h2>收好的留言</h2>
              </div>
              <div className="panel-heading__actions">
                <span className="panel-count">{collectedLetters.length} 封</span>
                <button
                  type="button"
                  className="panel-close"
                  aria-label="关闭留言面板"
                  onClick={() => setActiveSection('space')}
                >
                  <CloseIcon />
                </button>
              </div>
            </div>

            <p className="panel-description">
              读过的留言会收在这里，随时可以重新打开。
            </p>

            {collectedLetters.length === 0 ? (
              <div className="messages-empty">
                <span className="messages-empty__icon" aria-hidden="true">
                  <MailIcon />
                </span>
                <strong>还没有收好的留言</strong>
                <p>在座椅、桌几或收纳家具上留下的话，读完后会出现在这里。</p>
              </div>
            ) : (
              <ul className="letter-list">
                {collectedLetters.map((letter) => (
                  <li key={letter.id}>
                    <button
                      type="button"
                      className="letter-card"
                      aria-label={`重新阅读来自${letter.furnitureName}的留言`}
                      onClick={() => onOpenLetter(letter.id)}
                    >
                      <span className="letter-card__icon" aria-hidden="true">
                        <MailIcon />
                      </span>
                      <span className="letter-card__content">
                        <span className="letter-card__top">
                          <strong>{letter.furnitureName}</strong>
                          <span>{formatLetterTime(letter.collectedAt ?? letter.createdAt)}</span>
                        </span>
                        <span className="letter-card__preview">{letter.content}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="sidebar__footer">
        <p className="sidebar__version">轻量 3D · v0.6</p>
      </div>
    </aside>
  )
}
