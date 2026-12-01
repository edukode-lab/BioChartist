// Icons of the home zones, drawn as SVG so they look the same on every system
// (text glyphs depend on the fonts installed)
import React from 'react'

const Icon = ({ children }) => (
  <svg
    width="26"
    height="26"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
)

export const PasteIcon = () => (
  <Icon>
    <rect x="5" y="4.5" width="14" height="17" rx="2.5" />
    <rect x="8.5" y="2.5" width="7" height="4" rx="1.2" />
    <path d="M8.5 12h7M8.5 16h5" />
  </Icon>
)

export const UploadIcon = () => (
  <Icon>
    <path d="M12 15V4M7.5 8.5L12 4l4.5 4.5" />
    <path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15" />
  </Icon>
)
