'use client'

import { useEffect } from 'react'

export default function GlobalError({ error, reset, retry }) {
  useEffect(() => {
    console.error('Global error boundary caught an error:', error)
  }, [error])

  const handleRetry = typeof retry === 'function' ? retry : reset
  const referenceId =
    error && typeof error === 'object' && 'digest' in error && typeof error.digest === 'string'
      ? error.digest
      : null

  return (
    <html lang="en" className="dark">
      <body
        style={{
          margin: 0,
          minHeight: '100dvh',
          backgroundColor: '#050507',
          color: '#f4f4f5',
          fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
        }}
      >
        <main
          style={{
            width: '100%',
            maxWidth: '32rem',
            border: '1px solid rgba(255, 30, 45, 0.45)',
            background: 'linear-gradient(180deg, #12070a 0%, #09090d 100%)',
            borderRadius: '4px',
            padding: '32px 24px',
            textAlign: 'center',
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: '#ff5c66',
            }}
          >
            Venture X
          </p>
          <h1
            style={{
              margin: '12px 0 0',
              fontSize: '24px',
              fontWeight: 800,
              color: '#ffffff',
            }}
          >
            Something went wrong
          </h1>
          <p
            style={{
              margin: '12px auto 0',
              maxWidth: '26rem',
              fontSize: '14px',
              lineHeight: 1.6,
              color: '#d4d4d8',
            }}
          >
            A critical error prevented the page from loading. Please try again or return to the
            home page.
          </p>

          {referenceId && (
            <p
              style={{
                margin: '16px 0 0',
                fontSize: '12px',
                color: '#a1a1aa',
              }}
            >
              Reference ID: <span style={{ color: '#e4e4e7' }}>{referenceId}</span>
            </p>
          )}

          <div
            style={{
              marginTop: '28px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              justifyContent: 'center',
            }}
          >
            <button
              type="button"
              onClick={() => handleRetry?.()}
              style={{
                minHeight: '44px',
                padding: '10px 20px',
                cursor: 'pointer',
                borderRadius: '2px',
                border: '1px solid rgba(255, 30, 45, 0.7)',
                background: 'linear-gradient(90deg, #bd0717 0%, #6a040c 100%)',
                color: '#ffffff',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
              }}
            >
              Try again
            </button>
            <a
              href="/"
              style={{
                minHeight: '44px',
                padding: '10px 20px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
                borderRadius: '2px',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                background: 'rgba(255, 255, 255, 0.05)',
                color: '#f4f4f5',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
              }}
            >
              Back to home
            </a>
          </div>
        </main>
      </body>
    </html>
  )
}
