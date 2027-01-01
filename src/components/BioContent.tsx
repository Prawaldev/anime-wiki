import type { ReactNode } from 'react'

type Social = { label: string; mark: string }

const socialHosts: Record<string, Social> = {
  'instagram.com': { label: 'Instagram', mark: '◎' },
  'x.com': { label: 'X', mark: '𝕏' },
  'twitter.com': { label: 'Twitter', mark: '𝕏' },
  'youtube.com': { label: 'YouTube', mark: '▶' },
  'youtu.be': { label: 'YouTube', mark: '▶' },
  'tiktok.com': { label: 'TikTok', mark: '♪' },
  'facebook.com': { label: 'Facebook', mark: 'f' },
  'fb.com': { label: 'Facebook', mark: 'f' },
  'twitch.tv': { label: 'Twitch', mark: '▣' },
  'discord.com': { label: 'Discord', mark: '◉' },
  'discord.gg': { label: 'Discord', mark: '◉' },
  'threads.net': { label: 'Threads', mark: '@' },
  'bsky.app': { label: 'Bluesky', mark: '☁' },
  'linkedin.com': { label: 'LinkedIn', mark: 'in' },
  'patreon.com': { label: 'Patreon', mark: 'P' },
  'soundcloud.com': { label: 'SoundCloud', mark: '☁' },
  'spotify.com': { label: 'Spotify', mark: '◉' },
}

function socialFor(url: string): Social | null {
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '')
    return socialHosts[host] ?? Object.entries(socialHosts).find(([domain]) => host.endsWith(`.${domain}`))?.[1] ?? null
  } catch {
    return null
  }
}

function linkNode(url: string, key: string): ReactNode {
  const social = socialFor(url)
  if (social) {
    return <a key={key} className="bio-social-link" href={url} target="_blank" rel="noopener noreferrer" aria-label={social.label} title={social.label}><span aria-hidden="true">{social.mark}</span></a>
  }
  return <a key={key} href={url} target="_blank" rel="noopener noreferrer">{url}</a>
}

const urlPattern = /https?:\/\/[^\s<]+/gi

function renderText(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(urlPattern)) {
    const index = match.index ?? 0
    let url = match[0]
    const trailing = url.match(/[),.;!?]+$/)?.[0] ?? ''
    url = url.slice(0, url.length - trailing.length)
    if (index > last) nodes.push(text.slice(last, index))
    nodes.push(linkNode(url, `${keyPrefix}-${index}`))
    if (trailing) nodes.push(trailing)
    last = index + match[0].length
  }
  if (last < text.length) nodes.push(text.slice(last))
  return nodes
}

function renderNode(node: Node, key: string): ReactNode {
  if (node.nodeType === Node.TEXT_NODE) return renderText(node.textContent ?? '', key)
  if (!(node instanceof Element)) return null

  const children = Array.from(node.childNodes).map((child, index) => renderNode(child, `${key}-${index}`))
  switch (node.tagName.toLowerCase()) {
    case 'br': return <br key={key} />
    case 'i': case 'em': return <em key={key}>{children}</em>
    case 'b': case 'strong': return <strong key={key}>{children}</strong>
    case 'p': return <span key={key}>{children}<br /></span>
    case 'a': {
      const href = node.getAttribute('href') ?? ''
      const social = socialFor(href)
      if (social) return <a key={key} className="bio-social-link" href={href} target="_blank" rel="noopener noreferrer" aria-label={social.label} title={social.label}><span aria-hidden="true">{social.mark}</span></a>
      if (/^https?:\/\//i.test(href)) return <a key={key} href={href} target="_blank" rel="noopener noreferrer">{children}</a>
      return <>{children}</>
    }
    default: return <>{children}</>
  }
}

export default function BioContent({ description }: { description: string }) {
  const parsed = new DOMParser().parseFromString(description, 'text/html')
  return <>{Array.from(parsed.body.childNodes).map((node, index) => renderNode(node, `bio-${index}`))}</>
}
