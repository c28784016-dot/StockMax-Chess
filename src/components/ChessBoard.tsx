import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type PieceColor, type PieceType, type PromotionPieceType, type Square } from 'chess.js';
import {
  CLASSIFICATION_META,
  type BestArrow,
  type BoardTheme,
  type MoveClassification,
} from '../types/chessApp';
import { ChessPiece, usePieceStyle } from './ChessPieces';

interface ChessBoardProps {
  fen: string;
  theme: BoardTheme;
  flipped: boolean;
  interactive: boolean;
  allowedColor?: PieceColor | 'both';
  lastMove?: { from: Square; to: Square } | null;
  lastMoveClassification?: MoveClassification | null;
  bestArrow?: BestArrow | null;
  hintSquares?: { from: Square; to: Square } | null;
  onBestArrowClick?: () => void;
  onMoveAttempt: (from: Square, to: Square, promotion?: PromotionPieceType) => boolean;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;

function squareToPercentCoords(sq: Square, flipped: boolean): { x: number; y: number } {
  const fileIdx = FILES.indexOf(sq[0] as (typeof FILES)[number]);
  const rankIdx = RANKS.indexOf(sq[1] as (typeof RANKS)[number]);
  const col = flipped ? 7 - fileIdx : fileIdx;
  const row = flipped ? 7 - rankIdx : rankIdx;
  return { x: (col + 0.5) * 12.5, y: (row + 0.5) * 12.5 };
}

export const ChessBoard: React.FC<ChessBoardProps> = ({
  fen,
  theme,
  flipped,
  interactive,
  allowedColor = 'both',
  lastMove,
  lastMoveClassification,
  bestArrow,
  hintSquares,
  onBestArrowClick,
  onMoveAttempt,
}) => {
  const pieceStyle = usePieceStyle();
  const squarePaddingClass = pieceStyle === 'modern3d' ? 'p-0' : 'p-[4.5%]';
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: Square;
    to: Square;
    color: PieceColor;
  } | null>(null);

  const [dragState, setDragState] = useState<{
    from: Square;
    piece: { type: PieceType; color: PieceColor };
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);

  const chess = useMemo(() => new Chess(fen), [fen]);
  const boardMatrix = useMemo(() => chess.board(), [chess]);
  const turn = chess.turn();
  const inCheck = chess.in_check();

  // Compute legal destinations for currently selected/dragged square
  const legalTargetsMap = useMemo(() => {
    const activeSq = dragState?.from ?? selectedSquare;
    const map = new Map<Square, { isCapture: boolean; isPromotion: boolean }>();
    if (!activeSq || !interactive) return map;

    const moves = chess.moves({ verbose: true, square: activeSq });
    for (const m of moves) {
      map.set(m.to, {
        isCapture: Boolean(m.captured || m.flags.includes('e')),
        isPromotion: Boolean(m.promotion),
      });
    }
    return map;
  }, [chess, dragState?.from, interactive, selectedSquare]);

  // Clear selection if FEN changed
  useEffect(() => {
    setSelectedSquare(null);
    setPendingPromotion(null);
  }, [fen]);

  const canControlPiece = useCallback(
    (pieceColor: PieceColor): boolean => {
      if (!interactive) return false;
      if (pieceColor !== turn) return false;
      if (allowedColor === 'both') return true;
      return pieceColor === allowedColor;
    },
    [allowedColor, interactive, turn]
  );

  const executeOrPromote = useCallback(
    (from: Square, to: Square): boolean => {
      const piece = chess.get(from);
      if (!piece) return false;

      const legalMoves = chess.moves({ verbose: true, square: from });
      const matching = legalMoves.filter((m) => m.to === to);
      if (matching.length === 0) return false;

      if (matching.some((m) => m.promotion)) {
        setPendingPromotion({ from, to, color: piece.color });
        setSelectedSquare(null);
        return true;
      }

      const ok = onMoveAttempt(from, to);
      if (ok) setSelectedSquare(null);
      return ok;
    },
    [chess, onMoveAttempt]
  );

