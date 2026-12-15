declare module 'chess.js' {
  export type PieceColor = 'w' | 'b';
  export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
  export type PromotionPieceType = 'n' | 'b' | 'r' | 'q';

  export type Square =
    | 'a8' | 'b8' | 'c8' | 'd8' | 'e8' | 'f8' | 'g8' | 'h8'
    | 'a7' | 'b7' | 'c7' | 'd7' | 'e7' | 'f7' | 'g7' | 'h7'
    | 'a6' | 'b6' | 'c6' | 'd6' | 'e6' | 'f6' | 'g6' | 'h6'
    | 'a5' | 'b5' | 'c5' | 'd5' | 'e5' | 'f5' | 'g5' | 'h5'
    | 'a4' | 'b4' | 'c4' | 'd4' | 'e4' | 'f4' | 'g4' | 'h4'
    | 'a3' | 'b3' | 'c3' | 'd3' | 'e3' | 'f3' | 'g3' | 'h3'
    | 'a2' | 'b2' | 'c2' | 'd2' | 'e2' | 'f2' | 'g2' | 'h2'
    | 'a1' | 'b1' | 'c1' | 'd1' | 'e1' | 'f1' | 'g1' | 'h1';

  export interface Piece {
    type: PieceType;
    color: PieceColor;
  }

  export interface Move {
    color: PieceColor;
    from: Square;
    to: Square;
    flags: string;
    piece: PieceType;
    san: string;
    captured?: PieceType;
    promotion?: PromotionPieceType;
  }

  export interface ShortMove {
    from: Square;
    to: Square;
    promotion?: PromotionPieceType;
  }

  export interface ChessInstance {
    fen(): string;
    load(fen: string): boolean;
    reset(): void;
    clear(): void;
    put(piece: Piece, square: Square): boolean;
    get(square: Square): Piece | null;
    remove(square: Square): Piece | null;
    board(): Array<Array<{ type: PieceType; color: PieceColor; square: Square } | null>>;
    turn(): PieceColor;
    move(move: string | ShortMove, options?: { sloppy?: boolean }): Move | null;
    undo(): Move | null;
    moves(): string[];
    moves(options: { verbose: true; square?: Square }): Move[];
    moves(options: { verbose?: false; square?: Square }): string[];
    in_check(): boolean;
    in_checkmate(): boolean;
    in_stalemate(): boolean;
    in_draw(): boolean;
    in_threefold_repetition(): boolean;
    insufficient_material(): boolean;
    game_over(): boolean;
    pgn(options?: { max_width?: number; newline_char?: string }): string;
    load_pgn(pgn: string, options?: { sloppy?: boolean; newline_char?: string }): boolean;
    history(): string[];
    history(options: { verbose: true }): Move[];
    history(options: { verbose?: false }): string[];
    header(...args: string[]): Record<string, string | undefined>;
    validate_fen(fen: string): { valid: boolean; error_number: number; error: string };
    ascii(): string;
  }

  export const Chess: {
    new (fen?: string): ChessInstance;
    (fen?: string): ChessInstance;
  };
}
