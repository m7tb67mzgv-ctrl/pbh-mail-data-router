/**
 * NavLink & parseNavTags
 *
 * The Workspace Assistant agent embeds NAVIGATE[key] tags in its text output.
 * `parseNavTags` splits a response string on those tags and returns an array
 * of plain-text segments interleaved with NavLink button nodes.
 *
 * Tag syntax the agent uses:
 *   NAVIGATE[records]          → go to PHI › Intake Records
 *   NAVIGATE[docs]             → go to General › Documents
 *   NAVIGATE[analytics]        → go to PHI › Analytics
 *   etc.  (any key from NAV_DESTINATIONS)
 *
 * For resilience, the parser also does a best-effort scan of the raw text for
 * known phrase patterns (e.g. "PHI tab → Records") and auto-injects buttons
 * even when the agent omits the tag — so users always get clickable shortcuts.
 */

import { motion } from 'framer-motion';
import { ArrowRight, MapPin } from 'lucide-react';
import { useAppNavigate, NAV_DESTINATIONS } from '../context/NavigationContext';
import { cn } from '@/lib/utils';

// ── Navigate button ──────────────────────────────────────────────────────────

interface NavButtonProps {
  destKey: string;
  inline?: boolean;
}

export function NavButton({ destKey, inline = false }: NavButtonProps) {
  const { navigate, recordVisit } = useAppNavigate();
  const dest = NAV_DESTINATIONS[destKey.toLowerCase().trim()];
  if (!dest) return null;

  const handleClick = () => {
    recordVisit(destKey);
    navigate(dest.target);
  };

  if (inline) {
    return (
      <motion.button
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
        onClick={handleClick}
        title={dest.description}
        className={cn(
          'inline-flex items-center gap-1 mx-0.5 px-2 py-0.5 rounded-md',
          'text-xs font-semibold text-amber-300 bg-amber-500/15 border border-amber-500/30',
          'hover:bg-amber-500/25 hover:text-amber-200 hover:border-amber-400/50',
          'transition-all cursor-pointer align-middle'
        )}
      >
        <MapPin className="w-2.5 h-2.5 shrink-0" />
        {dest.label}
        <ArrowRight className="w-2.5 h-2.5 shrink-0" />
      </motion.button>
    );
  }

  return (
    <motion.button
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02, x: 2 }}
      whileTap={{ scale: 0.97 }}
      onClick={handleClick}
      className={cn(
        'flex items-center gap-2 px-3 py-2 rounded-xl w-full text-left mt-1',
        'bg-amber-500/10 border border-amber-500/25',
        'hover:bg-amber-500/20 hover:border-amber-400/50',
        'text-amber-300 hover:text-amber-200 transition-all group'
      )}
    >
      <div className="flex items-center justify-center w-6 h-6 rounded-lg bg-amber-500/20 shrink-0">
        <MapPin className="w-3 h-3 text-amber-400" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xs font-semibold leading-tight">Navigate → {dest.label}</div>
        <div className="text-[10px] text-amber-400/70 mt-0.5 leading-tight">{dest.description}</div>
      </div>
      <ArrowRight className="w-3.5 h-3.5 shrink-0 text-amber-500 group-hover:translate-x-0.5 transition-transform" />
    </motion.button>
  );
}

// ── Tag parser ───────────────────────────────────────────────────────────────

// Matches: NAVIGATE[some-key]  (case-insensitive)
const NAV_TAG_RE = /NAVIGATE\[([^\]]+)\]/gi;

// Phrase patterns → dest key (best-effort heuristic for when agent skips tags)
const PHRASE_MAP: Array<{ pattern: RegExp; key: string }> = [
  { pattern: /PHI\s*(?:tab)?\s*[→>]\s*Records/i,           key: 'records'   },
  { pattern: /PHI\s*(?:tab)?\s*[→>]\s*Analytics/i,         key: 'analytics' },
  { pattern: /PHI\s*(?:tab)?\s*[→>]\s*Team/i,              key: 'team'      },
  { pattern: /PHI\s*(?:tab)?\s*[→>]\s*Insurance/i,         key: 'availity'  },
  { pattern: /General\s*(?:tab)?\s*[→>]\s*Documents?/i,    key: 'docs'      },
  { pattern: /General\s*(?:tab)?\s*[→>]\s*Routing\s*Rules/i, key: 'flowchart'},
  { pattern: /General\s*(?:tab)?\s*[→>]\s*Smart\s*Routing/i, key: 'routing'  },
  { pattern: /General\s*(?:tab)?\s*[→>]\s*Workflows?/i,    key: 'workflows' },
  { pattern: /General\s*(?:tab)?\s*[→>]\s*Dashboard/i,     key: 'dashboard' },
  { pattern: /General\s*(?:tab)?\s*[→>]\s*Export/i,        key: 'export'    },
  { pattern: /General\s*(?:tab)?\s*[→>]\s*Settings/i,      key: 'settings'  },
  { pattern: /Intake\s*Records?\s*(?:panel|page|section)?/i,key: 'records'   },
  { pattern: /Document\s*Repositor/i,                       key: 'docs'      },
  { pattern: /Analytics\s*(?:dashboard|page)?/i,           key: 'analytics' },
  { pattern: /Availity\s*(?:portal|tab)?/i,                 key: 'availity'  },
  { pattern: /Team\s*(?:Directory|tab|panel)/i,             key: 'team'      },
  { pattern: /Routing\s*Rules\s*(?:page|panel|tab)?/i,      key: 'flowchart' },
  { pattern: /Smart\s*Routing\s*(?:page|panel|tab)?/i,      key: 'routing'   },
];