  const getSquareFromPointer = useCallback(
    (clientX: number, clientY: number): Square | null => {
      const el = boardRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        return null;
      }
      const col = Math.floor(((clientX - rect.left) / rect.width) * 8);
      const row = Math.floor(((clientY - rect.top) / rect.height) * 8);
      const fileIdx = flipped ? 7 - col : col;
      const rankIdx = flipped ? 7 - row : row;
      if (fileIdx < 0 || fileIdx > 7 || rankIdx < 0 || rankIdx > 7) return null;
      return `${FILES[fileIdx]}${RANKS[rankIdx]}` as Square;
    },
    [flipped]
  );

  const handleSquarePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    sq: Square
  ) => {
    if (!interactive || pendingPromotion) return;

    // If user clicks a legal destination while a piece is already selected
    if (selectedSquare && selectedSquare !== sq && legalTargetsMap.has(sq)) {
      e.preventDefault();
      executeOrPromote(selectedSquare, sq);
      return;
    }

    const piece = chess.get(sq);
    if (piece && canControlPiece(piece.color)) {
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragState({
        from: sq,
        piece,
        x: e.clientX,
        y: e.clientY,
        moved: false,
      });
    } else {
      setSelectedSquare(null);
    }
  };

  const handleSquarePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState) return;
    const dx = Math.abs(e.clientX - dragState.x);
    const dy = Math.abs(e.clientY - dragState.y);
    setDragState((prev) =>
      prev
        ? {
            ...prev,
            x: e.clientX,
            y: e.clientY,
            moved: prev.moved || dx > 5 || dy > 5,
          }
        : null
    );
  };

  const handleSquarePointerUp = (
    e: React.PointerEvent<HTMLButtonElement>,
    sq: Square
  ) => {
    if (!dragState) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const targetSq = getSquareFromPointer(e.clientX, e.clientY);

    if (dragState.moved && targetSq && targetSq !== dragState.from) {
      const moved = executeOrPromote(dragState.from, targetSq);
      if (!moved) {
        setSelectedSquare(null);
      }
    } else {
      // Tap behavior: toggle selection on same square or select new square
      setSelectedSquare((prev) => (prev === sq ? null : sq));
    }

    setDragState(null);
  };

  const displayRows = flipped ? [...RANKS].reverse() : RANKS;
  const displayCols = flipped ? [...FILES].reverse() : FILES;

  const badgeMeta =
    lastMove && lastMoveClassification ? CLASSIFICATION_META[lastMoveClassification] : null;

  return (
    <div className="relative w-full aspect-square select-none rounded-none sm:rounded-[3px] overflow-hidden border-y sm:border border-white/10">
      <div
        ref={boardRef}
        className="grid grid-cols-8 grid-rows-8 w-full h-full touch-none"
        role="grid"
        aria-label="Chessboard"
      >
        {displayRows.map((rank, rVisIdx) =>
          displayCols.map((file, cVisIdx) => {
            const sq = `${file}${rank}` as Square;
            const fileIdx = FILES.indexOf(file);
            const rankIdx = RANKS.indexOf(rank);
            const isLight = (fileIdx + rankIdx) % 2 === 0;

            const piece = boardMatrix[rankIdx]?.[fileIdx] ?? null;
            const isSelected = selectedSquare === sq;
            const isLastFrom = lastMove?.from === sq;
            const isLastTo = lastMove?.to === sq;
            const legalTarget = legalTargetsMap.get(sq);
            const isKingInCheck = inCheck && piece?.type === 'k' && piece.color === turn;
            const isBeingDragged = dragState?.moved && dragState.from === sq;

            const hintFrom = hintSquares?.from ?? (bestArrow?.variant === 'hint' ? bestArrow.from : null);
            const hintTo = hintSquares?.to ?? (bestArrow?.variant === 'hint' ? bestArrow.to : null);
            const isHintFrom = hintFrom === sq;
            const isHintTo = hintTo === sq;

            let bg = isLight ? theme.light : theme.dark;
            if (isLastFrom || isLastTo || isSelected) {
              bg = isLight ? theme.highlightLight : theme.highlightDark;
            }

            const showRankLabel = cVisIdx === 0;
            const showFileLabel = rVisIdx === 7;
            const coordColor = isLight ? theme.coordLight : theme.coordDark;

            return (
              <button
                key={sq}
                type="button"
                onPointerDown={(e) => handleSquarePointerDown(e, sq)}
                onPointerMove={handleSquarePointerMove}
                onPointerUp={(e) => handleSquarePointerUp(e, sq)}
                onPointerCancel={() => setDragState(null)}
                style={{ backgroundColor: bg }}
                className={`relative overflow-hidden flex items-center justify-center w-full h-full ${squarePaddingClass} select-none focus:outline-none touch-manipulation`}
                aria-label={`Square ${sq}${piece ? ` ${piece.color === 'w' ? 'White' : 'Black'} ${piece.type}` : ''}`}
              >
                {/* King in check crisp flat alert */}
                {isKingInCheck && (
                  <span
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(239,68,68,0.85) 0%, rgba(239,68,68,0.4) 55%, rgba(239,68,68,0) 78%)',
                    }}
                  />
                )}

                {/* Hint source square highlight & active piece beacon */}
                {isHintFrom && (
                  <>
                    <span className="pointer-events-none absolute inset-0 z-15 bg-[#00d4ff]/22 ring-2 sm:ring-[2.5px] ring-inset ring-[#00d4ff]/90 shadow-[inset_0_0_12px_rgba(0,212,255,0.35)]" />
                    <span className="pointer-events-none absolute top-1 left-1 z-25 w-2 h-2 rounded-full bg-[#00d4ff] shadow-[0_0_6px_#00d4ff]" />
                  </>
                )}

                {/* Hint target square highlight & destination beacon */}
                {isHintTo && (
                  <>
                    <span className="pointer-events-none absolute inset-0 z-15 bg-[#00d4ff]/18 ring-2 sm:ring-[2.5px] ring-dashed ring-inset ring-[#00d4ff]/80" />
                    {!piece && (
                      <span className="pointer-events-none absolute z-20 w-[24%] h-[24%] rounded-full bg-[#00d4ff]/35 ring-1.5 ring-[#00d4ff]/70" />
                    )}
                  </>
                )}

                {/* Rank coordinate (left edge) */}
                {showRankLabel && (
                  <span
                    style={{ color: coordColor }}
                    className="pointer-events-none absolute top-[2px] left-[3px] z-20 font-mono text-[9px] sm:text-[10px] font-bold leading-none opacity-85"
                  >
                    {rank}
                  </span>
                )}

                {/* File coordinate (bottom edge) */}
                {showFileLabel && (
                  <span
                    style={{ color: coordColor }}
                    className="pointer-events-none absolute bottom-[2px] right-[3px] z-20 font-mono text-[9px] sm:text-[10px] font-bold leading-none opacity-85"
                  >
                    {file}
                  </span>
                )}

                {/* Chess Piece */}
                {piece && !isBeingDragged && (
                  <div className="relative z-10 w-full h-full flex items-center justify-center pointer-events-none">
                    <ChessPiece type={piece.type} color={piece.color} />
                  </div>
                )}

                {/* Legal move dot (empty square) or ring (capture) */}
                {legalTarget && !legalTarget.isCapture && (
                  <span className="pointer-events-none absolute z-20 w-[28%] h-[28%] rounded-full bg-black/22" />
                )}
                {legalTarget && legalTarget.isCapture && (
                  <span className="pointer-events-none absolute z-20 inset-[6%] rounded-full border-[4px] sm:border-[5px] border-black/24" />
                )}

                {/* Move classification badge on top-right corner of destination square */}
                {isLastTo && badgeMeta && (
                  <span
                    title={badgeMeta.label}
                    style={{ backgroundColor: badgeMeta.color }}
                    className={`pointer-events-none absolute top-0.5 right-0.5 z-30 min-w-[18px] h-[18px] sm:min-w-[20px] sm:h-[20px] px-1 rounded-full flex items-center justify-center font-mono text-[10px] sm:text-[11px] font-extrabold border border-[#161512] ${
                      badgeMeta.key === 'great' || badgeMeta.key === 'blunder'
                        ? 'text-white'
                        : 'text-[#111]'
                    }`}
                  >
                    {badgeMeta.symbol}
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>

      {/* Best Move SVG Arrow Overlay (Bounded 0..100 viewBox, no SVG focus ring) */}
      {bestArrow && (
        <svg
          viewBox="0 0 100 100"
          className="pointer-events-none absolute inset-0 w-full h-full max-w-full max-h-full overflow-hidden select-none outline-none focus:outline-none"
          style={{
            zIndex: 25,
            outline: 'none',
            WebkitTapHighlightColor: 'transparent',
          }}
          aria-hidden={!onBestArrowClick}
        >
          {(() => {
            const start = squareToPercentCoords(bestArrow.from, flipped);
            const end = squareToPercentCoords(bestArrow.to, flipped);
            const dx = end.x - start.x;
            const dy = end.y - start.y;
            const roundDx = Math.round(dx / 12.5);
            const roundDy = Math.round(dy / 12.5);
            const isKnight =
              (Math.abs(roundDx) === 1 && Math.abs(roundDy) === 2) ||
              (Math.abs(roundDx) === 2 && Math.abs(roundDy) === 1);

            let pathD = '';
            const startOffset = 3.5; // offset start so origin piece icon stays visible
            const endOffset = 2.0;   // land tip cleanly inside destination square

            if (isKnight) {
              const r = 3.75; // smooth corner radius
              if (Math.abs(roundDy) === 2 && Math.abs(roundDx) === 1) {
                const sy = Math.sign(dy);
                const sx = Math.sign(dx);
                const x0 = start.x;
                const y0 = start.y + sy * startOffset;
                const entryY = end.y - sy * r;
                const exitX = start.x + sx * r;
                const x1 = end.x - sx * endOffset;
                const y1 = end.y;
                pathD = `M ${x0} ${y0} L ${start.x} ${entryY} Q ${start.x} ${end.y} ${exitX} ${end.y} L ${x1} ${y1}`;
              } else {
                const sx = Math.sign(dx);
                const sy = Math.sign(dy);
                const x0 = start.x + sx * startOffset;
                const y0 = start.y;
                const entryX = end.x - sx * r;
                const exitY = start.y + sy * r;
                const x1 = end.x;
                const y1 = end.y - sy * endOffset;
                pathD = `M ${x0} ${y0} L ${entryX} ${start.y} Q ${end.x} ${start.y} ${end.x} ${exitY} L ${x1} ${y1}`;
              }
            } else {
              const len = Math.hypot(dx, dy) || 1;
              const ux = dx / len;
              const uy = dy / len;
              const x0 = start.x + ux * startOffset;
              const y0 = start.y + uy * startOffset;
              const x1 = end.x - ux * endOffset;
              const y1 = end.y - uy * endOffset;
              pathD = `M ${x0} ${y0} L ${x1} ${y1}`;
            }

            const arrowColor =
              bestArrow.variant === 'hint'
                ? '#00d4ff'
                : bestArrow.variant === 'best-correction'
                  ? '#22c55e'
                  : '#38bdf8';

            const markerId = `arrowhead-sleek-${bestArrow.variant}`;
            const allowArrowClick =
              Boolean(onBestArrowClick) &&
              selectedSquare !== bestArrow.from &&
              !dragState?.moved;

            return (
              <>
                <defs>
                  {/* filterUnits="userSpaceOnUse" prevents axis-aligned arrows from having zero bbox size */}
                  <filter
                    id="best-arrow-shadow"
                    filterUnits="userSpaceOnUse"
                    x="-12"
                    y="-12"
                    width="124"
                    height="124"
                  >
                    <feDropShadow
                      dx="0.31"
                      dy="0.5"
                      stdDeviation="0.44"
                      floodColor="#000000"
                      floodOpacity="0.55"
                    />
                  </filter>
                  <marker
                    id={markerId}
                    markerUnits="userSpaceOnUse"
                    markerWidth="5.75"
                    markerHeight="5.25"
                    refX="5.5"
                    refY="2.625"
                    orient="auto"
                  >
                    <path
                      d="M 0.5 0.5 L 5.5 2.625 L 0.5 4.75 L 1.75 2.625 Z"
                      fill={arrowColor}
                    />
                  </marker>
                </defs>
                <g opacity="0.82" filter="url(#best-arrow-shadow)">
                  <path
                    d={pathD}
                    fill="none"
                    stroke={arrowColor}
                    strokeWidth="1.875"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    markerEnd={`url(#${markerId})`}
                  />
                </g>
                {allowArrowClick && (
                  <g
                    className="pointer-events-auto cursor-pointer select-none outline-none focus:outline-none touch-none"
                    style={{
                      outline: 'none',
                      WebkitTapHighlightColor: 'transparent',
                      touchAction: 'none',
                      WebkitTouchCallout: 'none',
                      userSelect: 'none',
                    }}
                    aria-label={`Inspect recommended move ${bestArrow.from} to ${bestArrow.to}`}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onPointerUp={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onBestArrowClick?.();
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                  >
                    <path
                      d={pathD}
                      fill="none"
                      stroke="transparent"
                      strokeWidth="5.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx={end.x} cy={end.y} r="3" fill="transparent" />
                  </g>
                )}
              </>
            );
          })()}
        </svg>
      )}

      {/* Floating dragged piece */}
      {dragState?.moved && (
        <div
          className="pointer-events-none fixed z-50 w-14 h-14 sm:w-16 sm:h-16 -translate-x-1/2 -translate-y-1/2 drop-shadow-2xl"
          style={{ left: dragState.x, top: dragState.y }}
        >
          <ChessPiece type={dragState.piece.type} color={dragState.piece.color} />
        </div>
      )}

      {/* Pawn Promotion Picker Modal Overlay */}
      {pendingPromotion && (
        <div className="absolute inset-0 z-40 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#262421] border border-white/15 rounded-xl p-4 shadow-2xl max-w-[280px] w-full">
            <p className="text-xs font-medium text-[#b8b4ac] text-center mb-3">
              Promote pawn to
            </p>
            <div className="grid grid-cols-4 gap-2">
              {(['q', 'r', 'b', 'n'] as PromotionPieceType[]).map((promo) => (
                <button
                  key={promo}
                  type="button"
                  onClick={() => {
                    onMoveAttempt(pendingPromotion.from, pendingPromotion.to, promo);
                    setPendingPromotion(null);
                  }}
                  className="aspect-square bg-[#1b1a17] hover:bg-[#33302c] active:scale-95 rounded-lg p-1.5 border border-white/10 transition-transform touch-manipulation"
                  aria-label={`Promote to ${promo}`}
                >
                  <ChessPiece type={promo} color={pendingPromotion.color} />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPendingPromotion(null)}
              className="mt-3 w-full py-2 text-xs font-medium text-[#b8b4ac] hover:text-white rounded-lg bg-[#1b1a17] transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
