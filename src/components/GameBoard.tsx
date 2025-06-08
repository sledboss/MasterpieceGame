import React from 'react';

interface Player {
  id: string;
  name: string;
  position: number;
  cash: number;
  paintings: number;
  colorIndex: number;
}

interface GameBoardProps {
  players: Player[];
  currentPlayer: string;
  onRollDice: () => void;
}

const BOARD_SIZE = 40; // 40 tiles total
const TILE_TYPES = {
  PRIVATE_AUCTION: 'private-auction',
  PUBLIC_AUCTION: 'public-auction',
  BANK: 'bank',
  MUSEUM: 'museum',
  AUCTION_HOUSE: 'auction-house',
  INHERIT_PAINTING: 'inherit-painting',
  COLLECT_CASH: 'collect-cash',
  BUY_FROM_BANK: 'buy-from-bank',
  SELL_TO_BANK: 'sell-to-bank',
  FORCE_BUY: 'force-buy'
};

// Player colors - order matters! First player is red, second is blue, etc.
const PLAYER_COLORS = [
  'bg-red-500',    // colorIndex 0
  'bg-blue-500',   // colorIndex 1
  'bg-green-500',  // colorIndex 2
  'bg-yellow-500'  // colorIndex 3
];

const getTileGridPosition = (index: number) => {
    let row, col;
    const boardDim = 11; // For an 11x11 grid

    // Top row (0-10)
    if (index >= 0 && index < 11) {
        row = 0;
        col = index;
    }
    // Right column (11-19)
    else if (index >= 11 && index < 20) {
        row = index - 10;
        col = boardDim - 1;
    }
    // Bottom row (20-30)
    else if (index >= 20 && index < 31) {
        row = boardDim - 1;
        col = boardDim - 1 - (index - 20);
    }
    // Left column (31-39)
    else { // index >= 31 && index < 40
        row = boardDim - 1 - (index - 30);
        col = 0;
    }
    return { gridRow: row + 1, gridColumn: col + 1 }; // CSS grid is 1-indexed
};

