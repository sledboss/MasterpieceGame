import React, { useEffect, useState } from 'react';
import { Socket } from 'socket.io-client';
import GameBoard from './GameBoard';

interface Player {
  id: string;
  name: string;
  position: number;
  cash: number;
  paintings: number;
  colorIndex: number;
}

interface GameRoomProps {
  socket: Socket;
  roomId: string;
  playerName: string;
}

const GameRoom: React.FC<GameRoomProps> = ({ socket, roomId, playerName }) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayer, setCurrentPlayer] = useState<string>('');
  const [diceRoll, setDiceRoll] = useState<number[]>([]);
  const [gameStarted, setGameStarted] = useState(false);
  const [bankPaintings, setBankPaintings] = useState<any[]>([]);

  useEffect(() => {
    console.log('Setting up game room listeners...');
    console.log('Current socket ID:', socket.id);
    console.log('Current player name:', playerName);

    // Request initial game state
    socket.emit('getGameState', roomId);

    // Listen for game state updates
    socket.on('gameState', (state) => {
      console.log('Received game state:', state);
      setPlayers(state.players);
      setCurrentPlayer(state.currentTurn);
      setGameStarted(state.gameStarted);
    });

    // Listen for dice roll results
    socket.on('diceRoll', (roll) => {
      console.log('Dice roll received:', roll);
      setDiceRoll(roll);
    });

    return () => {
      console.log('Cleaning up game room listeners...');
      socket.off('gameState');
      socket.off('diceRoll');
    };
  }, [socket, roomId, playerName]);

  const handleRollDice = () => {
    if (currentPlayer === socket.id) {
      console.log('Rolling dice...');
      socket.emit('rollDice');
    }
  };

  const isCurrentPlayer = currentPlayer === socket.id;
  const currentPlayerName = players.find(p => p.id === currentPlayer)?.name || '';

  const handleJoinRoom = () => {
    if (roomId.trim() && playerName.trim() && socket.id) {
      const newPlayer: Player = {
        id: socket.id,
        name: playerName,
        position: 0,
        cash: 1000,
        paintings: 0,
        colorIndex: 0 // This will be updated by the server
      };
      setPlayers([newPlayer]);
      socket.emit('joinRoom', { roomId, player: newPlayer });
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-2">Game Room: {roomId}</h2>
        <p className="text-gray-600">Playing as: {playerName}</p>
      </div>

      {gameStarted ? (
        <>
          {diceRoll.length > 0 && (
            <div className="mb-4 text-center">
              <p className="text-xl">
                Rolled: {diceRoll.join(' + ')} = {diceRoll.reduce((a, b) => a + b, 0)}
              </p>
            </div>
          )}

          <div className="mb-4 text-center">
            <p className="text-xl font-bold">
              {isCurrentPlayer ? "It's your turn!" : `${currentPlayerName}'s turn`}
            </p>
          </div>

          <GameBoard
            players={players}
            currentPlayer={currentPlayer}
            onRollDice={handleRollDice}
          />

          {/* Player Info */}
          <div className="mt-8 grid grid-cols-2 gap-4">
            {players.map((player) => (
              <div
                key={player.id}
                className={`p-4 rounded-lg ${
                  player.id === currentPlayer ? 'bg-yellow-100' : 'bg-gray-100'
                }`}
              >
                <h3 className="font-bold">{player.name}</h3>
                <div className="text-sm text-gray-600">
                  <div>Cash: ${player.cash}</div>
                  <div>Paintings: {player.paintings}</div>
                </div>
                <p>Position: {player.position + 1}</p>
              </div>
            ))}
          </div>

          {/* Bank Paintings */}
          <div className="mt-8">
            <h3 className="text-xl font-bold mb-4">Bank Paintings</h3>
            <div className="grid grid-cols-5 gap-4">
              {bankPaintings.map((painting, index) => (
                <div key={index} className="p-4 bg-gray-100 rounded-lg">
                  <p className="text-center">Painting #{painting.id + 1}</p>
                  <p className="text-center text-sm text-gray-600">Value: Hidden</p>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="text-center">
          <p className="text-xl mb-4">Waiting for players to join...</p>
          <p className="text-gray-600">
            Share this room ID with your friends: {roomId}
          </p>
          <p className="text-gray-600 mt-2">
            Players joined: {players.length}/4
          </p>
          <div className="mt-4">
            <h3 className="font-bold mb-2">Current Players:</h3>
            <div className="space-y-2">
              {players.map((player) => (
                <p key={player.id} className="text-gray-700">
                  {player.name} {player.id === socket.id ? '(You)' : ''}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GameRoom; 