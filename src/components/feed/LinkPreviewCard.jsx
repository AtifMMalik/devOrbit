import React, { useState, useEffect } from 'react';
import mql from '@microlink/mql';
import { ExternalLink, Globe } from 'lucide-react';
import { Shimmer } from '../common/Shimmer';

const CACHE_KEY_PREFIX = 'devorbit_link_preview_';

function getSafeHostname(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function getCachedPreview(url) {
  try {
    const raw = localStorage.getItem(`${CACHE_KEY_PREFIX}${url}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // 24h cache TTL
    if (Date.now() - parsed.cachedAt < 24 * 60 * 60 * 1000) {
      return parsed.data;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function setCachedPreview(url, data) {
  try {
    localStorage.setItem(
      `${CACHE_KEY_PREFIX}${url}`,
      JSON.stringify({ cachedAt: Date.now(), data })
    );
  } catch {
    // ignore quota errors
  }
}

/**
 * WhatsApp-style rich link preview card powered by @microlink/mql
 * with localStorage caching and graceful offline/CORS fallback.
 */
export const LinkPreviewCard = ({ url, fallbackTitle, fallbackDescription }) => {
  const [meta, setMeta] = useState(() => (url ? getCachedPreview(url) : null));
  const [loading, setLoading] = useState(() => Boolean(url && !getCachedPreview(url)));
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!url) return;
    const cached = getCachedPreview(url);
    if (cached) {
      setMeta(cached);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setImgError(false);

    mql(url, {
      meta: true,
      retry: 1,
    })
      .then(({ status, data }) => {
        if (cancelled) return;
        if (status === 'success' && data) {
          const normalized = {
            title: data.title || fallbackTitle || getSafeHostname(url),
            description: data.description || fallbackDescription || '',
            image: data.image?.url || data.logo?.url || null,
            logo: data.logo?.url || null,
            publisher: data.publisher || getSafeHostname(url),
            url: data.url || url,
          };
          setMeta(normalized);
          setCachedPreview(url, normalized);
        } else {
          setMeta({
            title: fallbackTitle || getSafeHostname(url),
            description: fallbackDescription || '',
            image: null,
            logo: null,
            publisher: getSafeHostname(url),
            url,
          });
        }
      })
      .catch(() => {
        if (cancelled) return;
        setMeta({
          title: fallbackTitle || getSafeHostname(url),
          description: fallbackDescription || '',
          image: null,
          logo: null,
          publisher: getSafeHostname(url),
          url,
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [url, fallbackTitle, fallbackDescription]);

  if (!url) return null;

  const hostname = getSafeHostname(url);
  const faviconUrl = meta?.logo || `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=32`;

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-3)',
          padding: 'var(--space-2-5) var(--space-3)',
          backgroundColor: 'var(--bg-app)',
          border: '1px solid var(--border-subtle)',
          borderLeft: '3px solid var(--color-primary)',
          borderRadius: 'var(--radius-sm)',
        }}
      >
        <Shimmer width="72px" height="56px" borderRadius="var(--radius-xs)" />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Shimmer width="40%" height="11px" />
          <Shimmer width="80%" height="13px" />
          <Shimmer width="65%" height="11px" />
        </div>
      </div>
    );
  }

  const displayTitle = meta?.title || fallbackTitle || hostname;
  const displayDesc = meta?.description || fallbackDescription || '';
  const hasImage = Boolean(meta?.image && !imgError);

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="link-preview-card"
      style={{
        display: 'flex',
        alignItems: 'stretch',
        justifyContent: 'space-between',
        gap: 'var(--space-3)',
        backgroundColor: 'var(--bg-app)',
        border: '1px solid var(--border-default)',
        borderLeft: '3px solid var(--color-primary)',
        borderRadius: 'var(--radius-sm)',
        overflow: 'hidden',
        textDecoration: 'none',
        transition: 'border-color var(--transition-fast), background-color var(--transition-fast)',
      }}
    >
      {/* Left: Metadata */}
      <div
        style={{
          flex: 1,
          minWidth: 0,
          padding: 'var(--space-2-5) var(--space-3)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 3,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <img
            src={faviconUrl}
            alt=""
            width={14}
            height={14}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            style={{ borderRadius: 2, flexShrink: 0 }}
          />
          <span
            className="truncate"
            style={{
              fontSize: '11px',
              fontWeight: 'var(--font-weight-medium)',
              color: 'var(--text-muted)',
              textTransform: 'lowercase',
            }}
          >
            {meta?.publisher || hostname}
          </span>
          <ExternalLink size={10} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
        </div>

        <div
          style={{
            fontSize: 'var(--text-xs)',
            fontWeight: 'var(--font-weight-semibold)',
            color: 'var(--text-primary)',
            lineHeight: 1.35,
            display: '-webkit-box',
            WebkitLineClamp: 1,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {displayTitle}
        </div>

        {displayDesc && (
          <div
            style={{
              fontSize: '11px',
              color: 'var(--text-secondary)',
              lineHeight: 1.4,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {displayDesc}
          </div>
        )}

        <div
          className="truncate"
          style={{
            fontSize: '10px',
            color: 'var(--color-primary)',
            marginTop: 1,
            display: 'flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          <Globe size={10} style={{ flexShrink: 0 }} />
          <span className="truncate">{hostname}</span>
        </div>
      </div>

      {/* Right: Thumbnail Preview (WhatsApp-style) */}
      {hasImage && (
        <div
          style={{
            width: 112,
            minHeight: 78,
            maxHeight: 96,
            flexShrink: 0,
            backgroundColor: 'var(--bg-surface-active)',
            borderLeft: '1px solid var(--border-subtle)',
            overflow: 'hidden',
          }}
        >
          <img
            src={meta.image}
            alt={displayTitle}
            loading="lazy"
            onError={() => setImgError(true)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
        </div>
      )}
    </a>
  );
};