export type ParsedSegment =
  | { type: 'text'; value: string }
  | { type: 'nav';  key: string; inline: boolean };

/**
 * Parses agent text, replacing NAVIGATE[key] tags with nav segments.
 * Also does a secondary phrase scan on any remaining plain text to inject
 * inline buttons for common navigation references.
 */
export function parseNavTags(text: string): ParsedSegment[] {
  const segments: ParsedSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  // First pass: extract explicit NAVIGATE[key] tags
  NAV_TAG_RE.lastIndex = 0;
  while ((match = NAV_TAG_RE.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    segments.push({ type: 'nav', key: match[1].toLowerCase().trim(), inline: false });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    segments.push({ type: 'text', value: text.slice(lastIndex) });
  }

  // Second pass: scan each plain-text segment for known phrases → inline buttons
  const enriched: ParsedSegment[] = [];
  for (const seg of segments) {
    if (seg.type !== 'text') {
      enriched.push(seg);
      continue;
    }

    // Find all phrase matches in this text segment, deduped by key
    const found: Array<{ index: number; length: number; key: string }> = [];
    const seen = new Set<string>();

    for (const { pattern, key } of PHRASE_MAP) {
      if (seen.has(key)) continue;
      // Only inject if dest exists
      if (!NAV_DESTINATIONS[key]) continue;
      const pm = pattern.exec(seg.value);
      if (pm) {
        found.push({ index: pm.index, length: pm[0].length, key });
        seen.add(key);
      }
    }

    if (found.length === 0) {
      enriched.push(seg);
      continue;
    }

    // Sort by position so we splice in order
    found.sort((a, b) => a.index - b.index);

    let cursor = 0;
    for (const { index, length, key } of found) {
      if (index > cursor) {
        enriched.push({ type: 'text', value: seg.value.slice(cursor, index) });
      }
      enriched.push({ type: 'nav', key, inline: true });
      cursor = index + length;
    }
    if (cursor < seg.value.length) {
      enriched.push({ type: 'text', value: seg.value.slice(cursor) });
    }
  }

  return enriched;
}

// ── Rendered response with nav buttons ───────────────────────────────────────

interface NavAwareResponseProps {
  text: string;
}

/**
 * Renders an agent response string with inline and block NavButtons injected.
 */
export function NavAwareResponse({ text }: NavAwareResponseProps) {
  const segments = parseNavTags(text);

  // Collect block nav buttons to render after the text block
  const inlineKeys: string[] = [];
  const blockKeys: string[] = [];
  for (const seg of segments) {
    if (seg.type === 'nav') {
      if (seg.inline) inlineKeys.push(seg.key);
      else blockKeys.push(seg.key);
    }
  }

  // Render inline segments as a single prose block, inserting inline pills
  // Block NAVIGATE[] tags are rendered as full-width cards below the text
  return (
    <div className="space-y-2">
      {/* Prose with inline pills */}
      <div className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
        {segments.map((seg, i) => {
          if (seg.type === 'text') {
            return <span key={i}>{seg.value}</span>;
          }
          if (seg.type === 'nav' && seg.inline) {
            return <NavButton key={i} destKey={seg.key} inline />;
          }
          // Block nav tags are rendered separately below
          return null;
        })}
      </div>

      {/* Block navigate cards (from explicit NAVIGATE[key] tags) */}
      {blockKeys.length > 0 && (
        <div className="flex flex-col gap-1.5 pt-1">
          {blockKeys.map((key, i) => (
            <NavButton key={`block-${i}-${key}`} destKey={key} inline={false} />
          ))}
        </div>
      )}
    </div>
  );
}
