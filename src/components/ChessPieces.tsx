import React, { createContext, useContext } from 'react';
import type { PieceColor, PieceType } from 'chess.js';
import type { PieceStyleKey } from '../types/chessApp';

const PieceStyleContext = createContext<PieceStyleKey>('classic');

export const PieceStyleProvider: React.FC<{
  value: PieceStyleKey;
  children: React.ReactNode;
}> = ({ value, children }) => (
  <PieceStyleContext.Provider value={value}>{children}</PieceStyleContext.Provider>
);

export const usePieceStyle = (): PieceStyleKey => useContext(PieceStyleContext);

interface ChessPieceProps {
  type: PieceType;
  color: PieceColor;
  styleKey?: PieceStyleKey;
  className?: string;
}

interface SvgPieceProps {
  className?: string;
}

const CLEAN2D_W_FILL = '#ffffff';
const CLEAN2D_W_STROKE = '#181715';
const CLEAN2D_W_INNER = '#181715';

const CLEAN2D_B_FILL = '#2d2b28';
const CLEAN2D_B_STROKE = '#12110f';
const CLEAN2D_B_INNER = '#b8b4a9';

// White Pawn
export const wP: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="White Pawn">
    <rect
      x="9.5"
      y="35.5"
      width="26"
      height="4"
      rx="2"
      fill={CLEAN2D_W_FILL}
      stroke={CLEAN2D_W_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 17,19.5 C 16.5,25.2 19.5,28.2 22.5,29.5 C 25.5,28.2 28.5,25.2 28,19.5 L 29,19.5 C 30.2,25.5 26.5,30.5 32,33.5 L 32.5,35.5 L 12.5,35.5 L 13,33.5 C 18.5,30.5 14.8,25.5 16,19.5 Z"
      fill={CLEAN2D_W_FILL}
      stroke={CLEAN2D_W_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 15.8,19.5 C 15.8,18 29.2,18 29.2,19.5 C 29.2,21 15.8,21 15.8,19.5 Z"
      fill={CLEAN2D_W_FILL}
      stroke={CLEAN2D_W_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="22.5"
      cy="11.5"
      r="5.6"
      fill={CLEAN2D_W_FILL}
      stroke={CLEAN2D_W_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M 17.5,19.5 L 27.5,19.5" stroke={CLEAN2D_W_INNER} strokeWidth="1.8" strokeLinecap="round" />
    <path d="M 13.5,35.5 L 31.5,35.5" stroke={CLEAN2D_W_INNER} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

// Black Pawn
export const bP: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="Black Pawn">
    <rect
      x="9.5"
      y="35.5"
      width="26"
      height="4"
      rx="2"
      fill={CLEAN2D_B_FILL}
      stroke={CLEAN2D_B_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 17,19.5 C 16.5,25.2 19.5,28.2 22.5,29.5 C 25.5,28.2 28.5,25.2 28,19.5 L 29,19.5 C 30.2,25.5 26.5,30.5 32,33.5 L 32.5,35.5 L 12.5,35.5 L 13,33.5 C 18.5,30.5 14.8,25.5 16,19.5 Z"
      fill={CLEAN2D_B_FILL}
      stroke={CLEAN2D_B_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 15.8,19.5 C 15.8,18 29.2,18 29.2,19.5 C 29.2,21 15.8,21 15.8,19.5 Z"
      fill={CLEAN2D_B_FILL}
      stroke={CLEAN2D_B_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="22.5"
      cy="11.5"
      r="5.6"
      fill={CLEAN2D_B_FILL}
      stroke={CLEAN2D_B_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M 17.5,19.5 L 27.5,19.5" stroke={CLEAN2D_B_INNER} strokeWidth="1.8" strokeLinecap="round" />
    <path d="M 13.5,35.5 L 31.5,35.5" stroke={CLEAN2D_B_INNER} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

// White Rook
export const wR: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="White Rook">
    <rect
      x="9"
      y="35"
      width="27"
      height="4.5"
      rx="2.25"
      fill={CLEAN2D_W_FILL}
      stroke={CLEAN2D_W_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 12,15.5 L 33,15.5 L 31,19 L 30.5,31 L 33,35 L 12,35 L 14.5,31 L 14,19 Z"
      fill={CLEAN2D_W_FILL}
      stroke={CLEAN2D_W_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 10.5,15.5 L 10.5,9.5 L 15,9.5 L 15,12.5 L 20,12.5 L 20,9.5 L 25,9.5 L 25,12.5 L 30,12.5 L 30,9.5 L 34.5,9.5 L 34.5,15.5 Z"
      fill={CLEAN2D_W_FILL}
      stroke={CLEAN2D_W_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M 11.5,15.5 L 33.5,15.5" stroke={CLEAN2D_W_INNER} strokeWidth="2.0" strokeLinecap="round" />
    <path d="M 14,31 L 31,31" stroke={CLEAN2D_W_INNER} strokeWidth="1.8" strokeLinecap="round" />
    <path d="M 12,35 L 33,35" stroke={CLEAN2D_W_INNER} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

// Black Rook
export const bR: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="Black Rook">
    <rect
      x="9"
      y="35"
      width="27"
      height="4.5"
      rx="2.25"
      fill={CLEAN2D_B_FILL}
      stroke={CLEAN2D_B_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 12,15.5 L 33,15.5 L 31,19 L 30.5,31 L 33,35 L 12,35 L 14.5,31 L 14,19 Z"
      fill={CLEAN2D_B_FILL}
      stroke={CLEAN2D_B_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 10.5,15.5 L 10.5,9.5 L 15,9.5 L 15,12.5 L 20,12.5 L 20,9.5 L 25,9.5 L 25,12.5 L 30,12.5 L 30,9.5 L 34.5,9.5 L 34.5,15.5 Z"
      fill={CLEAN2D_B_FILL}
      stroke={CLEAN2D_B_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M 11.5,15.5 L 33.5,15.5" stroke={CLEAN2D_B_INNER} strokeWidth="2.0" strokeLinecap="round" />
    <path d="M 14,31 L 31,31" stroke={CLEAN2D_B_INNER} strokeWidth="1.8" strokeLinecap="round" />
    <path d="M 12,35 L 33,35" stroke={CLEAN2D_B_INNER} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

// White Knight
export const wN: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="White Knight">
    <rect
      x="9.5"
      y="35"
      width="26"
      height="4.5"
      rx="2.25"
      fill={CLEAN2D_W_FILL}
      stroke={CLEAN2D_W_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 13.5,35 C 14.2,30.5 17,28 21.5,24.5 C 22.8,23.4 22.4,20.8 21.2,19.8 C 18.6,21.6 16.2,23.5 13.5,24.8 C 11.8,25.6 9.8,26.2 8.2,25 C 6.5,23.8 6.8,20.8 8.5,17.8 C 10.4,14.6 12.8,11.8 14.8,10.2 C 14.6,8.2 15.2,6.8 16.6,6.4 C 17.8,7.2 18.6,8.4 19.2,9.2 C 20,7.5 21.2,6.4 22.8,6.4 C 23.6,7.6 23.8,9 23.6,10 C 31.5,11.2 36.5,17.5 35.8,35 Z"
      fill={CLEAN2D_W_FILL}
      stroke={CLEAN2D_W_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="14.8" cy="14.5" r="1.5" fill={CLEAN2D_W_INNER} />
    <path d="M 9.5,23 C 10.5,24.2 12.2,24.2 13.8,23" fill="none" stroke={CLEAN2D_W_INNER} strokeWidth="1.8" strokeLinecap="round" />
    <path d="M 25,12.5 C 30.5,15 33,21 32.5,31.5" fill="none" stroke={CLEAN2D_W_INNER} strokeWidth="2.0" strokeLinecap="round" />
    <path d="M 13,34 L 33,34" stroke={CLEAN2D_W_INNER} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

// Black Knight
export const bN: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="Black Knight">
    <rect
      x="9.5"
      y="35"
      width="26"
      height="4.5"
      rx="2.25"
      fill={CLEAN2D_B_FILL}
      stroke={CLEAN2D_B_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 13.5,35 C 14.2,30.5 17,28 21.5,24.5 C 22.8,23.4 22.4,20.8 21.2,19.8 C 18.6,21.6 16.2,23.5 13.5,24.8 C 11.8,25.6 9.8,26.2 8.2,25 C 6.5,23.8 6.8,20.8 8.5,17.8 C 10.4,14.6 12.8,11.8 14.8,10.2 C 14.6,8.2 15.2,6.8 16.6,6.4 C 17.8,7.2 18.6,8.4 19.2,9.2 C 20,7.5 21.2,6.4 22.8,6.4 C 23.6,7.6 23.8,9 23.6,10 C 31.5,11.2 36.5,17.5 35.8,35 Z"
      fill={CLEAN2D_B_FILL}
      stroke={CLEAN2D_B_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="14.8" cy="14.5" r="1.5" fill={CLEAN2D_B_INNER} />
    <path d="M 9.5,23 C 10.5,24.2 12.2,24.2 13.8,23" fill="none" stroke={CLEAN2D_B_INNER} strokeWidth="1.8" strokeLinecap="round" />
    <path d="M 25,12.5 C 30.5,15 33,21 32.5,31.5" fill="none" stroke={CLEAN2D_B_INNER} strokeWidth="2.0" strokeLinecap="round" />
    <path d="M 13,34 L 33,34" stroke={CLEAN2D_B_INNER} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

// White Bishop
export const wB: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="White Bishop">
    <rect
      x="9.5"
      y="35"
      width="26"
      height="4.5"
      rx="2.25"
      fill={CLEAN2D_W_FILL}
      stroke={CLEAN2D_W_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 13.5,31 L 11,35 L 34,35 L 31.5,31 Z"
      fill={CLEAN2D_W_FILL}
      stroke={CLEAN2D_W_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 22.5,9.5 C 14.5,13.8 13.5,22.5 17.5,27.2 L 15,31 L 30,31 L 27.5,27.2 C 31.5,22.5 30.5,13.8 22.5,9.5 Z"
      fill={CLEAN2D_W_FILL}
      stroke={CLEAN2D_W_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="22.5"
      cy="7.2"
      r="2.4"
      fill={CLEAN2D_W_FILL}
      stroke={CLEAN2D_W_STROKE}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M 24,14 L 18,20" stroke={CLEAN2D_W_INNER} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M 17,27.2 L 28,27.2" stroke={CLEAN2D_W_INNER} strokeWidth="1.8" strokeLinecap="round" />
    <path d="M 15,31 L 30,31" stroke={CLEAN2D_W_INNER} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

// Black Bishop
export const bB: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="Black Bishop">
    <rect
      x="9.5"
      y="35"
      width="26"
      height="4.5"
      rx="2.25"
      fill={CLEAN2D_B_FILL}
      stroke={CLEAN2D_B_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 13.5,31 L 11,35 L 34,35 L 31.5,31 Z"
      fill={CLEAN2D_B_FILL}
      stroke={CLEAN2D_B_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 22.5,9.5 C 14.5,13.8 13.5,22.5 17.5,27.2 L 15,31 L 30,31 L 27.5,27.2 C 31.5,22.5 30.5,13.8 22.5,9.5 Z"
      fill={CLEAN2D_B_FILL}
      stroke={CLEAN2D_B_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="22.5"
      cy="7.2"
      r="2.4"
      fill={CLEAN2D_B_FILL}
      stroke={CLEAN2D_B_STROKE}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M 24,14 L 18,20" stroke={CLEAN2D_B_INNER} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M 17,27.2 L 28,27.2" stroke={CLEAN2D_B_INNER} strokeWidth="1.8" strokeLinecap="round" />
    <path d="M 15,31 L 30,31" stroke={CLEAN2D_B_INNER} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

// White Queen
export const wQ: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="White Queen">
    <rect
      x="9"
      y="35"
      width="27"
      height="4.5"
      rx="2.25"
      fill={CLEAN2D_W_FILL}
      stroke={CLEAN2D_W_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 11,31.5 C 16.5,29.5 28.5,29.5 34,31.5 L 34.8,35 L 10.2,35 Z"
      fill={CLEAN2D_W_FILL}
      stroke={CLEAN2D_W_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 11,31.5 L 7.4,15.2 L 14.5,24.5 L 14.6,11.8 L 20,24.2 L 22.5,10.5 L 25,24.2 L 30.4,11.8 L 30.5,24.5 L 37.6,15.2 L 34,31.5 Z"
      fill={CLEAN2D_W_FILL}
      stroke={CLEAN2D_W_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="7" cy="13" r="2.2" fill={CLEAN2D_W_FILL} stroke={CLEAN2D_W_STROKE} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="14" cy="9.5" r="2.2" fill={CLEAN2D_W_FILL} stroke={CLEAN2D_W_STROKE} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="22.5" cy="8" r="2.4" fill={CLEAN2D_W_FILL} stroke={CLEAN2D_W_STROKE} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="31" cy="9.5" r="2.2" fill={CLEAN2D_W_FILL} stroke={CLEAN2D_W_STROKE} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="38" cy="13" r="2.2" fill={CLEAN2D_W_FILL} stroke={CLEAN2D_W_STROKE} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 11.5,31.5 L 33.5,31.5" stroke={CLEAN2D_W_INNER} strokeWidth="2.0" strokeLinecap="round" />
    <circle cx="22.5" cy="27" r="1.3" fill={CLEAN2D_W_INNER} />
  </svg>
);

// Black Queen
export const bQ: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="Black Queen">
    <rect
      x="9"
      y="35"
      width="27"
      height="4.5"
      rx="2.25"
      fill={CLEAN2D_B_FILL}
      stroke={CLEAN2D_B_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 11,31.5 C 16.5,29.5 28.5,29.5 34,31.5 L 34.8,35 L 10.2,35 Z"
      fill={CLEAN2D_B_FILL}
      stroke={CLEAN2D_B_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 11,31.5 L 7.4,15.2 L 14.5,24.5 L 14.6,11.8 L 20,24.2 L 22.5,10.5 L 25,24.2 L 30.4,11.8 L 30.5,24.5 L 37.6,15.2 L 34,31.5 Z"
      fill={CLEAN2D_B_FILL}
      stroke={CLEAN2D_B_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="7" cy="13" r="2.2" fill={CLEAN2D_B_FILL} stroke={CLEAN2D_B_STROKE} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="14" cy="9.5" r="2.2" fill={CLEAN2D_B_FILL} stroke={CLEAN2D_B_STROKE} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="22.5" cy="8" r="2.4" fill={CLEAN2D_B_FILL} stroke={CLEAN2D_B_STROKE} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="31" cy="9.5" r="2.2" fill={CLEAN2D_B_FILL} stroke={CLEAN2D_B_STROKE} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="38" cy="13" r="2.2" fill={CLEAN2D_B_FILL} stroke={CLEAN2D_B_STROKE} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 11.5,31.5 L 33.5,31.5" stroke={CLEAN2D_B_INNER} strokeWidth="2.0" strokeLinecap="round" />
    <circle cx="22.5" cy="27" r="1.3" fill={CLEAN2D_B_INNER} />
  </svg>
);

// White King
export const wK: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="White King">
    <rect
      x="9"
      y="35"
      width="27"
      height="4.5"
      rx="2.25"
      fill={CLEAN2D_W_FILL}
      stroke={CLEAN2D_W_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 11.5,31.5 L 33.5,31.5 L 34.5,35 L 10.5,35 Z"
      fill={CLEAN2D_W_FILL}
      stroke={CLEAN2D_W_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 12.2,31.5 C 7,25.5 7.5,17.8 13,15.8 C 17.5,14.2 21.2,17.2 22.5,23 C 23.8,17.2 27.5,14.2 32,15.8 C 37.5,17.8 38,25.5 32.8,31.5 Z"
      fill={CLEAN2D_W_FILL}
      stroke={CLEAN2D_W_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 19,15.8 C 18.5,12.2 20.5,10.8 22.5,10.8 C 24.5,10.8 26.5,12.2 26,15.8 Z"
      fill={CLEAN2D_W_FILL}
      stroke={CLEAN2D_W_STROKE}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 21.2,4.8 L 23.8,4.8 L 23.8,6.8 L 26.8,6.8 L 26.8,9 L 23.8,9 L 23.8,11.8 L 21.2,11.8 L 21.2,9 L 18.2,9 L 18.2,6.8 L 21.2,6.8 Z"
      fill={CLEAN2D_W_FILL}
      stroke={CLEAN2D_W_STROKE}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M 12.5,31.5 L 32.5,31.5" stroke={CLEAN2D_W_INNER} strokeWidth="2.0" strokeLinecap="round" />
    <path d="M 13,29 C 18,26.8 27,26.8 32,29" stroke={CLEAN2D_W_INNER} strokeWidth="1.8" strokeLinecap="round" fill="none" />
    <path d="M 22.5,23 L 22.5,29" stroke={CLEAN2D_W_INNER} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

// Black King
export const bK: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="Black King">
    <rect
      x="9"
      y="35"
      width="27"
      height="4.5"
      rx="2.25"
      fill={CLEAN2D_B_FILL}
      stroke={CLEAN2D_B_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 11.5,31.5 L 33.5,31.5 L 34.5,35 L 10.5,35 Z"
      fill={CLEAN2D_B_FILL}
      stroke={CLEAN2D_B_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 12.2,31.5 C 7,25.5 7.5,17.8 13,15.8 C 17.5,14.2 21.2,17.2 22.5,23 C 23.8,17.2 27.5,14.2 32,15.8 C 37.5,17.8 38,25.5 32.8,31.5 Z"
      fill={CLEAN2D_B_FILL}
      stroke={CLEAN2D_B_STROKE}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 19,15.8 C 18.5,12.2 20.5,10.8 22.5,10.8 C 24.5,10.8 26.5,12.2 26,15.8 Z"
      fill={CLEAN2D_B_FILL}
      stroke={CLEAN2D_B_STROKE}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 21.2,4.8 L 23.8,4.8 L 23.8,6.8 L 26.8,6.8 L 26.8,9 L 23.8,9 L 23.8,11.8 L 21.2,11.8 L 21.2,9 L 18.2,9 L 18.2,6.8 L 21.2,6.8 Z"
      fill={CLEAN2D_B_FILL}
      stroke={CLEAN2D_B_STROKE}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M 12.5,31.5 L 32.5,31.5" stroke={CLEAN2D_B_INNER} strokeWidth="2.0" strokeLinecap="round" />
    <path d="M 13,29 C 18,26.8 27,26.8 32,29" stroke={CLEAN2D_B_INNER} strokeWidth="1.8" strokeLinecap="round" fill="none" />
    <path d="M 22.5,23 L 22.5,29" stroke={CLEAN2D_B_INNER} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const CLEAN_2D_PIECES = {
  wP,
  wN,
  wB,
  wR,
  wQ,
  wK,
  bP,
  bN,
  bB,
  bR,
  bQ,
  bK,
} as const;

/* =========================================================================
   Illustrated 2D Piece Set (Inspired by royal blue & gold illuminated Staunton)
   ========================================================================= */

const IW_BODY = '#fcfaf2';
const IW_SHADE = '#eae2cc';
const IW_GOLD = '#d4a237';
const IW_BLUE = '#0e62d4';
const IW_BASE = '#143c46';
const IW_STROKE = '#1a1f24';

const IB_BODY = '#252d34';
const IB_SHADE = '#181e23';
const IB_GOLD = '#d9a63a';
const IB_BLUE = '#1472ee';
const IB_BASE = '#102e36';
const IB_STROKE = '#121619';

// White Illustrated Pawn
export const iwP: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="White Pawn">
    <rect x="9.5" y="37" width="26" height="3" rx="0.5" fill={IW_BASE} stroke={IW_STROKE} strokeWidth="1.5" />
    <rect x="10.5" y="35" width="24" height="2" rx="0.5" fill={IW_GOLD} stroke={IW_STROKE} strokeWidth="1.2" />
    <path d="M 22.5,20 L 17.5,20 C 17,25 15,29.5 12,35 L 22.5,35 Z" fill={IW_BODY} stroke={IW_STROKE} strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M 22.5,20 L 27.5,20 C 28,25 30,29.5 33,35 L 22.5,35 Z" fill={IW_SHADE} stroke={IW_STROKE} strokeWidth="1.5" strokeLinejoin="round" />
    <polygon points="22.5,26 25,29.5 22.5,33 20,29.5" fill={IW_BLUE} stroke={IW_STROKE} strokeWidth="1.2" />
    <circle cx="22.5" cy="29.5" r="0.9" fill={IW_GOLD} />
    <rect x="16.5" y="18" width="12" height="2.2" rx="1.1" fill={IW_GOLD} stroke={IW_STROKE} strokeWidth="1.3" />
    <circle cx="22.5" cy="11.5" r="5.6" fill={IW_BODY} stroke={IW_STROKE} strokeWidth="1.6" />
    <path d="M 22.5,5.9 C 25.6,5.9 28.1,8.4 28.1,11.5 C 28.1,14.6 25.6,17.1 22.5,17.1 Z" fill={IW_SHADE} />
    <circle cx="22.5" cy="11.5" r="5.6" fill="none" stroke={IW_STROKE} strokeWidth="1.6" />
  </svg>
);

// Black Illustrated Pawn
export const ibP: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="Black Pawn">
    <rect x="9.5" y="37" width="26" height="3" rx="0.5" fill={IB_BASE} stroke={IB_STROKE} strokeWidth="1.5" />
    <rect x="10.5" y="35" width="24" height="2" rx="0.5" fill={IB_GOLD} stroke={IB_STROKE} strokeWidth="1.2" />
    <path d="M 22.5,20 L 17.5,20 C 17,25 15,29.5 12,35 L 22.5,35 Z" fill={IB_BODY} stroke={IB_STROKE} strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M 22.5,20 L 27.5,20 C 28,25 30,29.5 33,35 L 22.5,35 Z" fill={IB_SHADE} stroke={IB_STROKE} strokeWidth="1.5" strokeLinejoin="round" />
    <polygon points="22.5,26 25,29.5 22.5,33 20,29.5" fill={IB_BLUE} stroke={IB_STROKE} strokeWidth="1.2" />
    <circle cx="22.5" cy="29.5" r="0.9" fill={IB_GOLD} />
    <rect x="16.5" y="18" width="12" height="2.2" rx="1.1" fill={IB_GOLD} stroke={IB_STROKE} strokeWidth="1.3" />
    <circle cx="22.5" cy="11.5" r="5.6" fill={IB_BODY} stroke={IB_STROKE} strokeWidth="1.6" />
    <path d="M 22.5,5.9 C 25.6,5.9 28.1,8.4 28.1,11.5 C 28.1,14.6 25.6,17.1 22.5,17.1 Z" fill={IB_SHADE} />
    <circle cx="22.5" cy="11.5" r="5.6" fill="none" stroke={IB_STROKE} strokeWidth="1.6" />
  </svg>
);

// White Illustrated Rook
export const iwR: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="White Rook">
    <rect x="9" y="37" width="27" height="3" rx="0.5" fill={IW_BASE} stroke={IW_STROKE} strokeWidth="1.5" />
    <rect x="10" y="35" width="25" height="2" rx="0.5" fill={IW_GOLD} stroke={IW_STROKE} strokeWidth="1.2" />
    <path d="M 14,19.5 L 31,19.5 L 32.5,35 L 12.5,35 Z" fill={IW_BODY} stroke={IW_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 22.5,19.5 L 31,19.5 L 32.5,35 L 22.5,35 Z" fill={IW_SHADE} />
    <polygon points="13,32.5 16,29.5 19,32.5 22.5,29.5 26,32.5 29,29.5 32,32.5 32.3,34.5 12.7,34.5" fill={IW_BLUE} stroke={IW_STROKE} strokeWidth="1.2" />
    <circle cx="16" cy="31.8" r="0.8" fill={IW_GOLD} />
    <circle cx="22.5" cy="31.8" r="0.8" fill={IW_GOLD} />
    <circle cx="29" cy="31.8" r="0.8" fill={IW_GOLD} />
    <rect x="13.5" y="17.5" width="18" height="2.2" rx="1.1" fill={IW_GOLD} stroke={IW_STROKE} strokeWidth="1.3" />
    <path d="M 12,17.5 L 10.5,8.5 L 15,8.5 L 15,12 L 20,12 L 20,8.5 L 25,8.5 L 25,12 L 30,12 L 30,8.5 L 34.5,8.5 L 33,17.5 Z" fill={IW_BODY} stroke={IW_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 22.5,12 L 25,12 L 25,8.5 L 30,8.5 L 30,12 L 34.5,8.5 L 33,17.5 L 22.5,17.5 Z" fill={IW_SHADE} />
    <path d="M 12,17.5 L 10.5,8.5 L 15,8.5 L 15,12 L 20,12 L 20,8.5 L 25,8.5 L 25,12 L 30,12 L 30,8.5 L 34.5,8.5 L 33,17.5 Z" fill="none" stroke={IW_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <polygon points="11,10 14,10 14,12.5 11.5,12.5" fill={IW_BLUE} />
    <polygon points="20.5,10 24.5,10 24.5,12.5 20.5,12.5" fill={IW_BLUE} />
    <polygon points="31,10 34,10 33.5,12.5 31,12.5" fill={IW_BLUE} />
    <path d="M 11.5,14.5 L 33.5,14.5" stroke={IW_GOLD} strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

// Black Illustrated Rook
export const ibR: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="Black Rook">
    <rect x="9" y="37" width="27" height="3" rx="0.5" fill={IB_BASE} stroke={IB_STROKE} strokeWidth="1.5" />
    <rect x="10" y="35" width="25" height="2" rx="0.5" fill={IB_GOLD} stroke={IB_STROKE} strokeWidth="1.2" />
    <path d="M 14,19.5 L 31,19.5 L 32.5,35 L 12.5,35 Z" fill={IB_BODY} stroke={IB_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 22.5,19.5 L 31,19.5 L 32.5,35 L 22.5,35 Z" fill={IB_SHADE} />
    <polygon points="13,32.5 16,29.5 19,32.5 22.5,29.5 26,32.5 29,29.5 32,32.5 32.3,34.5 12.7,34.5" fill={IB_BLUE} stroke={IB_STROKE} strokeWidth="1.2" />
    <circle cx="16" cy="31.8" r="0.8" fill={IB_GOLD} />
    <circle cx="22.5" cy="31.8" r="0.8" fill={IB_GOLD} />
    <circle cx="29" cy="31.8" r="0.8" fill={IB_GOLD} />
    <rect x="13.5" y="17.5" width="18" height="2.2" rx="1.1" fill={IB_GOLD} stroke={IB_STROKE} strokeWidth="1.3" />
    <path d="M 12,17.5 L 10.5,8.5 L 15,8.5 L 15,12 L 20,12 L 20,8.5 L 25,8.5 L 25,12 L 30,12 L 30,8.5 L 34.5,8.5 L 33,17.5 Z" fill={IB_BODY} stroke={IB_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 22.5,12 L 25,12 L 25,8.5 L 30,8.5 L 30,12 L 34.5,8.5 L 33,17.5 L 22.5,17.5 Z" fill={IB_SHADE} />
    <path d="M 12,17.5 L 10.5,8.5 L 15,8.5 L 15,12 L 20,12 L 20,8.5 L 25,8.5 L 25,12 L 30,12 L 30,8.5 L 34.5,8.5 L 33,17.5 Z" fill="none" stroke={IB_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <polygon points="11,10 14,10 14,12.5 11.5,12.5" fill={IB_BLUE} />
    <polygon points="20.5,10 24.5,10 24.5,12.5 20.5,12.5" fill={IB_BLUE} />
    <polygon points="31,10 34,10 33.5,12.5 31,12.5" fill={IB_BLUE} />
    <path d="M 11.5,14.5 L 33.5,14.5" stroke={IB_GOLD} strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

// White Illustrated Knight
export const iwN: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="White Knight">
    <rect x="9.5" y="37" width="26" height="3" rx="0.5" fill={IW_BASE} stroke={IW_STROKE} strokeWidth="1.5" />
    <rect x="10.5" y="35" width="24" height="2" rx="0.5" fill={IW_GOLD} stroke={IW_STROKE} strokeWidth="1.2" />
    <path
      d="M 13.5,35 C 13.8,30.5 16,27.5 21,24.5 C 22,23.5 21.5,20.8 20.5,19.5 C 18,21.5 15.5,23.5 13,24.5 C 11.2,25.2 9.5,25.5 8.2,24.5 C 6.8,23.5 7,20.8 8.5,17.8 C 10.5,14.5 13,11.8 15,10.2 C 14.8,8.2 15.5,6.8 17,6.4 C 18.2,7.2 19,8.4 19.5,9.2 C 20.5,7.5 21.8,6.4 23.2,6.4 C 24,7.6 24.2,9 24,10 C 31.8,11.5 36.8,17.8 35.8,35 Z"
      fill={IW_BODY}
      stroke={IW_STROKE}
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="M 22.5,6.4 C 24,7.6 24.2,9 24,10 C 31.8,11.5 36.8,17.8 35.8,35 L 24,35 C 24,28 28,18 22.5,6.4 Z" fill={IW_SHADE} />
    <path
      d="M 13.5,35 C 13.8,30.5 16,27.5 21,24.5 C 22,23.5 21.5,20.8 20.5,19.5 C 18,21.5 15.5,23.5 13,24.5 C 11.2,25.2 9.5,25.5 8.2,24.5 C 6.8,23.5 7,20.8 8.5,17.8 C 10.5,14.5 13,11.8 15,10.2 C 14.8,8.2 15.5,6.8 17,6.4 C 18.2,7.2 19,8.4 19.5,9.2 C 20.5,7.5 21.8,6.4 23.2,6.4 C 24,7.6 24.2,9 24,10 C 31.8,11.5 36.8,17.8 35.8,35 Z"
      fill="none"
      stroke={IW_STROKE}
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="M 23.5,10 C 31,12 35.5,17.5 35,32 L 31,31 C 31.5,18 28,13 23,10.5 Z" fill={IW_BLUE} stroke={IW_STROKE} strokeWidth="1.2" />
    <path d="M 25,12 L 29,13.5 M 27,15.5 L 32,18 M 28.5,20 L 33.5,23.5 M 29.5,25 L 34,28" stroke={IW_GOLD} strokeWidth="1.3" strokeLinecap="round" />
    <path d="M 17,9.5 L 14.5,18.5 L 9.5,22.5" fill="none" stroke={IW_GOLD} strokeWidth="1.4" strokeLinecap="round" />
    <path d="M 14.5,18.5 L 21.5,21.5" fill="none" stroke={IW_GOLD} strokeWidth="1.4" strokeLinecap="round" />
    <circle cx="14.5" cy="18.5" r="1.8" fill={IW_GOLD} stroke={IW_STROKE} strokeWidth="1.0" />
    <circle cx="14.5" cy="18.5" r="0.7" fill={IW_BODY} />
    <circle cx="14.5" cy="14" r="1.2" fill={IW_STROKE} />
  </svg>
);

// Black Illustrated Knight
export const ibN: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="Black Knight">
    <rect x="9.5" y="37" width="26" height="3" rx="0.5" fill={IB_BASE} stroke={IB_STROKE} strokeWidth="1.5" />
    <rect x="10.5" y="35" width="24" height="2" rx="0.5" fill={IB_GOLD} stroke={IB_STROKE} strokeWidth="1.2" />
    <path
      d="M 13.5,35 C 13.8,30.5 16,27.5 21,24.5 C 22,23.5 21.5,20.8 20.5,19.5 C 18,21.5 15.5,23.5 13,24.5 C 11.2,25.2 9.5,25.5 8.2,24.5 C 6.8,23.5 7,20.8 8.5,17.8 C 10.5,14.5 13,11.8 15,10.2 C 14.8,8.2 15.5,6.8 17,6.4 C 18.2,7.2 19,8.4 19.5,9.2 C 20.5,7.5 21.8,6.4 23.2,6.4 C 24,7.6 24.2,9 24,10 C 31.8,11.5 36.8,17.8 35.8,35 Z"
      fill={IB_BODY}
      stroke={IB_STROKE}
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="M 22.5,6.4 C 24,7.6 24.2,9 24,10 C 31.8,11.5 36.8,17.8 35.8,35 L 24,35 C 24,28 28,18 22.5,6.4 Z" fill={IB_SHADE} />
    <path
      d="M 13.5,35 C 13.8,30.5 16,27.5 21,24.5 C 22,23.5 21.5,20.8 20.5,19.5 C 18,21.5 15.5,23.5 13,24.5 C 11.2,25.2 9.5,25.5 8.2,24.5 C 6.8,23.5 7,20.8 8.5,17.8 C 10.5,14.5 13,11.8 15,10.2 C 14.8,8.2 15.5,6.8 17,6.4 C 18.2,7.2 19,8.4 19.5,9.2 C 20.5,7.5 21.8,6.4 23.2,6.4 C 24,7.6 24.2,9 24,10 C 31.8,11.5 36.8,17.8 35.8,35 Z"
      fill="none"
      stroke={IB_STROKE}
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="M 23.5,10 C 31,12 35.5,17.5 35,32 L 31,31 C 31.5,18 28,13 23,10.5 Z" fill={IB_BLUE} stroke={IB_STROKE} strokeWidth="1.2" />
    <path d="M 25,12 L 29,13.5 M 27,15.5 L 32,18 M 28.5,20 L 33.5,23.5 M 29.5,25 L 34,28" stroke={IB_GOLD} strokeWidth="1.3" strokeLinecap="round" />
    <path d="M 17,9.5 L 14.5,18.5 L 9.5,22.5" fill="none" stroke={IB_GOLD} strokeWidth="1.4" strokeLinecap="round" />
    <path d="M 14.5,18.5 L 21.5,21.5" fill="none" stroke={IB_GOLD} strokeWidth="1.4" strokeLinecap="round" />
    <circle cx="14.5" cy="18.5" r="1.8" fill={IB_GOLD} stroke={IB_STROKE} strokeWidth="1.0" />
    <circle cx="14.5" cy="18.5" r="0.7" fill={IB_BODY} />
    <circle cx="14.5" cy="14" r="1.2" fill={IB_GOLD} />
  </svg>
);

// White Illustrated Bishop
export const iwB: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="White Bishop">
    <rect x="9.5" y="37" width="26" height="3" rx="0.5" fill={IW_BASE} stroke={IW_STROKE} strokeWidth="1.5" />
    <rect x="10.5" y="35" width="24" height="2" rx="0.5" fill={IW_GOLD} stroke={IW_STROKE} strokeWidth="1.2" />
    <path d="M 22.5,20 L 17.5,20 C 18,26.5 15,31 12,35 L 22.5,35 Z" fill={IW_BODY} stroke={IW_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 22.5,20 L 27.5,20 C 27,26.5 30,31 33,35 L 22.5,35 Z" fill={IW_SHADE} stroke={IW_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <rect x="15" y="17" width="15" height="1.8" rx="0.9" fill={IW_GOLD} stroke={IW_STROKE} strokeWidth="1.2" />
    <rect x="16" y="19.2" width="13" height="1.8" rx="0.9" fill={IW_GOLD} stroke={IW_STROKE} strokeWidth="1.2" />
    <path d="M 22.5,8 C 15.5,11 15,17 22.5,17 C 30,17 29.5,11 22.5,8 Z" fill={IW_BODY} stroke={IW_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 22.5,8 C 26,10 29.5,12 29.5,17 L 22.5,17 Z" fill={IW_SHADE} />
    <path d="M 22.5,8 C 15.5,11 15,17 22.5,17 C 30,17 29.5,11 22.5,8 Z" fill="none" stroke={IW_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <polygon points="18.5,10.5 20,10.2 19.5,15.5 18,15.5" fill={IW_BLUE} stroke={IW_STROKE} strokeWidth="0.8" />
    <polygon points="26.5,10.5 25,10.2 25.5,15.5 27,15.5" fill={IW_BLUE} stroke={IW_STROKE} strokeWidth="0.8" />
    <path d="M 21.5,5 L 23.5,5 L 23.5,6.2 L 24.8,6.2 L 24.8,7.2 L 23.5,7.2 L 23.5,8.2 L 21.5,8.2 L 21.5,7.2 L 20.2,7.2 L 20.2,6.2 L 21.5,6.2 Z" fill={IW_GOLD} stroke={IW_STROKE} strokeWidth="1.0" />
  </svg>
);

// Black Illustrated Bishop
export const ibB: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="Black Bishop">
    <rect x="9.5" y="37" width="26" height="3" rx="0.5" fill={IB_BASE} stroke={IB_STROKE} strokeWidth="1.5" />
    <rect x="10.5" y="35" width="24" height="2" rx="0.5" fill={IB_GOLD} stroke={IB_STROKE} strokeWidth="1.2" />
    <path d="M 22.5,20 L 17.5,20 C 18,26.5 15,31 12,35 L 22.5,35 Z" fill={IB_BODY} stroke={IB_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 22.5,20 L 27.5,20 C 27,26.5 30,31 33,35 L 22.5,35 Z" fill={IB_SHADE} stroke={IB_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <rect x="15" y="17" width="15" height="1.8" rx="0.9" fill={IB_GOLD} stroke={IB_STROKE} strokeWidth="1.2" />
    <rect x="16" y="19.2" width="13" height="1.8" rx="0.9" fill={IB_GOLD} stroke={IB_STROKE} strokeWidth="1.2" />
    <path d="M 22.5,8 C 15.5,11 15,17 22.5,17 C 30,17 29.5,11 22.5,8 Z" fill={IB_BODY} stroke={IB_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 22.5,8 C 26,10 29.5,12 29.5,17 L 22.5,17 Z" fill={IB_SHADE} />
    <path d="M 22.5,8 C 15.5,11 15,17 22.5,17 C 30,17 29.5,11 22.5,8 Z" fill="none" stroke={IB_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <polygon points="18.5,10.5 20,10.2 19.5,15.5 18,15.5" fill={IB_BLUE} stroke={IB_STROKE} strokeWidth="0.8" />
    <polygon points="26.5,10.5 25,10.2 25.5,15.5 27,15.5" fill={IB_BLUE} stroke={IB_STROKE} strokeWidth="0.8" />
    <path d="M 21.5,5 L 23.5,5 L 23.5,6.2 L 24.8,6.2 L 24.8,7.2 L 23.5,7.2 L 23.5,8.2 L 21.5,8.2 L 21.5,7.2 L 20.2,7.2 L 20.2,6.2 L 21.5,6.2 Z" fill={IB_GOLD} stroke={IB_STROKE} strokeWidth="1.0" />
  </svg>
);

// White Illustrated Queen
export const iwQ: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="White Queen">
    <rect x="9" y="37" width="27" height="3" rx="0.5" fill={IW_BASE} stroke={IW_STROKE} strokeWidth="1.5" />
    <rect x="10" y="35" width="25" height="2" rx="0.5" fill={IW_GOLD} stroke={IW_STROKE} strokeWidth="1.2" />
    <path d="M 18,22 L 27,22 L 31.5,35 L 13.5,35 Z" fill={IW_BODY} stroke={IW_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 22.5,22 L 27,22 L 31.5,35 L 22.5,35 Z" fill={IW_SHADE} />
    <path d="M 18,22 L 27,22 L 31.5,35 L 13.5,35 Z" fill="none" stroke={IW_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 14,34 C 17,29.5 22.5,31 22.5,34 C 22.5,31 28,29.5 31,34" fill="none" stroke={IW_GOLD} strokeWidth="1.6" strokeLinecap="round" />
    <rect x="17" y="20.5" width="11" height="2" rx="1" fill={IW_GOLD} stroke={IW_STROKE} strokeWidth="1.2" />
    <path d="M 18,20.5 L 14,9 L 18.5,13 L 22.5,7.5 L 26.5,13 L 31,9 L 27,20.5 Z" fill={IW_BODY} stroke={IW_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 22.5,7.5 L 26.5,13 L 31,9 L 27,20.5 L 22.5,20.5 Z" fill={IW_SHADE} />
    <path d="M 18,20.5 L 14,9 L 18.5,13 L 22.5,7.5 L 26.5,13 L 31,9 L 27,20.5 Z" fill="none" stroke={IW_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 14,9 L 18.5,13 L 22.5,7.5 L 26.5,13 L 31,9" fill="none" stroke={IW_BLUE} strokeWidth="2.0" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="22.5" cy="6.5" r="1.8" fill={IW_GOLD} stroke={IW_STROKE} strokeWidth="1.1" />
  </svg>
);

// Black Illustrated Queen
export const ibQ: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="Black Queen">
    <rect x="9" y="37" width="27" height="3" rx="0.5" fill={IB_BASE} stroke={IB_STROKE} strokeWidth="1.5" />
    <rect x="10" y="35" width="25" height="2" rx="0.5" fill={IB_GOLD} stroke={IB_STROKE} strokeWidth="1.2" />
    <path d="M 18,22 L 27,22 L 31.5,35 L 13.5,35 Z" fill={IB_BODY} stroke={IB_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 22.5,22 L 27,22 L 31.5,35 L 22.5,35 Z" fill={IB_SHADE} />
    <path d="M 18,22 L 27,22 L 31.5,35 L 13.5,35 Z" fill="none" stroke={IB_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 14,34 C 17,29.5 22.5,31 22.5,34 C 22.5,31 28,29.5 31,34" fill="none" stroke={IB_GOLD} strokeWidth="1.6" strokeLinecap="round" />
    <rect x="17" y="20.5" width="11" height="2" rx="1" fill={IB_GOLD} stroke={IB_STROKE} strokeWidth="1.2" />
    <path d="M 18,20.5 L 14,9 L 18.5,13 L 22.5,7.5 L 26.5,13 L 31,9 L 27,20.5 Z" fill={IB_BODY} stroke={IB_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 22.5,7.5 L 26.5,13 L 31,9 L 27,20.5 L 22.5,20.5 Z" fill={IB_SHADE} />
    <path d="M 18,20.5 L 14,9 L 18.5,13 L 22.5,7.5 L 26.5,13 L 31,9 L 27,20.5 Z" fill="none" stroke={IB_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 14,9 L 18.5,13 L 22.5,7.5 L 26.5,13 L 31,9" fill="none" stroke={IB_BLUE} strokeWidth="2.0" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="22.5" cy="6.5" r="1.8" fill={IB_GOLD} stroke={IB_STROKE} strokeWidth="1.1" />
  </svg>
);

// White Illustrated King
export const iwK: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="White King">
    <rect x="8.5" y="37" width="28" height="3" rx="0.5" fill={IW_BASE} stroke={IW_STROKE} strokeWidth="1.5" />
    <rect x="9.5" y="35" width="26" height="2" rx="0.5" fill={IW_GOLD} stroke={IW_STROKE} strokeWidth="1.2" />
    <path d="M 18,21 L 27,21 L 32.5,35 L 12.5,35 Z" fill={IW_BODY} stroke={IW_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 22.5,21 L 27,21 L 32.5,35 L 22.5,35 Z" fill={IW_SHADE} />
    <path d="M 18,21 L 27,21 L 32.5,35 L 12.5,35 Z" fill="none" stroke={IW_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 14,35 C 15,28 17.5,27 18.5,35" fill={IW_BLUE} stroke={IW_STROKE} strokeWidth="1.1" />
    <path d="M 20,35 C 21,26 24,26 25,35" fill={IW_BLUE} stroke={IW_STROKE} strokeWidth="1.1" />
    <path d="M 26.5,35 C 27.5,27 30,28 31,35" fill={IW_BLUE} stroke={IW_STROKE} strokeWidth="1.1" />
    <polygon points="22.5,23.5 24,25.5 22.5,27.5 21,25.5" fill={IW_GOLD} />
    <circle cx="16" cy="33.5" r="0.75" fill={IW_GOLD} />
    <circle cx="22.5" cy="33.5" r="0.75" fill={IW_GOLD} />
    <circle cx="29" cy="33.5" r="0.75" fill={IW_GOLD} />
    <rect x="16" y="19" width="13" height="2.2" rx="1.1" fill={IW_GOLD} stroke={IW_STROKE} strokeWidth="1.2" />
    <path d="M 16,19 L 13,10 C 17,8 28,8 32,10 L 29,19 Z" fill={IW_BODY} stroke={IW_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 22.5,8.8 C 27,8.8 30,9.5 32,10 L 29,19 L 22.5,19 Z" fill={IW_SHADE} />
    <path d="M 16,19 L 13,10 C 17,8 28,8 32,10 L 29,19 Z" fill="none" stroke={IW_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 18,19 C 18,11.5 22.5,9.5 22.5,9.5 C 22.5,9.5 27,11.5 27,19 Z" fill={IW_BLUE} stroke={IW_STROKE} strokeWidth="1.2" />
    <polygon points="22.5,12 24.2,14.5 22.5,17 20.8,14.5" fill={IW_GOLD} />
    <circle cx="22.5" cy="14.5" r="0.8" fill={IW_BODY} />
    <path d="M 21,3.5 L 24,3.5 L 24,5.2 L 26.5,5.2 L 26.5,7 L 24,7 L 24,8.8 L 21,8.8 L 21,7 L 18.5,7 L 18.5,5.2 L 21,5.2 Z" fill={IW_GOLD} stroke={IW_STROKE} strokeWidth="1.2" strokeLinejoin="round" />
  </svg>
);

// Black Illustrated King
export const ibK: React.FC<SvgPieceProps> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 45 45" className={className} aria-label="Black King">
    <rect x="8.5" y="37" width="28" height="3" rx="0.5" fill={IB_BASE} stroke={IB_STROKE} strokeWidth="1.5" />
    <rect x="9.5" y="35" width="26" height="2" rx="0.5" fill={IB_GOLD} stroke={IB_STROKE} strokeWidth="1.2" />
    <path d="M 18,21 L 27,21 L 32.5,35 L 12.5,35 Z" fill={IB_BODY} stroke={IB_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 22.5,21 L 27,21 L 32.5,35 L 22.5,35 Z" fill={IB_SHADE} />
    <path d="M 18,21 L 27,21 L 32.5,35 L 12.5,35 Z" fill="none" stroke={IB_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 14,35 C 15,28 17.5,27 18.5,35" fill={IB_BLUE} stroke={IB_STROKE} strokeWidth="1.1" />
    <path d="M 20,35 C 21,26 24,26 25,35" fill={IB_BLUE} stroke={IB_STROKE} strokeWidth="1.1" />
    <path d="M 26.5,35 C 27.5,27 30,28 31,35" fill={IB_BLUE} stroke={IB_STROKE} strokeWidth="1.1" />
    <polygon points="22.5,23.5 24,25.5 22.5,27.5 21,25.5" fill={IB_GOLD} />
    <circle cx="16" cy="33.5" r="0.75" fill={IB_GOLD} />
    <circle cx="22.5" cy="33.5" r="0.75" fill={IB_GOLD} />
    <circle cx="29" cy="33.5" r="0.75" fill={IB_GOLD} />
    <rect x="16" y="19" width="13" height="2.2" rx="1.1" fill={IB_GOLD} stroke={IB_STROKE} strokeWidth="1.2" />
    <path d="M 16,19 L 13,10 C 17,8 28,8 32,10 L 29,19 Z" fill={IB_BODY} stroke={IB_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 22.5,8.8 C 27,8.8 30,9.5 32,10 L 29,19 L 22.5,19 Z" fill={IB_SHADE} />
    <path d="M 16,19 L 13,10 C 17,8 28,8 32,10 L 29,19 Z" fill="none" stroke={IB_STROKE} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M 18,19 C 18,11.5 22.5,9.5 22.5,9.5 C 22.5,9.5 27,11.5 27,19 Z" fill={IB_BLUE} stroke={IB_STROKE} strokeWidth="1.2" />
    <polygon points="22.5,12 24.2,14.5 22.5,17 20.8,14.5" fill={IB_GOLD} />
    <circle cx="22.5" cy="14.5" r="0.8" fill={IB_BODY} />
    <path d="M 21,3.5 L 24,3.5 L 24,5.2 L 26.5,5.2 L 26.5,7 L 24,7 L 24,8.8 L 21,8.8 L 21,7 L 18.5,7 L 18.5,5.2 L 21,5.2 Z" fill={IB_GOLD} stroke={IB_STROKE} strokeWidth="1.2" strokeLinejoin="round" />
  </svg>
);

export const ILLUSTRATED_2D_PIECES = {
  wP: iwP,
  wN: iwN,
  wB: iwB,
  wR: iwR,
  wQ: iwQ,
  wK: iwK,
  bP: ibP,
  bN: ibN,
  bB: ibB,
  bR: ibR,
  bQ: ibQ,
  bK: ibK,
} as const;

const MARBLE_3D_SRCS: Record<string, string> = {
  wK: '/assets/pieces/marble3d/wK.png',
  wQ: '/assets/pieces/marble3d/wQ.png',
  wR: '/assets/pieces/marble3d/wR.png',
  wB: '/assets/pieces/marble3d/wB.png',
  wN: '/assets/pieces/marble3d/wN.png',
  wP: '/assets/pieces/marble3d/wP.png',
  bK: '/assets/pieces/marble3d/bK.png',
  bQ: '/assets/pieces/marble3d/bQ.png',
  bR: '/assets/pieces/marble3d/bR.png',
  bB: '/assets/pieces/marble3d/bB.png',
  bN: '/assets/pieces/marble3d/bN.png',
  bP: '/assets/pieces/marble3d/bP.png',
};

/**
 * 7 distinct chess piece sets:
 * - classic: Traditional Staunton / Cburnett tournament vector set
 * - neo: Smooth, rounded modern 2D tournament pieces (Chess.com Neo inspired)
 * - alpha: Sharp, bold 2D club-style geometric pieces
 * - clean2d: High-contrast flat 2D Staunton silhouettes with 2.4px crisp outlines & readable internal cut-outs
 * - raised3d: 3D base elevation shadow, stepped pedestal bevel, and specular highlights
 * - illustrated2d: Royal blue & burnished gold illuminated Staunton set with split-tone facets
 * - marble3d: Realistic white & dark charcoal marble pieces with brushed brass accents
 */
export const ChessPiece: React.FC<ChessPieceProps> = ({
  type,
  color,
  styleKey,
  className = 'w-full h-full',
}) => {
  const ctxStyle = useContext(PieceStyleContext);
  const activeStyle = styleKey ?? ctxStyle;
  const isWhite = color === 'w';
  const pieceLabel = `${isWhite ? 'White' : 'Black'} ${
    type === 'p'
      ? 'Pawn'
      : type === 'r'
        ? 'Rook'
        : type === 'n'
          ? 'Knight'
          : type === 'b'
            ? 'Bishop'
            : type === 'q'
              ? 'Queen'
              : 'King'
  }`;

  if (activeStyle === 'marble3d') {
    const marbleKey = `${color}${type.toUpperCase()}`;
    return (
      <img
        src={MARBLE_3D_SRCS[marbleKey]}
        alt={pieceLabel}
        draggable={false}
        className={`${className} object-contain select-none pointer-events-none drop-shadow-[0_2px_2px_rgba(0,0,0,0.34)]`}
      />
    );
  }

  if (activeStyle === 'clean2d') {
    const cleanKey = `${color}${type.toUpperCase()}` as keyof typeof CLEAN_2D_PIECES;
    const CleanPieceComponent = CLEAN_2D_PIECES[cleanKey];
    return <CleanPieceComponent className={className} />;
  }

  if (activeStyle === 'illustrated2d') {
    const illKey = `${color}${type.toUpperCase()}` as keyof typeof ILLUSTRATED_2D_PIECES;
    const IllPieceComponent = ILLUSTRATED_2D_PIECES[illKey];
    return <IllPieceComponent className={className} />;
  }

  if (activeStyle === 'raised3d') {
    const stroke = isWhite ? '#22201d' : '#141311';
    const detailStroke = isWhite ? '#22201d' : '#141311';
    const highlight = '#ffffff';
    const bodyFill = isWhite ? 'url(#r3d-w-body)' : 'url(#r3d-b-body)';
    const baseFill = isWhite ? 'url(#r3d-w-base)' : 'url(#r3d-b-base)';
    const baseShadowOpacity = isWhite ? 0.36 : 0.46;

    const defs = (
      <defs>
        {isWhite ? (
          <>
            <linearGradient id="r3d-w-body" x1="0.15" y1="0.0" x2="0.85" y2="1.0">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="40%" stopColor="#f7f5ed" />
              <stop offset="80%" stopColor="#e2ded2" />
              <stop offset="100%" stopColor="#cbc5b5" />
            </linearGradient>
            <linearGradient id="r3d-w-base" x1="0.0" y1="0.0" x2="0.0" y2="1.0">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#ded9cb" />
              <stop offset="100%" stopColor="#aba393" />
            </linearGradient>
          </>
        ) : (
          <>
            <linearGradient id="r3d-b-body" x1="0.15" y1="0.0" x2="0.85" y2="1.0">
              <stop offset="0%" stopColor="#54504b" />
              <stop offset="40%" stopColor="#3c3834" />
              <stop offset="80%" stopColor="#272522" />
              <stop offset="100%" stopColor="#1a1917" />
            </linearGradient>
            <linearGradient id="r3d-b-base" x1="0.0" y1="0.0" x2="0.0" y2="1.0">
              <stop offset="0%" stopColor="#3d3a36" />
              <stop offset="60%" stopColor="#242220" />
              <stop offset="100%" stopColor="#121110" />
            </linearGradient>
          </>
        )}
      </defs>
    );

    switch (type) {
      case 'p':
        return (
          <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
            {defs}
            <ellipse cx="22.5" cy="40.5" rx="13" ry="2" fill="#000000" opacity={baseShadowOpacity} />
            <rect x="9.5" y="37" width="26" height="3" rx="1.5" fill={baseFill} stroke={stroke} strokeWidth="1.6" />
            <rect x="11.5" y="34.2" width="22" height="3.2" rx="1.2" fill={bodyFill} stroke={stroke} strokeWidth="1.6" />
            <path d="M 12.5,35 L 32.5,35" stroke={highlight} strokeWidth="1.2" strokeLinecap="round" opacity={isWhite ? 0.9 : 0.25} />
            <path
              d="M 17.5,19 C 17.2,24 19.5,27.5 22.5,29 C 25.5,27.5 27.8,24 27.5,19 L 28.5,19 C 29.5,25 26,29.5 31.5,32.5 L 32.5,34.5 L 12.5,34.5 L 13.5,32.5 C 19,29.5 15.5,25 16.5,19 Z"
              fill={bodyFill}
              stroke={stroke}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <ellipse cx="22.5" cy="18.5" rx="6.2" ry="1.4" fill={bodyFill} stroke={stroke} strokeWidth="1.5" />
            <circle cx="22.5" cy="11.5" r="5.6" fill={bodyFill} stroke={stroke} strokeWidth="1.7" />
            <circle cx="20.8" cy="9.8" r="1.8" fill={highlight} opacity={isWhite ? 0.75 : 0.25} />
          </svg>
        );

      case 'r':
        return (
          <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
            {defs}
            <ellipse cx="22.5" cy="40.5" rx="14.5" ry="2.2" fill="#000000" opacity={baseShadowOpacity} />
            <rect x="8.5" y="36.8" width="28" height="3.2" rx="1.6" fill={baseFill} stroke={stroke} strokeWidth="1.6" />
            <rect x="10.5" y="34" width="24" height="3.2" rx="1.3" fill={bodyFill} stroke={stroke} strokeWidth="1.6" />
            <path d="M 11.5,34.8 L 33.5,34.8" stroke={highlight} strokeWidth="1.2" strokeLinecap="round" opacity={isWhite ? 0.9 : 0.25} />
            <path
              d="M 10.5,14 L 34.5,14 L 32.5,17.5 L 31.5,30.5 L 33.5,34 L 11.5,34 L 13.5,30.5 L 12.5,17.5 Z"
              fill={bodyFill}
              stroke={stroke}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path
              d="M 10.5,14 L 10.5,9.5 L 15,9.5 L 15,12 L 19,12 L 19,9.5 L 26,9.5 L 26,12 L 30,12 L 30,9.5 L 34.5,9.5 L 34.5,14 Z"
              fill={bodyFill}
              stroke={stroke}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path d="M 11,14.5 L 34,14.5 M 13.2,17.5 L 31.8,17.5 M 13.5,30.5 L 31.5,30.5" stroke={detailStroke} strokeWidth="1.3" strokeLinecap="round" />
            <path d="M 11,10.2 L 34,10.2" stroke={highlight} strokeWidth="1.0" strokeLinecap="round" opacity={isWhite ? 0.8 : 0.22} />
          </svg>
        );

      case 'n':
        return (
          <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
            {defs}
            <ellipse cx="22.5" cy="40.5" rx="14.5" ry="2.2" fill="#000000" opacity={baseShadowOpacity} />
            <rect x="8.8" y="36.8" width="27.4" height="3.2" rx="1.6" fill={baseFill} stroke={stroke} strokeWidth="1.6" />
            <rect x="10.8" y="34" width="23.4" height="3.2" rx="1.3" fill={bodyFill} stroke={stroke} strokeWidth="1.6" />
            <path d="M 11.8,34.8 L 33.2,34.8" stroke={highlight} strokeWidth="1.2" strokeLinecap="round" opacity={isWhite ? 0.9 : 0.25} />
            <path
              d="M 13.5,34 C 14.5,29.8 17,27.5 21.5,23.8 C 22.8,22.6 22.4,19.8 21.2,18.8 C 18.8,20.5 16.5,22.2 14,23.6 C 12.2,24.6 10.2,25.2 8.4,24.2 C 6.6,23.2 6.8,20.2 8.5,17.2 C 10.4,14 12.8,11.2 14.8,9.5 C 14.6,7.6 15.2,6.2 16.6,5.8 C 17.8,6.6 18.6,7.8 19.2,8.5 C 20,6.8 21.2,5.8 22.8,5.8 C 23.6,7 23.8,8.4 23.6,9.4 C 31.2,10.6 36.2,17 35.8,34 Z"
              fill={bodyFill}
              stroke={stroke}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <circle cx="14.8" cy="13.5" r="1.3" fill={detailStroke} />
            <circle cx="14.4" cy="13.1" r="0.5" fill={highlight} opacity={0.85} />
            <path d="M 9.5,22 C 10.5,23 12,23 13.5,22" fill="none" stroke={detailStroke} strokeWidth="1.3" strokeLinecap="round" />
            <path d="M 25.5,11.8 C 30.8,14.2 33.2,20.2 32.8,30.2" fill="none" stroke={detailStroke} strokeWidth="1.4" strokeLinecap="round" />
            <path d="M 24.5,10 C 29.5,12.5 32,18.5 31.8,27" fill="none" stroke={highlight} strokeWidth="1.1" strokeLinecap="round" opacity={isWhite ? 0.8 : 0.3} />
          </svg>
        );

      case 'b':
        return (
          <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
            {defs}
            <ellipse cx="22.5" cy="40.5" rx="14" ry="2.2" fill="#000000" opacity={baseShadowOpacity} />
            <rect x="9" y="36.8" width="27" height="3.2" rx="1.6" fill={baseFill} stroke={stroke} strokeWidth="1.6" />
            <rect x="11" y="34" width="23" height="3.2" rx="1.3" fill={bodyFill} stroke={stroke} strokeWidth="1.6" />
            <path d="M 12,34.8 L 33,34.8" stroke={highlight} strokeWidth="1.2" strokeLinecap="round" opacity={isWhite ? 0.9 : 0.25} />
            <path
              d="M 22.5,9.5 C 14.5,13.8 13.5,22.2 17.5,26.8 L 15,30.8 L 30,30.8 L 27.5,26.8 C 31.5,22.2 30.5,13.8 22.5,9.5 Z"
              fill={bodyFill}
              stroke={stroke}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path d="M 13.5,30.8 L 11,34.2 L 34,34.2 L 31.5,30.8 Z" fill={bodyFill} stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M 23.5,14 L 18.5,19" stroke={detailStroke} strokeWidth="2.1" strokeLinecap="round" />
            <path d="M 24.2,14.7 L 19.2,19.7" stroke={highlight} strokeWidth="1.1" strokeLinecap="round" opacity={0.75} />
            <circle cx="22.5" cy="7.2" r="2.3" fill={bodyFill} stroke={stroke} strokeWidth="1.6" />
            <circle cx="21.7" cy="6.4" r="0.75" fill={highlight} opacity={isWhite ? 0.85 : 0.35} />
          </svg>
        );

      case 'q':
        return (
          <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
            {defs}
            <ellipse cx="22.5" cy="40.5" rx="15" ry="2.4" fill="#000000" opacity={baseShadowOpacity} />
            <rect x="8.5" y="36.8" width="28" height="3.2" rx="1.6" fill={baseFill} stroke={stroke} strokeWidth="1.6" />
            <rect x="10.5" y="34" width="24" height="3.2" rx="1.3" fill={bodyFill} stroke={stroke} strokeWidth="1.6" />
            <path d="M 11.5,34.8 L 33.5,34.8" stroke={highlight} strokeWidth="1.2" strokeLinecap="round" opacity={isWhite ? 0.9 : 0.25} />
            <path
              d="M 11,31 L 7.6,14.8 L 14.5,24 L 14.6,11.5 L 20,23.8 L 22.5,10.2 L 25,23.8 L 30.4,11.5 L 30.5,24 L 37.4,14.8 L 34,31 Z"
              fill={bodyFill}
              stroke={stroke}
              strokeWidth="1.7"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <path d="M 11,31 C 16.5,29.3 28.5,29.3 34,31 L 34.8,34.2 L 10.2,34.2 Z" fill={bodyFill} stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M 11.5,31 L 33.5,31" stroke={detailStroke} strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="7" cy="12.8" r="2.1" fill={bodyFill} stroke={stroke} strokeWidth="1.5" />
            <circle cx="6.4" cy="12.1" r="0.7" fill={highlight} opacity={isWhite ? 0.8 : 0.3} />
            <circle cx="14" cy="9.3" r="2.1" fill={bodyFill} stroke={stroke} strokeWidth="1.5" />
            <circle cx="13.4" cy="8.6" r="0.7" fill={highlight} opacity={isWhite ? 0.8 : 0.3} />
            <circle cx="22.5" cy="7.8" r="2.2" fill={bodyFill} stroke={stroke} strokeWidth="1.5" />
            <circle cx="21.8" cy="7.1" r="0.75" fill={highlight} opacity={isWhite ? 0.8 : 0.3} />
            <circle cx="31" cy="9.3" r="2.1" fill={bodyFill} stroke={stroke} strokeWidth="1.5" />
            <circle cx="30.4" cy="8.6" r="0.7" fill={highlight} opacity={isWhite ? 0.8 : 0.3} />
            <circle cx="38" cy="12.8" r="2.1" fill={bodyFill} stroke={stroke} strokeWidth="1.5" />
            <circle cx="37.4" cy="12.1" r="0.7" fill={highlight} opacity={isWhite ? 0.8 : 0.3} />
          </svg>
        );

      case 'k':
        return (
          <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
            {defs}
            <ellipse cx="22.5" cy="40.5" rx="14.8" ry="2.4" fill="#000000" opacity={baseShadowOpacity} />
            <rect x="8.8" y="36.8" width="27.4" height="3.2" rx="1.6" fill={baseFill} stroke={stroke} strokeWidth="1.6" />
            <rect x="10.8" y="34" width="23.4" height="3.2" rx="1.3" fill={bodyFill} stroke={stroke} strokeWidth="1.6" />
            <path d="M 11.8,34.8 L 33.2,34.8" stroke={highlight} strokeWidth="1.2" strokeLinecap="round" opacity={isWhite ? 0.9 : 0.25} />
            <path
              d="M 12.2,31 C 7,25 7.5,17.5 13,15.5 C 17.5,14 21.2,17 22.5,22.5 C 23.8,17 27.5,14 32,15.5 C 37.5,17.5 38,25 32.8,31 Z"
              fill={bodyFill}
              stroke={stroke}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path d="M 12.2,31 L 32.8,31 L 34,34.2 L 11,34.2 Z" fill={bodyFill} stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M 19,15.5 C 18.5,12.2 20.5,10.8 22.5,10.8 C 24.5,10.8 26.5,12.2 26,15.5 Z" fill={bodyFill} stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
            <path
              d="M 21.2,4.8 L 23.8,4.8 L 23.8,6.6 L 26.5,6.6 L 26.5,8.6 L 23.8,8.6 L 23.8,11.2 L 21.2,11.2 L 21.2,8.6 L 18.5,8.6 L 18.5,6.6 L 21.2,6.6 Z"
              fill={bodyFill}
              stroke={stroke}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path d="M 13,28.5 C 18,26.2 27,26.2 32,28.5 M 22.5,22.5 L 22.5,28" stroke={detailStroke} strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        );
    }
  }

  if (activeStyle === 'neo') {
    const fill = isWhite ? '#f8f7f2' : '#2f2d2a';
    const shade = isWhite ? '#e2dfd5' : '#211f1d';
    const stroke = isWhite ? '#3b3732' : '#181614';
    const detail = isWhite ? '#5e5952' : '#d8d4ca';

    switch (type) {
      case 'p':
        return (
          <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
            <circle cx="22.5" cy="13.5" r="5" fill={fill} stroke={stroke} strokeWidth="1.25" />
            <path
              d="M 18.5,18.2 C 16.2,20.5 16,23.8 18.2,26.2 L 13.8,33.5 C 12.2,35.2 11.8,36.8 11.8,38.5 L 33.2,38.5 C 33.2,36.8 32.8,35.2 31.2,33.5 L 26.8,26.2 C 29,23.8 28.8,20.5 26.5,18.2 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <rect x="11" y="36.2" width="23" height="3.2" rx="1.6" fill={shade} stroke={stroke} strokeWidth="1.15" />
          </svg>
        );
      case 'r':
        return (
          <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
            <path
              d="M 12,10 L 16,10 L 16,12.5 L 20,12.5 L 20,10 L 25,10 L 25,12.5 L 29,12.5 L 29,10 L 33,10 L 33,16.5 L 29.8,19 L 29.8,31.5 L 33,34.5 L 33,38.5 L 12,38.5 L 12,34.5 L 15.2,31.5 L 15.2,19 L 12,16.5 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <rect x="10.5" y="36" width="24" height="3.4" rx="1.7" fill={shade} stroke={stroke} strokeWidth="1.15" />
            <path d="M 15.6,19.2 L 29.4,19.2 M 15.6,31.4 L 29.4,31.4" stroke={detail} strokeWidth="1.15" strokeLinecap="round" />
          </svg>
        );
      case 'n':
        return (
          <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
            <path
              d="M 14.5,35.5 C 15.5,28.5 22,26 22,20 C 19.2,21.8 15.6,24.8 13,25.5 C 10.2,26.2 8.2,24.2 8.5,21.5 C 8.8,18.2 13.2,13.5 16.5,11 C 16.2,9 17.2,7.2 18.8,6.8 C 20.2,7.8 21,9.4 21.5,9.6 C 28.8,9.8 35.5,16.2 35.2,35.5 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <circle cx="15.2" cy="15.2" r="1.35" fill={detail} />
            <path
              d="M 24.5,12.5 C 29.5,14.5 32.5,20.5 32.2,33"
              fill="none"
              stroke={detail}
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <rect x="10.5" y="35.8" width="24.5" height="3.5" rx="1.75" fill={shade} stroke={stroke} strokeWidth="1.15" />
          </svg>
        );
      case 'b':
        return (
          <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
            <circle cx="22.5" cy="7.8" r="2.6" fill={fill} stroke={stroke} strokeWidth="1.2" />
            <path
              d="M 22.5,10.5 C 14.2,14.8 13.8,24.8 18,28.8 L 15,34.5 L 30,34.5 L 27,28.8 C 31.2,24.8 30.8,14.8 22.5,10.5 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <path d="M 22.5,16.5 L 22.5,22.5 M 19.5,19.5 L 25.5,19.5" stroke={detail} strokeWidth="1.5" strokeLinecap="round" />
            <path d="M 10,36.8 C 14.5,35 19.5,37.2 22.5,35.4 C 25.5,37.2 30.5,35 35,36.8 C 36.2,37.4 36.2,39.2 34.4,39.2 L 10.6,39.2 C 8.8,39.2 8.8,37.4 10,36.8 Z" fill={shade} stroke={stroke} strokeWidth="1.15" />
          </svg>
        );
      case 'q':
        return (
          <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
            <circle cx="8" cy="13" r="2.2" fill={fill} stroke={stroke} strokeWidth="1.15" />
            <circle cx="15" cy="9.5" r="2.2" fill={fill} stroke={stroke} strokeWidth="1.15" />
            <circle cx="22.5" cy="8.2" r="2.3" fill={fill} stroke={stroke} strokeWidth="1.15" />
            <circle cx="30" cy="9.5" r="2.2" fill={fill} stroke={stroke} strokeWidth="1.15" />
            <circle cx="37" cy="13" r="2.2" fill={fill} stroke={stroke} strokeWidth="1.15" />
            <path
              d="M 12.2,34.5 L 8.5,15.5 L 15.2,24.5 L 15.5,12 L 20.4,24 L 22.5,10.8 L 24.6,24 L 29.5,12 L 29.8,24.5 L 36.5,15.5 L 32.8,34.5 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <rect x="10.5" y="34.8" width="24" height="4" rx="2" fill={shade} stroke={stroke} strokeWidth="1.15" />
            <path d="M 13.5,31.2 C 18.5,29.8 26.5,29.8 31.5,31.2" stroke={detail} strokeWidth="1.2" strokeLinecap="round" fill="none" />
          </svg>
        );
      case 'k':
        return (
          <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
            <path d="M 22.5,6.5 L 22.5,13.5 M 19.2,9.2 L 25.8,9.2" stroke={stroke} strokeWidth="2.1" strokeLinecap="round" />
            <path
              d="M 13,34.5 C 9,29.5 6.8,22.5 11.2,17.8 C 15.2,13.8 20.8,17.2 22.5,22.5 C 24.2,17.2 29.8,13.8 33.8,17.8 C 38.2,22.5 36,29.5 32,34.5 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <path
              d="M 19,17.5 C 18.5,14.2 20.4,12.2 22.5,12.2 C 24.6,12.2 26.5,14.2 26,17.5"
              fill={fill}
              stroke={stroke}
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <rect x="10.8" y="34.8" width="23.4" height="4" rx="2" fill={shade} stroke={stroke} strokeWidth="1.15" />
            <path d="M 13.5,31.2 C 19,29.5 26,29.5 31.5,31.2" stroke={detail} strokeWidth="1.2" strokeLinecap="round" fill="none" />
          </svg>
        );
    }
  }

  if (activeStyle === 'alpha') {
    const fill = isWhite ? '#ffffff' : '#141311';
    const stroke = isWhite ? '#141311' : '#0a0a09';
    const detail = isWhite ? '#141311' : '#f2efe9';

    switch (type) {
      case 'p':
        return (
          <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
            <path
              d="M 22.5,9.5 L 26.8,14.2 L 24.8,18 L 28.5,25.5 L 25.5,29.5 L 33.5,38.5 L 11.5,38.5 L 19.5,29.5 L 16.5,25.5 L 20.2,18 L 18.2,14.2 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth="1.85"
              strokeLinejoin="miter"
            />
            <path d="M 14.5,35.5 L 30.5,35.5" stroke={detail} strokeWidth="1.4" strokeLinecap="square" />
          </svg>
        );
      case 'r':
        return (
          <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
            <path
              d="M 10,9 L 15,9 L 15,12.5 L 19.5,12.5 L 19.5,9 L 25.5,9 L 25.5,12.5 L 30,12.5 L 30,9 L 35,9 L 35,16 L 31,18.5 L 31,31 L 35.5,35 L 35.5,39 L 9.5,39 L 9.5,35 L 14,31 L 14,18.5 L 10,16 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth="1.85"
              strokeLinejoin="miter"
            />
            <path d="M 14,18.5 L 31,18.5 M 14,31 L 31,31 M 11,35.5 L 34,35.5" stroke={detail} strokeWidth="1.3" />
          </svg>
        );
      case 'n':
        return (
          <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
            <path
              d="M 12,38.5 L 14.5,33 L 22,25 L 14.5,27.5 L 8.5,25 L 7.5,20.5 L 14,12.5 L 14.5,7.5 L 19,10.2 L 22,7 L 24.5,10.5 L 32.5,13.5 L 37,22 L 36,38.5 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth="1.85"
              strokeLinejoin="miter"
            />
            <polygon points="14.5,15.5 16.5,14.5 16.5,16.8" fill={detail} />
            <path d="M 26,13.5 L 32.5,22 L 32,34.5 M 13,35.2 L 35,35.2" stroke={detail} strokeWidth="1.35" fill="none" />
          </svg>
        );
      case 'b':
        return (
          <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
            <polygon points="22.5,5.5 25,8.5 22.5,11.5 20,8.5" fill={fill} stroke={stroke} strokeWidth="1.5" />
            <path
              d="M 22.5,11.5 L 31.5,20.5 L 27.5,29.5 L 35,36 L 35,39 L 10,39 L 10,36 L 17.5,29.5 L 13.5,20.5 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth="1.85"
              strokeLinejoin="miter"
            />
            <path d="M 20.5,17.5 L 25.5,22.5 M 17.5,29.5 L 27.5,29.5 M 12,35.5 L 33,35.5" stroke={detail} strokeWidth="1.4" />
          </svg>
        );
      case 'q':
        return (
          <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
            <path
              d="M 6,12.5 L 13.5,22.5 L 13.5,9.5 L 19.5,22 L 22.5,8 L 25.5,22 L 31.5,9.5 L 31.5,22.5 L 39,12.5 L 33.5,31 L 35.5,38.5 L 9.5,38.5 L 11.5,31 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth="1.85"
              strokeLinejoin="miter"
            />
            <path d="M 11.5,31 L 33.5,31 M 10.5,35 L 34.5,35" stroke={detail} strokeWidth="1.4" />
          </svg>
        );
      case 'k':
        return (
          <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
            <path d="M 22.5,5.5 L 22.5,13.5 M 18.5,9 L 26.5,9" stroke={stroke} strokeWidth="2.3" strokeLinecap="square" />
            <path
              d="M 22.5,13.5 L 26.5,17.5 L 24,22 L 31.5,15 L 39,21 L 33.5,31 L 35,38.5 L 10,38.5 L 11.5,31 L 6,21 L 13.5,15 L 21,22 L 18.5,17.5 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth="1.85"
              strokeLinejoin="miter"
            />
            <path d="M 11.5,31 L 33.5,31 M 10.5,35 L 34.5,35" stroke={detail} strokeWidth="1.4" />
          </svg>
        );
    }
  }

  // Classic Staunton / Cburnett-inspired crisp inline SVG chess pieces (default)
  const fill = isWhite ? '#ffffff' : '#1f1e1b';
  const stroke = isWhite ? '#1b1a17' : '#12110f';
  const detailStroke = isWhite ? '#1b1a17' : '#e6e4de';
  const accentFill = isWhite ? '#d9d7d0' : '#3a3833';

  switch (type) {
    case 'p':
      return (
        <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
          <path
            d="M 22.5,9 C 19.5,9 17.2,11.3 17.2,14.2 C 17.2,15.8 17.9,17.2 19,18.2 C 16.5,19.7 15,22.4 15,25.3 C 15,27.5 15.9,29.5 17.4,30.9 L 13.5,35.5 C 12.2,36.8 11.5,38 11.5,39.5 L 33.5,39.5 C 33.5,38 32.8,36.8 31.5,35.5 L 27.6,30.9 C 29.1,29.5 30,27.5 30,25.3 C 30,22.4 28.5,19.7 26,18.2 C 27.1,17.2 27.8,15.8 27.8,14.2 C 27.8,11.3 25.5,9 22.5,9 z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M 14,36.5 L 31,36.5" stroke={detailStroke} strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );

    case 'r':
      return (
        <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
          <g fill={fill} stroke={stroke} strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 9,39 L 36,39 L 36,36 L 9,36 L 9,39 z" />
            <path d="M 12,36 L 12,32 L 33,32 L 33,36 L 12,36 z" />
            <path d="M 14,29.5 L 14,16.5 L 31,16.5 L 31,29.5 L 14,29.5 z" />
            <path d="M 11,14 L 11,9 L 15,9 L 15,11 L 20,11 L 20,9 L 25,9 L 25,11 L 30,11 L 30,9 L 34,9 L 34,14 L 11,14 z" />
            <path d="M 34,14 L 31,16.5 L 14,16.5 L 11,14" />
            <path d="M 31,29.5 L 32.5,32 L 12.5,32 L 14,29.5" />
          </g>
          {!isWhite && (
            <g stroke={detailStroke} strokeWidth="1.15" strokeLinecap="round">
              <path d="M 14.5,16.5 L 30.5,16.5" />
              <path d="M 14.5,29.5 L 30.5,29.5" />
              <path d="M 12.5,32 L 32.5,32" />
              <path d="M 12,36 L 33,36" />
            </g>
          )}
        </svg>
      );

    case 'n':
      return (
        <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
          <g fill="none" stroke={stroke} strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M 22,10 C 32.5,11 38.5,18 38,39 L 15,39 C 15,30 25,32.5 23,18"
              fill={fill}
            />
            <path
              d="M 24,18 C 24.38,20.91 18.45,25.37 16,27 C 13,29 13.18,31.34 11,31 C 9.958,30.06 12.41,27.96 11,28 C 10,28 11.19,29.23 10,30 C 9,30 5.997,31 6,26 C 6,24 12,14 12,14 C 12,14 13.89,12.1 14,10.5 C 13.27,9.506 13.5,8.5 13.5,7.5 C 14.5,6.5 16.5,10 16.5,10 L 18.5,10 C 18.5,10 19.28,8.008 21,7 C 22,7 22,10 22,10"
              fill={fill}
            />
            <path d="M 9,39 L 38,39 L 38,36 L 9,36 L 9,39 z" fill={fill} />
          </g>
          <circle cx="15" cy="15.5" r="1.2" fill={detailStroke} />
          <path
            d="M 9.5,25.5 A 0.5,0.5 0 1 1 8.5,25.5 A 0.5,0.5 0 1 1 9.5,25.5 z"
            fill={detailStroke}
          />
          {!isWhite && (
            <path
              d="M 24.5,10.8 C 31.2,12.2 35.8,18.2 35.6,35"
              fill="none"
              stroke={detailStroke}
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          )}
        </svg>
      );

    case 'b':
      return (
        <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
          <g fill={fill} stroke={stroke} strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 9,36 C 12.39,35.03 19.11,36.43 22.5,34 C 25.89,36.43 32.61,35.03 36,36 C 36,36 37.65,36.54 39,38 C 38.32,38.97 37.35,38.99 36,38.5 C 32.61,37.53 25.89,38.96 22.5,37.5 C 19.11,38.96 12.39,37.53 9,38.5 C 7.646,38.99 6.677,38.97 6,38 C 7.354,36.06 9,36 9,36 z" />
            <path d="M 15,32 C 17.5,34.5 27.5,34.5 30,32 C 30.5,30.5 30,30 30,30 C 30,27.5 27.5,26 27.5,26 C 33,24.5 33.5,14.5 22.5,10.5 C 11.5,14.5 12,24.5 17.5,26 C 17.5,26 15,27.5 15,30 C 15,30 14.5,30.5 15,32 z" />
            <circle cx="22.5" cy="8" r="2.5" />
          </g>
          <g stroke={detailStroke} strokeWidth="1.35" strokeLinecap="round" fill="none">
            <path d="M 17.5,26 L 27.5,26" />
            <path d="M 15,30 L 30,30" />
            <path d="M 22.5,15.5 L 22.5,20.5" />
            <path d="M 20,18 L 25,18" />
          </g>
        </svg>
      );

    case 'q':
      return (
        <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
          <g fill={fill} stroke={stroke} strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="6" cy="12" r="2.4" />
            <circle cx="14" cy="9" r="2.4" />
            <circle cx="22.5" cy="8" r="2.4" />
            <circle cx="31" cy="9" r="2.4" />
            <circle cx="39" cy="12" r="2.4" />
            <path d="M 9,26 C 17.5,24.5 30,24.5 36,26 L 38.5,13.5 L 31,25 L 30.7,10.9 L 25.5,24.5 L 22.5,10 L 19.5,24.5 L 14.3,10.9 L 14,25 L 6.5,13.5 L 9,26 z" />
            <path d="M 9,26 C 9,28 10.5,28 11.5,30 C 12.5,31.5 12.5,31 12,33.5 C 10.5,34.5 10.5,36 10.5,36 C 9,37.5 11,38.5 11,38.5 C 17.5,39.5 27.5,39.5 34,38.5 C 34,38.5 35.5,37.5 34,36 C 34,36 34.5,34.5 33,33.5 C 32.5,31 32.5,31.5 33.5,30 C 34.5,28 36,28 36,26 C 27.5,24.5 17.5,24.5 9,26 z" />
          </g>
          <g fill="none" stroke={detailStroke} strokeWidth="1.2" strokeLinecap="round">
            <path d="M 11.5,30 C 15,29 30,29 33.5,30" />
            <path d="M 12,33.5 C 18,32.5 27,32.5 33,33.5" />
          </g>
          <circle cx="22.5" cy="27.2" r="1.1" fill={accentFill} stroke={detailStroke} strokeWidth="0.9" />
        </svg>
      );

    case 'k':
      return (
        <svg viewBox="0 0 45 45" className={className} aria-label={pieceLabel}>
          <g fill="none" stroke={stroke} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 22.5,11.63 L 22.5,6" />
            <path d="M 20,8 L 25,8" />
          </g>
          <g fill={fill} stroke={stroke} strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 22.5,25 C 22.5,25 27,17.5 25.5,14.5 C 25.5,14.5 24.5,12 22.5,12 C 20.5,12 19.5,14.5 19.5,14.5 C 18,17.5 22.5,25 22.5,25" />
            <path d="M 11.5,37 C 17,40.5 27,40.5 32.5,37 L 32.5,30 C 32.5,30 41.5,25.5 38.5,19.5 C 34.5,13 25,16 22.5,23.5 L 22.5,27 L 22.5,23.5 C 19,16 9.5,13 6.5,19.5 C 3.5,25.5 11.5,29.5 11.5,29.5 L 11.5,37 z" />
          </g>
          <g fill="none" stroke={detailStroke} strokeWidth="1.25" strokeLinecap="round">
            <path d="M 11.5,30 C 17,27 27,27 32.5,30" />
            <path d="M 11.5,33.5 C 17,30.5 27,30.5 32.5,33.5" />
            <path d="M 11.5,37 C 17,34 27,34 32.5,37" />
          </g>
        </svg>
      );
  }
};
