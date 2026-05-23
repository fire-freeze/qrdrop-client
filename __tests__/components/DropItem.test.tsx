/**
 * Component tests for DropItem.tsx
 *
 * Verifies rendering for text drops, file drops, fallback avatars, sender name
 * display, timestamps, and download links.
 */
import React from 'react'
import { render, screen } from '@testing-library/react'
import DropItem from '@/app/components/session/DropItem'
import type { Drop } from '@/lib/sessionStore'

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------
const NOW = 1_700_000_000_000 // a fixed timestamp for deterministic time display

const textDrop: Drop = {
  id: 'td-1',
  kind: 'text',
  text: 'Hello, world!',
  senderName: 'Ghost Panther',
  createdAt: NOW,
}

const textDropNoName: Drop = {
  id: 'td-2',
  kind: 'text',
  text: 'Anonymous text',
  createdAt: NOW,
}

const fileDrop: Drop = {
  id: 'fd-1',
  kind: 'file',
  filename: 'document.pdf',
  mime: 'application/pdf',
  dataUrl: 'data:application/pdf;base64,abc',
  senderName: 'Neon Fox',
  createdAt: NOW,
}

const fileDropNoName: Drop = {
  id: 'fd-2',
  kind: 'file',
  filename: 'image.png',
  mime: 'image/png',
  dataUrl: 'data:image/png;base64,xyz',
  createdAt: NOW,
}

// ---------------------------------------------------------------------------
// Text drops
// ---------------------------------------------------------------------------
describe('DropItem — text drop', () => {
  it('renders the message text', () => {
    render(<DropItem drop={textDrop} isSelf={false} />)
    expect(screen.getByText('Hello, world!')).toBeInTheDocument()
  })

  it('renders the sender name when provided', () => {
    render(<DropItem drop={textDrop} isSelf={false} />)
    expect(screen.getByText('Ghost Panther')).toBeInTheDocument()
  })

  it('renders "TextDropper" fallback when senderName is absent', () => {
    render(<DropItem drop={textDropNoName} isSelf={false} />)
    expect(screen.getByText('TextDropper')).toBeInTheDocument()
  })

  it('renders initials in the avatar from a two-word name', () => {
    render(<DropItem drop={textDrop} isSelf={false} />)
    // "Ghost Panther" → "GP"
    expect(screen.getByText('GP')).toBeInTheDocument()
  })

  it('renders "T" avatar fallback when senderName is absent', () => {
    render(<DropItem drop={textDropNoName} isSelf={false} />)
    expect(screen.getByText('T')).toBeInTheDocument()
  })

  it('renders a time string', () => {
    render(<DropItem drop={textDrop} isSelf={false} />)
    const expected = new Date(NOW).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    expect(screen.getByText(expected)).toBeInTheDocument()
  })

  it('does not render a download link for text drops', () => {
    render(<DropItem drop={textDrop} isSelf={false} />)
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})

// ---------------------------------------------------------------------------
// File drops
// ---------------------------------------------------------------------------
describe('DropItem — file drop', () => {
  it('renders the filename', () => {
    render(<DropItem drop={fileDrop} isSelf={false} />)
    expect(screen.getByText('document.pdf')).toBeInTheDocument()
  })

  it('does NOT render the MIME type', () => {
    render(<DropItem drop={fileDrop} isSelf={false} />)
    expect(screen.queryByText('application/pdf')).not.toBeInTheDocument()
  })

  it('renders the sender name when provided', () => {
    render(<DropItem drop={fileDrop} isSelf={false} />)
    expect(screen.getByText('Neon Fox')).toBeInTheDocument()
  })

  it('renders "FileDropper" fallback when senderName is absent', () => {
    render(<DropItem drop={fileDropNoName} isSelf={false} />)
    expect(screen.getByText('FileDropper')).toBeInTheDocument()
  })

  it('renders "F" avatar fallback when senderName is absent', () => {
    render(<DropItem drop={fileDropNoName} isSelf={false} />)
    expect(screen.getByText('F')).toBeInTheDocument()
  })

  it('renders a download link pointing to the dataUrl', () => {
    render(<DropItem drop={fileDrop} isSelf={false} />)
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', 'data:application/pdf;base64,abc')
    expect(link).toHaveAttribute('download', 'document.pdf')
  })

  it('renders initials in the avatar from the sender name', () => {
    render(<DropItem drop={fileDrop} isSelf={false} />)
    // "Neon Fox" → "NF"
    expect(screen.getByText('NF')).toBeInTheDocument()
  })

  it('hides sender name and avatar when isSelf is true', () => {
    const { container } = render(<DropItem drop={fileDrop} isSelf={true} />)
    expect(screen.queryByText('Neon Fox')).not.toBeInTheDocument()
    expect(screen.queryByText('NF')).not.toBeInTheDocument()
    // It should still have the file bubble, but aligned differently
    expect(container.firstChild).toHaveClass('flex-row-reverse')
  })
})
