import { useState } from 'react'
import DashboardShell from '../components/DashboardShell'
import ZoomableImageModal from '../components/ZoomableImageModal'
import { useAuth } from '../context/AuthContext'
import { vastuDiagrams } from '../lib/vastuDiagrams'
import { vastuLanguages, vastuPageIntro, vastuTopics, vastuVideos, type VastuLang, type VastuTopic } from '../data/vastuContent'

const galleryImages = vastuDiagrams.map((d) => ({ src: d.src, title: d.title }))

export default function VastuShastra() {
  const { user } = useAuth()
  const [lang, setLang] = useState<VastuLang>('en')
  const [viewerIndex, setViewerIndex] = useState<number | null>(null)

  const intro = vastuPageIntro[lang]

  function openDiagram(diagramId?: string) {
    if (!diagramId) return
    const idx = vastuDiagrams.findIndex((d) => d.id === diagramId)
    if (idx >= 0) setViewerIndex(idx)
  }

  return (
    <DashboardShell title={user?.role === 'staff' ? 'Staff' : 'Admin'}>
      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <CompassIcon />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Vastu Shastra Rules</h2>
            <p className="text-sm text-slate-500">A tutorial reference you can walk customers through.</p>
          </div>
        </div>

        <div className="flex overflow-hidden rounded-lg border border-slate-300">
          {vastuLanguages.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLang(l.code)}
              className={`px-3 py-1.5 text-sm font-medium transition ${
                lang === l.code ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {l.native}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-5">
        <h3 className="font-semibold text-amber-900">{intro.title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-amber-800">{intro.body}</p>
      </div>

      {/* Video tutorial */}
      <div className="mt-8">
        <h3 className="text-base font-semibold text-slate-900">Watch &amp; Learn</h3>
        <p className="text-sm text-slate-500">A short video in {vastuLanguages.find((l) => l.code === lang)?.native} — play it right here, or open it on YouTube.</p>
        <VideoCard key={lang} lang={lang} />
      </div>

      {/* Diagram gallery */}
      <div className="mt-8">
        <h3 className="text-base font-semibold text-slate-900">Reference Diagrams</h3>
        <p className="text-sm text-slate-500">Click any diagram to open it full-size — zoom in for detail.</p>
        <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {vastuDiagrams.map((d, i) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setViewerIndex(i)}
              className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="relative aspect-square overflow-hidden bg-slate-50">
                <img src={d.src} alt={d.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                <div className="absolute inset-0 flex items-center justify-center bg-slate-950/0 transition-colors group-hover:bg-slate-950/20">
                  <span className="scale-75 rounded-full bg-white/90 p-2 text-slate-800 opacity-0 shadow transition-all group-hover:scale-100 group-hover:opacity-100">
                    <ZoomIcon />
                  </span>
                </div>
              </div>
              <p className="truncate p-2.5 text-left text-xs font-medium text-slate-700">{d.title}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Topics */}
      <div className="mt-8 space-y-4">
        <h3 className="text-base font-semibold text-slate-900">Topics</h3>
        {vastuTopics.map((topic) => (
          <TopicCard key={topic.id} topic={topic} lang={lang} onOpenDiagram={() => openDiagram(topic.diagramId)} />
        ))}
      </div>

      <p className="mt-6 text-xs text-slate-400">
        Vastu Shastra reflects traditional Indian architectural beliefs passed down through generations. Use it to
        guide layout preferences alongside — never in place of — sound structural engineering and local building
        codes.
      </p>

      {viewerIndex !== null && (
        <ZoomableImageModal
          images={galleryImages}
          index={viewerIndex}
          onClose={() => setViewerIndex(null)}
          onNavigate={setViewerIndex}
        />
      )}
    </DashboardShell>
  )
}

function TopicCard({ topic, lang, onOpenDiagram }: { topic: VastuTopic; lang: VastuLang; onOpenDiagram: () => void }) {
  const diagram = topic.diagramId ? vastuDiagrams.find((d) => d.id === topic.diagramId) : undefined

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row">
      {diagram && (
        <button
          type="button"
          onClick={onOpenDiagram}
          className="group relative h-40 w-full shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 sm:h-auto sm:w-48"
        >
          <img src={diagram.src} alt={diagram.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/0 transition-colors group-hover:bg-slate-950/20">
            <span className="scale-75 rounded-full bg-white/90 p-1.5 text-slate-800 opacity-0 shadow transition-all group-hover:scale-100 group-hover:opacity-100">
              <ZoomIcon />
            </span>
          </div>
        </button>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-indigo-50 text-indigo-600">
            <TopicIcon name={topic.icon} />
          </span>
          <h4 className="font-semibold text-slate-900">{topic.title[lang]}</h4>
        </div>
        <ul className="mt-2.5 space-y-1.5">
          {topic.points[lang].map((point, i) => (
            <li key={i} className="flex gap-2 text-sm leading-relaxed text-slate-600">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-indigo-400" />
              {point}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function VideoCard({ lang }: { lang: VastuLang }) {
  const [playing, setPlaying] = useState(false)
  const video = vastuVideos.find((v) => v.lang === lang)
  if (!video) return null

  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm sm:max-w-xl">
      <div className="relative aspect-video bg-slate-900">
        {playing ? (
          <iframe
            src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full"
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="group relative h-full w-full" aria-label={`Play: ${video.title}`}>
            <img src={`https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`} alt={video.title} className="h-full w-full object-cover" />
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/30 transition-colors group-hover:bg-slate-950/40">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-red-600 shadow-lg transition-transform group-hover:scale-110">
                <PlayIcon />
              </span>
            </div>
          </button>
        )}
      </div>
      <div className="p-3">
        <p className="text-sm font-medium text-slate-800">{video.title}</p>
        <div className="mt-1 flex items-center justify-between">
          <p className="text-xs text-slate-400">{video.source} — not produced by this app</p>
          <a
            href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
            target="_blank"
            rel="noreferrer"
            className="shrink-0 text-xs font-medium text-indigo-600 hover:underline"
          >
            Watch on YouTube ↗
          </a>
        </div>
      </div>
    </div>
  )
}

function PlayIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5v14l11-7Z" />
    </svg>
  )
}

function TopicIcon({ name }: { name: VastuTopic['icon'] }) {
  const common = { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (name) {
    case 'compass':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12Z" />
        </svg>
      )
    case 'door':
      return (
        <svg {...common}>
          <path d="M3 21h18M6 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16" />
          <path d="M13 12h.01" />
        </svg>
      )
    case 'flame':
      return (
        <svg {...common}>
          <path d="M12 2s-5 5.5-5 10a5 5 0 0 0 10 0c0-1.5-1-3-2-4 0 1.5-1 2-1.5 2C14.5 7 14 4 12 2Z" />
        </svg>
      )
    case 'bed':
      return (
        <svg {...common}>
          <path d="M2 17v4M2 10h20v7H2zM2 10V7a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3M22 17v4" />
        </svg>
      )
    case 'droplet':
      return (
        <svg {...common}>
          <path d="M12 2s6 7 6 12a6 6 0 0 1-12 0c0-5 6-12 6-12Z" />
        </svg>
      )
    case 'stairs':
      return (
        <svg {...common}>
          <path d="M3 21h4v-4h4v-4h4V9h4V5" />
        </svg>
      )
    case 'grid':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
        </svg>
      )
    case 'map':
      return (
        <svg {...common}>
          <path d="m9 20-6 2V6l6-2 6 2 6-2v16l-6 2-6-2Zm0 0V4m6 18V6" />
        </svg>
      )
    case 'window':
      return (
        <svg {...common}>
          <rect x="4" y="3" width="16" height="18" rx="1" />
          <path d="M12 3v18M4 12h16" />
        </svg>
      )
    case 'layers':
      return (
        <svg {...common}>
          <path d="m12 3 9 5-9 5-9-5 9-5Z" />
          <path d="m3 13 9 5 9-5" />
        </svg>
      )
    case 'building':
      return (
        <svg {...common}>
          <rect x="4" y="2" width="16" height="20" rx="1" />
          <path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01" />
        </svg>
      )
    case 'sparkle':
    default:
      return (
        <svg {...common}>
          <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
          <path d="m18 6-2 2M8 16l-2 2M18 18l-2-2M8 8 6 6" />
          <circle cx="12" cy="12" r="2" />
        </svg>
      )
  }
}

function CompassIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12Z" />
    </svg>
  )
}

function ZoomIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3M11 8v6M8 11h6" />
    </svg>
  )
}
