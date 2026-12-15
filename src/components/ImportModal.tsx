import React, { useState } from 'react';
import { X, Copy, Check, Upload } from 'lucide-react';

interface ImportModalProps {
  open: boolean;
  onClose: () => void;
  currentFen: string;
  currentPgn: string;
  onImport: (input: string) => { ok: boolean; error?: string };
}

const SAMPLE_GAMES = [
  {
    label: 'Opera Game (Morphy 1858)',
    pgn: `[Event "Paris Opera"]
[White "Paul Morphy"]
[Black "Duke Karl / Count Isouard"]
1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0`,
  },
  {
    label: 'Immortal Game (1851)',
    pgn: `[Event "London"]
[White "Adolf Anderssen"]
[Black "Lionel Kieseritzky"]
1. e4 e5 2. f4 exf4 3. Bc4 Qh4+ 4. Kf1 b5 5. Bxb5 Nf6 6. Nf3 Qh6 7. d3 Nh5 8. Nh4 Qg5 9. Nf5 c6 10. g4 Nf6 11. Rg1 cxb5 12. h4 Qg6 13. h5 Qg5 14. Qf3 Ng8 15. Bxf4 Qf6 16. Nc3 Bc5 17. Nd5 Qxb2 18. Bd6 Bxg1 19. e5 Qxa1+ 20. Ke2 Na6 21. Nxg7+ Kd8 22. Qf6+ Nxf6 23. Be7# 1-0`,
  },
  {
    label: 'Tactical FEN Puzzle',
    pgn: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
  },
];

export const ImportModal: React.FC<ImportModalProps> = ({
  open,
  onClose,
  currentFen,
  currentPgn,
  onImport,
}) => {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<'fen' | 'pgn' | null>(null);

  const handleClose = () => {
    setError(null);
    onClose();
  };

  if (!open) return null;

  const handleLoad = () => {
    const trimmed = text.trim();
    if (!trimmed) {
      setError('Please paste a valid PGN game or FEN position string to load.');
      return;
    }
    const res = onImport(trimmed);
    if (!res.ok) {
      setError(res.error ?? 'Could not parse PGN or FEN.');
    } else {
      setError(null);
      setText('');
      onClose();
    }
  };

  const handleCopy = async (val: string, field: 'fen' | 'pgn') => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1600);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={handleClose}
    >
      <div
        className="bg-[#262421] border border-white/12 rounded-t-2xl sm:rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <h2 className="font-display text-lg font-bold text-white">Import &amp; Export PGN / FEN</h2>
          <button
            type="button"
            onClick={handleClose}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#a39f97] hover:text-white hover:bg-white/8 transition-colors"
            aria-label="Close import modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto thin-scrollbar">
          {/* Paste Input */}
          <div>
            <label
              htmlFor="pgn-fen-input"
              className="block text-xs font-semibold text-[#e5e2dc] mb-2"
            >
              Paste PGN or FEN
            </label>
            <textarea
              id="pgn-fen-input"
              rows={5}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Paste Chess.com / Lichess PGN or a FEN string here..."
              className="w-full rounded-xl bg-[#161512] border border-white/12 focus:border-[#00d4ff] focus:outline-none p-3 font-mono text-xs text-white placeholder:text-[#6f6b63] resize-none"
            />
            {error && (
              <p className="mt-1.5 text-xs font-medium text-[#ef4444]">{error}</p>
            )}
          </div>

          {/* Quick Sample Loaders */}
          <div>
            <span className="block text-xs font-medium text-[#9e9a92] mb-2">
              Load Famous Sample
            </span>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_GAMES.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => {
                    setText(sample.pgn);
                    setError(null);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-[#1b1a17] hover:bg-white/10 border border-white/10 text-[11px] font-medium text-[#d6d3cc] transition-colors touch-manipulation"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>

          {/* Current Game FEN & PGN Export */}
          <div className="pt-2 border-t border-white/10 space-y-2.5">
            <span className="block text-xs font-semibold text-[#e5e2dc]">
              Current Position &amp; Game
            </span>
            <div className="flex items-center gap-2 bg-[#161512] border border-white/8 rounded-lg px-3 py-2">
              <span className="font-mono text-[11px] text-[#a39f97] truncate flex-1">
                {currentFen}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(currentFen, 'fen')}
                className="px-2.5 py-1 rounded-md bg-[#262421] hover:bg-white/10 text-[11px] font-semibold text-white flex items-center gap-1 shrink-0"
              >
                {copiedField === 'fen' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#22c55e]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>FEN</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center gap-2 bg-[#161512] border border-white/8 rounded-lg px-3 py-2">
              <span className="font-mono text-[11px] text-[#a39f97] truncate flex-1">
                {currentPgn || '(No moves played yet)'}
              </span>
              <button
                type="button"
                disabled={!currentPgn}
                onClick={() => handleCopy(currentPgn, 'pgn')}
                className="px-2.5 py-1 rounded-md bg-[#262421] hover:bg-white/10 disabled:opacity-40 text-[11px] font-semibold text-white flex items-center gap-1 shrink-0"
              >
                {copiedField === 'pgn' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#22c55e]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>PGN</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-white/10 bg-[#1e1c19] flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-[#2c2925] hover:bg-[#38342f] text-xs font-semibold text-[#d6d3cc] transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleLoad}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#00d4ff] hover:bg-[#33ddff] text-xs font-bold text-[#0c1418] flex items-center justify-center gap-1.5 transition-colors touch-manipulation"
          >
            <Upload className="w-4 h-4" />
            <span>Load onto Board</span>
          </button>
        </div>
      </div>
    </div>
  );
};
