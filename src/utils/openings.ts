import { Chess } from 'chess.js';
import type { GameMoveRecord } from '../types/chessApp';

export interface OpeningMatch {
  eco: string;
  name: string;
  matchedPly: number;
}

interface RawOpeningEntry {
  eco: string;
  name: string;
  moves: string;
}

// Comprehensive A00-E99 ECO opening repertoire with common sub-variations
const OPENING_ENTRIES: RawOpeningEntry[] = [
  // ================= A00 - A39: Flank Openings =================
  { eco: 'A00', name: "Polish (Orangutan) Opening", moves: 'b4' },
  { eco: 'A00', name: "Grob's Attack", moves: 'g4' },
  { eco: 'A00', name: "Saragossa Opening", moves: 'c3' },
  { eco: 'A00', name: "Van't Kruijs Opening", moves: 'e3' },
  { eco: 'A00', name: "Anderssen's Opening", moves: 'a3' },
  { eco: 'A01', name: "Nimzowitsch-Larsen Attack", moves: 'b3' },
  { eco: 'A01', name: "Nimzowitsch-Larsen Attack: Classical", moves: 'b3 e5 Bb2 Nc6' },
  { eco: 'A02', name: "Bird's Opening", moves: 'f4' },
  { eco: 'A02', name: "Bird's Opening: From's Gambit", moves: 'f4 e5' },
  { eco: 'A03', name: "Bird's Opening: Classical", moves: 'f4 d5' },
  { eco: 'A04', name: "Réti Opening", moves: 'Nf3' },
  { eco: 'A06', name: "Réti Opening: Old Indian Attack", moves: 'Nf3 d5' },
  { eco: 'A07', name: "King's Indian Attack", moves: 'Nf3 d5 g3' },
  { eco: 'A08', name: "King's Indian Attack: French Variation", moves: 'Nf3 d5 g3 c5 Bg2 Nc6 d3 e6' },
  { eco: 'A09', name: "Réti Opening: Advance Variation", moves: 'Nf3 d5 c4' },
  { eco: 'A09', name: "Réti Opening: Accepted", moves: 'Nf3 d5 c4 dxc4' },
  { eco: 'A10', name: "English Opening", moves: 'c4' },
  { eco: 'A11', name: "English Opening: Caro-Kann Defensive System", moves: 'c4 c6' },
  { eco: 'A13', name: "English Opening: Agincourt Defense", moves: 'c4 e6' },
  { eco: 'A15', name: "English Opening: Anglo-Indian Defense", moves: 'c4 Nf6' },
  { eco: 'A16', name: "English Opening: Anglo-Grünfeld", moves: 'c4 Nf6 Nc3 d5' },
  { eco: 'A20', name: "English Opening: Reversed Sicilian", moves: 'c4 e5' },
  { eco: 'A21', name: "English Opening: Reversed Sicilian", moves: 'c4 e5 Nc3' },
  { eco: 'A22', name: "English Opening: Bremen System", moves: 'c4 e5 Nc3 Nf6' },
  { eco: 'A25', name: "English Opening: Closed System", moves: 'c4 e5 Nc3 Nc6' },
  { eco: 'A26', name: "English Opening: Botvinnik System", moves: 'c4 e5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6 e4' },
  { eco: 'A28', name: "English Opening: Four Knights System", moves: 'c4 e5 Nc3 Nf6 Nf3 Nc6' },
  { eco: 'A29', name: "English Opening: Four Knights, Kingside Fianchetto", moves: 'c4 e5 Nc3 Nf6 Nf3 Nc6 g3' },
  { eco: 'A30', name: "English Opening: Symmetrical Variation", moves: 'c4 c5' },
  { eco: 'A31', name: "English Opening: Symmetrical, Benoni Formation", moves: 'c4 c5 Nf3 Nf6 d4' },
  { eco: 'A34', name: "English Opening: Symmetrical, Three Knights", moves: 'c4 c5 Nc3 Nc6' },
  { eco: 'A36', name: "English Opening: Symmetrical, Ultra-Symmetrical", moves: 'c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7' },

  // ================= A40 - A99: Queen's Pawn / Benoni / Dutch =================
  { eco: 'A40', name: "Queen's Pawn Opening", moves: 'd4' },
  { eco: 'A40', name: "Queen's Pawn: Englund Gambit", moves: 'd4 e5' },
  { eco: 'A41', name: "Queen's Pawn: Wade Defense", moves: 'd4 d6 Nf3 Bg4' },
  { eco: 'A43', name: "Old Benoni Defense", moves: 'd4 c5' },
  { eco: 'A45', name: "Trompowsky Attack", moves: 'd4 Nf6 Bg5' },
  { eco: 'A45', name: "Trompowsky Attack: Classical", moves: 'd4 Nf6 Bg5 e6' },
  { eco: 'A45', name: "Trompowsky Attack: Sharp Variation", moves: 'd4 Nf6 Bg5 Ne4' },
  { eco: 'A46', name: "Torre Attack", moves: 'd4 Nf6 Nf3 e6 Bg5' },
  { eco: 'A46', name: "London System", moves: 'd4 Nf6 Nf3 d5 Bf4' },
  { eco: 'A48', name: "London System (East Indian)", moves: 'd4 Nf6 Nf3 g6 Bf4' },
  { eco: 'A50', name: "Indian Defense", moves: 'd4 Nf6 c4' },
  { eco: 'A51', name: "Budapest Gambit", moves: 'd4 Nf6 c4 e5' },
  { eco: 'A52', name: "Budapest Gambit: Rubinstein Variation", moves: 'd4 Nf6 c4 e5 dxe5 Ng4' },
  { eco: 'A53', name: "Old Indian Defense", moves: 'd4 Nf6 c4 d6' },
  { eco: 'A56', name: "Benoni Defense", moves: 'd4 Nf6 c4 c5 d5' },
  { eco: 'A57', name: "Benko Gambit", moves: 'd4 Nf6 c4 c5 d5 b5' },
  { eco: 'A58', name: "Benko Gambit Accepted", moves: 'd4 Nf6 c4 c5 d5 b5 cxb5 a6 bxa6' },
  { eco: 'A60', name: "Modern Benoni Defense", moves: 'd4 Nf6 c4 c5 d5 e6' },
  { eco: 'A65', name: "Modern Benoni: Main Line", moves: 'd4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6' },
  { eco: 'A70', name: "Modern Benoni: Classical Variation", moves: 'd4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 Nf3 Bg7' },
  { eco: 'A80', name: "Dutch Defense", moves: 'd4 f5' },
  { eco: 'A81', name: "Dutch Defense: Fianchetto Attack", moves: 'd4 f5 g3' },
  { eco: 'A83', name: "Dutch Defense: Staunton Gambit", moves: 'd4 f5 e4' },
  { eco: 'A87', name: "Dutch Defense: Leningrad Variation", moves: 'd4 f5 c4 Nf6 g3 g6 Bg2 Bg7 Nf3' },
  { eco: 'A90', name: "Dutch Defense: Stonewall Variation", moves: 'd4 f5 c4 Nf6 g3 e6 Bg2 d5' },
  { eco: 'A96', name: "Dutch Defense: Classical Variation", moves: 'd4 f5 c4 Nf6 g3 e6 Bg2 Be7 Nf3 O-O' },

  // ================= B00 - B19: Semi-Open Games =================
  { eco: 'B00', name: "King's Pawn Opening", moves: 'e4' },
  { eco: 'B00', name: "Nimzowitsch Defense", moves: 'e4 Nc6' },
  { eco: 'B00', name: "Owen's Defense", moves: 'e4 b6' },
  { eco: 'B01', name: "Scandinavian Defense", moves: 'e4 d5' },
  { eco: 'B01', name: "Scandinavian Defense: Modern Variation", moves: 'e4 d5 exd5 Nf6' },
  { eco: 'B01', name: "Scandinavian Defense: Main Line", moves: 'e4 d5 exd5 Qxd5 Nc3 Qa5' },
  { eco: 'B01', name: "Scandinavian Defense: Gubinsky-Melts", moves: 'e4 d5 exd5 Qxd5 Nc3 Qd6' },
  { eco: 'B02', name: "Alekhine's Defense", moves: 'e4 Nf6' },
  { eco: 'B03', name: "Alekhine's Defense: Four Pawns Attack", moves: 'e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 f4' },
  { eco: 'B04', name: "Alekhine's Defense: Modern Variation", moves: 'e4 Nf6 e5 Nd5 d4 d6 Nf3' },
  { eco: 'B06', name: "Modern Defense", moves: 'e4 g6' },
  { eco: 'B06', name: "Modern Defense: Standard", moves: 'e4 g6 d4 Bg7 Nc3 d6' },
  { eco: 'B07', name: "Pirc Defense", moves: 'e4 d6 d4 Nf6 Nc3' },
  { eco: 'B08', name: "Pirc Defense: Classical Variation", moves: 'e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7' },
  { eco: 'B09', name: "Pirc Defense: Austrian Attack", moves: 'e4 d6 d4 Nf6 Nc3 g6 f4 Bg7' },
  { eco: 'B10', name: "Caro-Kann Defense", moves: 'e4 c6' },
  { eco: 'B11', name: "Caro-Kann Defense: Two Knights Attack", moves: 'e4 c6 Nc3 d5 Nf3' },
  { eco: 'B12', name: "Caro-Kann Defense: Advance Variation", moves: 'e4 c6 d4 d5 e5' },
  { eco: 'B12', name: "Caro-Kann Defense: Advance, Short Variation", moves: 'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2' },
  { eco: 'B12', name: "Caro-Kann Defense: Advance, Botvinnik-Carls", moves: 'e4 c6 d4 d5 e5 c5' },
  { eco: 'B13', name: "Caro-Kann Defense: Exchange Variation", moves: 'e4 c6 d4 d5 exd5 cxd5' },
  { eco: 'B14', name: "Caro-Kann Defense: Panov-Botvinnik Attack", moves: 'e4 c6 d4 d5 exd5 cxd5 c4' },
  { eco: 'B15', name: "Caro-Kann Defense: Tartakower Variation", moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Nxf6+ exf6' },
  { eco: 'B17', name: "Caro-Kann Defense: Karpov Variation", moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7' },
  { eco: 'B18', name: "Caro-Kann Defense: Classical Variation", moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5' },
  { eco: 'B19', name: "Caro-Kann Defense: Classical, Main Line", moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7' },

  // ================= B20 - B99: Sicilian Defense =================
  { eco: 'B20', name: "Sicilian Defense", moves: 'e4 c5' },
  { eco: 'B21', name: "Sicilian Defense: Smith-Morra Gambit", moves: 'e4 c5 d4 cxd4 c3' },
  { eco: 'B22', name: "Sicilian Defense: Alapin Variation", moves: 'e4 c5 c3' },
  { eco: 'B23', name: "Sicilian Defense: Closed Variation", moves: 'e4 c5 Nc3' },
  { eco: 'B23', name: "Sicilian Defense: Grand Prix Attack", moves: 'e4 c5 Nc3 Nc6 f4' },
  { eco: 'B27', name: "Sicilian Defense: Hyperaccelerated Dragon", moves: 'e4 c5 Nf3 g6' },
  { eco: 'B30', name: "Sicilian Defense: Rossolimo Variation", moves: 'e4 c5 Nf3 Nc6 Bb5' },
  { eco: 'B32', name: "Sicilian Defense: Kalashnikov Variation", moves: 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 e5' },
  { eco: 'B33', name: "Sicilian Defense: Sveshnikov Variation", moves: 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5' },
  { eco: 'B35', name: "Sicilian Defense: Accelerated Dragon", moves: 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6' },
  { eco: 'B40', name: "Sicilian Defense: French Variation", moves: 'e4 c5 Nf3 e6' },
  { eco: 'B42', name: "Sicilian Defense: Kan Variation", moves: 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6' },
  { eco: 'B44', name: "Sicilian Defense: Taimanov Variation", moves: 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6' },
  { eco: 'B50', name: "Sicilian Defense: Modern", moves: 'e4 c5 Nf3 d6' },
  { eco: 'B52', name: "Sicilian Defense: Canal-Sokolsky Attack", moves: 'e4 c5 Nf3 d6 Bb5+' },
  { eco: 'B54', name: "Sicilian Defense: Open", moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4' },
  { eco: 'B56', name: "Sicilian Defense: Classical", moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3' },
  { eco: 'B60', name: "Sicilian Defense: Richter-Rauzer Variation", moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Bg5' },
  { eco: 'B70', name: "Sicilian Defense: Dragon Variation", moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6' },
  { eco: 'B76', name: "Sicilian Defense: Dragon, Yugoslav Attack", moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2' },
  { eco: 'B80', name: "Sicilian Defense: Scheveningen Variation", moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6' },
  { eco: 'B81', name: "Sicilian Defense: Scheveningen, Keres Attack", moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6 g4' },
  { eco: 'B90', name: "Sicilian Defense: Najdorf Variation", moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6' },
  { eco: 'B90', name: "Sicilian Defense: Najdorf, English Attack", moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3' },
  { eco: 'B90', name: "Sicilian Defense: Najdorf, Adams Attack", moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 h3' },
  { eco: 'B92', name: "Sicilian Defense: Najdorf, Opocensky Variation", moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2' },
  { eco: 'B96', name: "Sicilian Defense: Najdorf, 6.Bg5", moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5' },
  { eco: 'B97', name: "Sicilian Defense: Najdorf, Poisoned Pawn", moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4 Qb6' },

  // ================= C00 - C19: French Defense =================
  { eco: 'C00', name: "French Defense", moves: 'e4 e6' },
  { eco: 'C01', name: "French Defense: Exchange Variation", moves: 'e4 e6 d4 d5 exd5 exd5' },
  { eco: 'C02', name: "French Defense: Advance Variation", moves: 'e4 e6 d4 d5 e5' },
  { eco: 'C02', name: "French Defense: Advance, Paulsen Attack", moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3' },
  { eco: 'C03', name: "French Defense: Tarrasch Variation", moves: 'e4 e6 d4 d5 Nd2' },
  { eco: 'C07', name: "French Defense: Tarrasch, Open Variation", moves: 'e4 e6 d4 d5 Nd2 c5' },
  { eco: 'C10', name: "French Defense: Rubinstein Variation", moves: 'e4 e6 d4 d5 Nc3 dxe4' },
  { eco: 'C11', name: "French Defense: Classical Variation", moves: 'e4 e6 d4 d5 Nc3 Nf6' },
  { eco: 'C11', name: "French Defense: Steinitz Variation", moves: 'e4 e6 d4 d5 Nc3 Nf6 e5' },
  { eco: 'C12', name: "French Defense: McCutcheon Variation", moves: 'e4 e6 d4 d5 Nc3 Nf6 Bg5 Bb4' },
  { eco: 'C15', name: "French Defense: Winawer Variation", moves: 'e4 e6 d4 d5 Nc3 Bb4' },
  { eco: 'C18', name: "French Defense: Winawer, Poisoned Pawn", moves: 'e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4' },

  // ================= C20 - C59: Open Games & Italian =================
  { eco: 'C20', name: "King's Pawn Game", moves: 'e4 e5' },
  { eco: 'C21', name: "Center Game", moves: 'e4 e5 d4 exd4' },
  { eco: 'C21', name: "Danish Gambit", moves: 'e4 e5 d4 exd4 c3' },
  { eco: 'C23', name: "Bishop's Opening", moves: 'e4 e5 Bc4' },
  { eco: 'C25', name: "Vienna Game", moves: 'e4 e5 Nc3' },
  { eco: 'C26', name: "Vienna Game: Falkbeer Variation", moves: 'e4 e5 Nc3 Nf6' },
  { eco: 'C28', name: "Vienna Gambit", moves: 'e4 e5 Nc3 Nf6 f4' },
  { eco: 'C30', name: "King's Gambit", moves: 'e4 e5 f4' },
  { eco: 'C31', name: "King's Gambit: Falkbeer Countergambit", moves: 'e4 e5 f4 d5' },
  { eco: 'C33', name: "King's Gambit Accepted", moves: 'e4 e5 f4 exf4' },
  { eco: 'C40', name: "King's Knight Opening", moves: 'e4 e5 Nf3' },
  { eco: 'C41', name: "Philidor Defense", moves: 'e4 e5 Nf3 d6' },
  { eco: 'C42', name: "Petrov's Defense", moves: 'e4 e5 Nf3 Nf6' },
  { eco: 'C42', name: "Petrov's Defense: Stafford Gambit", moves: 'e4 e5 Nf3 Nf6 Nxe5 Nc6' },
  { eco: 'C42', name: "Petrov's Defense: Classical Variation", moves: 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4' },
  { eco: 'C44', name: "Scotch Game", moves: 'e4 e5 Nf3 Nc6 d4' },
  { eco: 'C45', name: "Scotch Game: Classical Variation", moves: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5' },
  { eco: 'C45', name: "Scotch Game: Schmidt Variation", moves: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6' },
  { eco: 'C46', name: "Three Knights Opening", moves: 'e4 e5 Nf3 Nc6 Nc3' },
  { eco: 'C47', name: "Four Knights Game", moves: 'e4 e5 Nf3 Nc6 Nc3 Nf6' },
  { eco: 'C47', name: "Four Knights Game: Scotch", moves: 'e4 e5 Nf3 Nc6 Nc3 Nf6 d4' },
  { eco: 'C48', name: "Four Knights Game: Spanish Variation", moves: 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5' },
  { eco: 'C50', name: "Italian Game", moves: 'e4 e5 Nf3 Nc6 Bc4' },
  { eco: 'C50', name: "Italian Game: Hungarian Defense", moves: 'e4 e5 Nf3 Nc6 Bc4 Be7' },
  { eco: 'C50', name: "Italian Game: Giuoco Piano", moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5' },
  { eco: 'C51', name: "Italian Game: Evans Gambit", moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4' },
  { eco: 'C53', name: "Italian Game: Giuoco Pianissimo", moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3' },
  { eco: 'C54', name: "Italian Game: Classical Variation", moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4' },
  { eco: 'C55', name: "Italian Game: Two Knights Defense", moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6' },
  { eco: 'C57', name: "Italian Game: Knight Attack", moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5' },
  { eco: 'C57', name: "Italian Game: Traxler Counterattack", moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5' },
  { eco: 'C57', name: "Italian Game: Fried Liver Attack", moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7' },
  { eco: 'C58', name: "Italian Game: Two Knights, Polerio Defense", moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5' },

  // ================= C60 - C99: Ruy Lopez =================
  { eco: 'C60', name: "Ruy Lopez", moves: 'e4 e5 Nf3 Nc6 Bb5' },
  { eco: 'C62', name: "Ruy Lopez: Old Steinitz Defense", moves: 'e4 e5 Nf3 Nc6 Bb5 d6' },
  { eco: 'C63', name: "Ruy Lopez: Schliemann Defense", moves: 'e4 e5 Nf3 Nc6 Bb5 f5' },
  { eco: 'C65', name: "Ruy Lopez: Berlin Defense", moves: 'e4 e5 Nf3 Nc6 Bb5 Nf6' },
  { eco: 'C67', name: "Ruy Lopez: Berlin Defense, Rio Gambit", moves: 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4' },
  { eco: 'C68', name: "Ruy Lopez: Exchange Variation", moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6' },
  { eco: 'C70', name: "Ruy Lopez: Morphy Defense", moves: 'e4 e5 Nf3 Nc6 Bb5 a6' },
  { eco: 'C78', name: "Ruy Lopez: Archangel Variation", moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O b5 Bb3 Bb7' },
  { eco: 'C80', name: "Ruy Lopez: Open Variation", moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4' },
  { eco: 'C84', name: "Ruy Lopez: Closed Variation", moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7' },
  { eco: 'C88', name: "Ruy Lopez: Closed, Anti-Marshall", moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O a4' },
  { eco: 'C89', name: "Ruy Lopez: Marshall Attack", moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5' },
  { eco: 'C92', name: "Ruy Lopez: Closed, Zaitsev System", moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Bb7' },
  { eco: 'C95', name: "Ruy Lopez: Closed, Breyer Variation", moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Nb8' },
  { eco: 'C97', name: "Ruy Lopez: Closed, Chigorin Variation", moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Na5' },

  // ================= D00 - D99: Queen's Gambit & Grünfeld =================
  { eco: 'D00', name: "Queen's Pawn Game", moves: 'd4 d5' },
  { eco: 'D00', name: "Blackmar-Diemer Gambit", moves: 'd4 d5 e4' },
  { eco: 'D02', name: "London System", moves: 'd4 d5 Nf3 Nf6 Bf4' },
  { eco: 'D04', name: "Colle System", moves: 'd4 d5 Nf3 Nf6 e3' },
  { eco: 'D06', name: "Queen's Gambit", moves: 'd4 d5 c4' },
  { eco: 'D07', name: "Chigorin Defense", moves: 'd4 d5 c4 Nc6' },
  { eco: 'D08', name: "Albin Countergambit", moves: 'd4 d5 c4 e5' },
  { eco: 'D10', name: "Slav Defense", moves: 'd4 d5 c4 c6' },
  { eco: 'D13', name: "Slav Defense: Exchange Variation", moves: 'd4 d5 c4 c6 Nf3 Nf6 cxd5 cxd5' },
  { eco: 'D15', name: "Slav Defense: Three Knights", moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3' },
  { eco: 'D20', name: "Queen's Gambit Accepted", moves: 'd4 d5 c4 dxc4' },
  { eco: 'D26', name: "Queen's Gambit Accepted: Classical", moves: 'd4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5' },
  { eco: 'D30', name: "Queen's Gambit Declined", moves: 'd4 d5 c4 e6' },
  { eco: 'D32', name: "Tarrasch Defense", moves: 'd4 d5 c4 e6 Nc3 c5' },
  { eco: 'D35', name: "Queen's Gambit Declined: Exchange Variation", moves: 'd4 d5 c4 e6 Nc3 Nf6 cxd5 exd5' },
  { eco: 'D37', name: "Queen's Gambit Declined: Three Knights", moves: 'd4 d5 c4 e6 Nc3 Nf6 Nf3' },
  { eco: 'D38', name: "Queen's Gambit Declined: Ragozin Defense", moves: 'd4 d5 c4 e6 Nc3 Nf6 Nf3 Bb4' },
  { eco: 'D43', name: "Semi-Slav Defense", moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 e6' },
  { eco: 'D45', name: "Semi-Slav Defense: Main Line", moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3' },
  { eco: 'D46', name: "Semi-Slav Defense: Meran Variation", moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Bd3 dxc4 Bxc4 b5' },
  { eco: 'D53', name: "Queen's Gambit Declined: Orthodox Defense", moves: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7' },
  { eco: 'D56', name: "Queen's Gambit Declined: Lasker Defense", moves: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 Ne4' },
  { eco: 'D58', name: "Queen's Gambit Declined: Tartakower Defense", moves: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6' },
  { eco: 'D63', name: "Queen's Gambit Declined: Orthodox Main Line", moves: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 Rc1' },
  { eco: 'D70', name: "Neo-Grünfeld Defense", moves: 'd4 Nf6 c4 g6 g3 d5' },
  { eco: 'D80', name: "Grünfeld Defense", moves: 'd4 Nf6 c4 g6 Nc3 d5' },
  { eco: 'D85', name: "Grünfeld Defense: Exchange Variation", moves: 'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3' },
  { eco: 'D97', name: "Grünfeld Defense: Russian System", moves: 'd4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7 Qb3' },

  // ================= E00 - E99: Indian Defenses =================
  { eco: 'E00', name: "Indian Defense: East Indian", moves: 'd4 Nf6 c4 e6' },
  { eco: 'E01', name: "Catalan Opening", moves: 'd4 Nf6 c4 e6 g3 d5 Bg2' },
  { eco: 'E04', name: "Catalan Opening: Open Variation", moves: 'd4 Nf6 c4 e6 g3 d5 Bg2 dxc4' },
  { eco: 'E06', name: "Catalan Opening: Closed Variation", moves: 'd4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O' },
  { eco: 'E11', name: "Bogo-Indian Defense", moves: 'd4 Nf6 c4 e6 Nf3 Bb4+' },
  { eco: 'E12', name: "Queen's Indian Defense", moves: 'd4 Nf6 c4 e6 Nf3 b6' },
  { eco: 'E15', name: "Queen's Indian Defense: Fianchetto Variation", moves: 'd4 Nf6 c4 e6 Nf3 b6 g3 Bb7 Bg2' },
  { eco: 'E20', name: "Nimzo-Indian Defense", moves: 'd4 Nf6 c4 e6 Nc3 Bb4' },
  { eco: 'E21', name: "Nimzo-Indian Defense: Three Knights", moves: 'd4 Nf6 c4 e6 Nc3 Bb4 Nf3' },
  { eco: 'E24', name: "Nimzo-Indian Defense: Sämisch Variation", moves: 'd4 Nf6 c4 e6 Nc3 Bb4 a3' },
  { eco: 'E32', name: "Nimzo-Indian Defense: Classical Variation", moves: 'd4 Nf6 c4 e6 Nc3 Bb4 Qc2' },
  { eco: 'E46', name: "Nimzo-Indian Defense: Rubinstein System", moves: 'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O' },
  { eco: 'E60', name: "King's Indian Defense", moves: 'd4 Nf6 c4 g6' },
  { eco: 'E61', name: "King's Indian Defense: Normal", moves: 'd4 Nf6 c4 g6 Nc3 Bg7' },
  { eco: 'E62', name: "King's Indian Defense: Fianchetto Variation", moves: 'd4 Nf6 c4 g6 Nc3 Bg7 Nf3 d6 g3' },
  { eco: 'E70', name: "King's Indian Defense: Main Line", moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6' },
  { eco: 'E76', name: "King's Indian Defense: Four Pawns Attack", moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4' },
  { eco: 'E80', name: "King's Indian Defense: Sämisch Variation", moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3' },
  { eco: 'E90', name: "King's Indian Defense: Classical Variation", moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5' },
  { eco: 'E92', name: "King's Indian Defense: Petrosian System", moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 d5' },
  { eco: 'E97', name: "King's Indian Defense: Mar del Plata", moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7' },
];

export function normalizeFenKey(fen: string): string {
  // Board layout, side to move, castling rights, en-passant square
  return fen.split(' ').slice(0, 4).join(' ');
}

interface BookIndex {
  bySan: Map<string, OpeningMatch>;
  byFen: Map<string, OpeningMatch>;
}

let cachedIndex: BookIndex | null = null;

function getBookIndex(): BookIndex {
  if (cachedIndex) return cachedIndex;

  const bySan = new Map<string, OpeningMatch>();
  const byFen = new Map<string, OpeningMatch>();

  for (const entry of OPENING_ENTRIES) {
    const tokens = entry.moves.trim().split(/\s+/);
    const chess = new Chess();
    let valid = true;
    const playedSans: string[] = [];

    for (const token of tokens) {
      const moved = chess.move(token, { sloppy: true });
      if (!moved) {
        valid = false;
        break;
      }
      playedSans.push(moved.san);
    }

    if (!valid || playedSans.length === 0) continue;

    const match: OpeningMatch = {
      eco: entry.eco,
      name: entry.name,
      matchedPly: playedSans.length,
    };

    const sanKey = playedSans.join(' ');
    const prevSan = bySan.get(sanKey);
    if (!prevSan || match.matchedPly >= prevSan.matchedPly) {
      bySan.set(sanKey, match);
    }

    const fenKey = normalizeFenKey(chess.fen());
    const prevFen = byFen.get(fenKey);
    // Prefer higher specificity (longer line), or keep first primary ECO if equal depth
    if (!prevFen || match.matchedPly > prevFen.matchedPly) {
      byFen.set(fenKey, match);
    }
  }

  cachedIndex = { bySan, byFen };
  return cachedIndex;
}

const STANDARD_START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

/**
 * Identifies the deepest/longest matched ECO opening reached along the active move path.
 * Matches both exact SAN move sequences and normalized 4-part FEN transpositions,
 * and retains the last recognized opening once play leaves book theory.
 */
export function identifyOpening(
  moves: GameMoveRecord[],
  activePly: number,
  startFen: string = STANDARD_START_FEN
): OpeningMatch | null {
  const { bySan, byFen } = getBookIndex();
  const isStandardStart = normalizeFenKey(startFen) === normalizeFenKey(STANDARD_START_FEN);

  let deepestMatch: OpeningMatch | null = null;

  // Also check custom starting FEN if any
  if (!isStandardStart) {
    const startHit = byFen.get(normalizeFenKey(startFen));
    if (startHit) {
      deepestMatch = { ...startHit, matchedPly: 0 };
    }
  }

  const limit = Math.min(activePly, moves.length);
  const sanPath: string[] = [];

  for (let i = 0; i < limit; i++) {
    const move = moves[i];
    sanPath.push(move.san);
    const ply = i + 1;

    // 1) Exact SAN sequence lookup (only meaningful from standard start)
    if (isStandardStart) {
      const sanHit = bySan.get(sanPath.join(' '));
      if (sanHit) {
        deepestMatch = { ...sanHit, matchedPly: ply };
        continue;
      }
    }

    // 2) Normalized FEN transposition lookup
    const fenHit = byFen.get(normalizeFenKey(move.fenAfter));
    if (fenHit) {
      deepestMatch = { ...fenHit, matchedPly: ply };
    }
  }

  return deepestMatch;
}