const GameBoard: React.FC<GameBoardProps> = ({ players, currentPlayer, onRollDice }) => {
  // Generate board tiles
  const tiles = Array.from({ length: BOARD_SIZE }, (_, index) => {
    let type: string;
    if (index === 0 || index === 10 || index === 20 || index === 30) type = TILE_TYPES.MUSEUM; // Corner tiles
    else if (index === 5 || index === 15 || index === 25 || index === 35) type = TILE_TYPES.BANK;
    else if (index === 2 || index === 12 || index === 22 || index === 32) type = TILE_TYPES.INHERIT_PAINTING; // New tile type
    else if (index === 7 || index === 17 || index === 27 || index === 37) type = TILE_TYPES.COLLECT_CASH; // New tile type
    else if (index === 3 || index === 13 || index === 23 || index === 33) type = TILE_TYPES.BUY_FROM_BANK; // New tile type
    else if (index === 8 || index === 18 || index === 28 || index === 38) type = TILE_TYPES.SELL_TO_BANK; // New tile type
    else if (index === 4 || index === 14 || index === 24 || index === 34) type = TILE_TYPES.FORCE_BUY; // New tile type
    else if (index % 2 === 0) type = TILE_TYPES.PUBLIC_AUCTION; // Example for other tile types
    else type = TILE_TYPES.PRIVATE_AUCTION;
    return { id: index, type };
  });

  // Get players at each position
  const playersAtPosition = players.reduce((acc, player) => {
    acc[player.position] = acc[player.position] || [];
    acc[player.position].push(player);
    return acc;
  }, {} as Record<number, Player[]>);

  const getTileColor = (type: string) => {
    switch (type) {
      case TILE_TYPES.PRIVATE_AUCTION:
        return 'bg-blue-100 border-blue-300';
      case TILE_TYPES.PUBLIC_AUCTION:
        return 'bg-green-100 border-green-300';
      case TILE_TYPES.BANK:
        return 'bg-yellow-100 border-yellow-300';
      case TILE_TYPES.MUSEUM:
        return 'bg-purple-100 border-purple-300';
      case TILE_TYPES.AUCTION_HOUSE:
        return 'bg-red-100 border-red-300';
      case TILE_TYPES.INHERIT_PAINTING:
        return 'bg-indigo-100 border-indigo-300'; // New color
      case TILE_TYPES.COLLECT_CASH:
        return 'bg-lime-100 border-lime-300'; // New color
      case TILE_TYPES.BUY_FROM_BANK:
        return 'bg-orange-100 border-orange-300'; // New color
      case TILE_TYPES.SELL_TO_BANK:
        return 'bg-pink-100 border-pink-300'; // New color
      case TILE_TYPES.FORCE_BUY:
        return 'bg-cyan-100 border-cyan-300'; // New color
      default:
        return 'bg-gray-100 border-gray-300';
    }
  };

  const getTileLabel = (type: string) => {
    switch (type) {
      case TILE_TYPES.PRIVATE_AUCTION:
        return 'Private Auction';
      case TILE_TYPES.PUBLIC_AUCTION:
        return 'Public Auction';
      case TILE_TYPES.BANK:
        return 'Bank';
      case TILE_TYPES.MUSEUM:
        return 'Museum';
      case TILE_TYPES.AUCTION_HOUSE:
        return 'Auction House';
      case TILE_TYPES.INHERIT_PAINTING:
        return 'Inherit Painting'; // New label
      case TILE_TYPES.COLLECT_CASH:
        return 'Collect Cash'; // New label
      case TILE_TYPES.BUY_FROM_BANK:
        return 'Buy Painting'; // New label
      case TILE_TYPES.SELL_TO_BANK:
        return 'Sell Painting'; // New label
      case TILE_TYPES.FORCE_BUY:
        return 'Force Buy'; // New label
      default:
        return '';
    }
  };

  const getPlayerColor = (playerId: string) => {
    const player = players.find(p => p.id === playerId);
    return player ? PLAYER_COLORS[player.colorIndex] || 'bg-gray-500' : 'bg-gray-500';
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-4">
      <div className="flex gap-4">
        {/* Player List */}
        <div className="w-64 bg-white rounded-lg border-2 border-gray-300 p-4 shadow-lg">
          <h2 className="text-xl font-bold mb-4 text-center">Players</h2>
          <div className="space-y-4">
            {players.map((player) => (
              <div
                key={player.id}
                className={`p-3 rounded-lg border-2 ${
                  player.id === currentPlayer ? 'border-yellow-400 bg-yellow-50' : 'border-gray-200'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-4 h-4 rounded-full ${getPlayerColor(player.id)}`} />
                  <span className="font-medium">{player.name}</span>
                </div>
                <div className="text-sm text-gray-600">
                  <div>Cash: ${player.cash}</div>
                  <div>Paintings: {player.paintings}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Game Board */}
        <div className="flex-1 relative bg-gray-50 border-4 border-gray-300 shadow-xl p-8 rounded-lg">
          <div className="grid grid-cols-11 grid-rows-11 gap-0 w-[880px] h-[880px] mx-auto">
            {tiles.map((tile) => {
              const { gridRow, gridColumn } = getTileGridPosition(tile.id);
              return (
                <div
                  key={tile.id}
                  style={{ gridRow, gridColumn }}
                  className={`relative w-20 h-20 ${getTileColor(tile.type)} border-2 flex flex-col items-center justify-center p-1 text-center shadow-md hover:shadow-lg transition-shadow duration-200`}
                  title={getTileLabel(tile.type)}
                >
                  <span className="text-xs font-medium text-gray-700">{getTileLabel(tile.type)}</span>
                  <span className="text-xs text-gray-500">#{tile.id + 1}</span>
                  <div className="absolute bottom-1 left-0 right-0 flex justify-center gap-1">
                    {playersAtPosition[tile.id]?.map((player) => (
                      <div
                        key={player.id}
                        className={`w-4 h-4 rounded-full ${getPlayerColor(player.id)} flex items-center justify-center text-xs text-white font-bold shadow-md hover:scale-110 transition-transform duration-200`}
                        title={player.name}
                      >
                        {player.name[0]}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Center area - Paintings pile */}
            <div className="absolute inset-[25%] bg-white border-4 border-gray-300 flex flex-col items-center justify-center p-8 shadow-lg">
              <div className="text-center">
                <h3 className="text-2xl font-bold mb-4">Paintings</h3>
                <div className="text-6xl font-bold text-blue-600 mb-2">24</div>
                <div className="text-sm text-gray-600">remaining</div>
              </div>

              {/* Roll dice button */}
              <button
                onClick={onRollDice}
                disabled={!currentPlayer}
                className={`mt-8 px-12 py-6 rounded-lg text-white font-bold text-xl ${
                  currentPlayer ? 'bg-blue-500 hover:bg-blue-600' : 'bg-gray-300 cursor-not-allowed'
                } shadow-md hover:shadow-lg transition-all duration-200`}
              >
                Roll Dice
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameBoard; 