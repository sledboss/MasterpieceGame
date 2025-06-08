import React, { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import './App.css';
import GameRoom from './components/GameRoom';

const socket = io('http://localhost:3001');

function App() {
  const [roomId, setRoomId] = useState<string>('');
  const [playerName, setPlayerName] = useState<string>('');
  const [inGame, setInGame] = useState(false);
  const [error, setError] = useState<string>('');
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    socket.on('connect', () => {
      console.log('Connected to server');
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from server');
      setIsConnected(false);
    });

    socket.on('roomCreated', (newRoomId: string) => {
      console.log('Room created:', newRoomId);
      setRoomId(newRoomId);
      setInGame(true);
      setError('');
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('roomCreated');
    };
  }, []);

  const handleCreateGame = () => {
    if (!playerName.trim()) {
      setError('Please enter your name');
      return;
    }
    const player = {
      name: playerName,
      position: 0,
      cash: 1000,
      paintings: 0,
      colorIndex: 0
    };
    socket.emit('createRoom', { player });
  };

  const handleJoinGame = () => {
    if (!playerName.trim()) {
      setError('Please enter your name');
      return;
    }
    if (!roomId.trim()) {
      setError('Please enter a room ID');
      return;
    }
    const player = {
      name: playerName,
      position: 0,
      cash: 1000,
      paintings: 0,
      colorIndex: 0 // This will be updated by the server
    };
    socket.emit('joinRoom', { roomId, player });
  };

  const handleTestMode = () => {
    const testPlayerName = 'Test Player';
    setPlayerName(testPlayerName);
    const testPlayer = {
      name: testPlayerName,
      position: 0,
      cash: 1000,
      paintings: 0,
      colorIndex: 0
    };
    socket.emit('createRoom', { player: testPlayer });
    
    // Add AI players after room is created
    socket.once('roomCreated', (newRoomId: string) => {
      const aiNames = ['AI Player 1', 'AI Player 2', 'AI Player 3'];
      aiNames.forEach((name, index) => {
        setTimeout(() => {
          const aiPlayer = {
            name,
            position: 0,
            cash: 1000,
            paintings: 0,
            colorIndex: index + 1 // AI players get colors 1, 2, and 3
          };
          socket.emit('joinRoom', { roomId: newRoomId, player: aiPlayer });
        }, index * 1000); // Join with 1 second delay between each AI
      });
    });
  };

  // Helper function to generate a room ID
  const generateRoomId = () => {
    return Math.random().toString(36).substring(2, 8);
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Connecting to server...</h1>
          <p className="text-gray-600">Please wait while we establish a connection.</p>
        </div>
      </div>
    );
  }

  if (inGame) {
    return <GameRoom socket={socket} roomId={roomId} playerName={playerName} />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-8">Masterpiece Online</h1>
        
        <div className="space-y-4">
          <div>
            <label htmlFor="playerName" className="block text-sm font-medium text-gray-700 mb-1">
              Your Name
            </label>
            <input
              type="text"
              id="playerName"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your name"
            />
          </div>

          <div>
            <label htmlFor="roomId" className="block text-sm font-medium text-gray-700 mb-1">
              Room ID (if joining existing game)
            </label>
            <input
              type="text"
              id="roomId"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter room ID"
            />
          </div>

          {error && (
            <div className="text-red-500 text-sm">{error}</div>
          )}

          <div className="flex space-x-4">
            <button
              onClick={handleCreateGame}
              className="flex-1 bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Create New Game
            </button>
            <button
              onClick={handleJoinGame}
              className="flex-1 bg-green-500 text-white py-2 px-4 rounded-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              Join Game
            </button>
          </div>

          <div className="pt-4 border-t border-gray-200">
            <button
              onClick={handleTestMode}
              className="w-full bg-purple-500 text-white py-2 px-4 rounded-md hover:bg-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              Start Test Mode (4 Players)
            </button>
            <p className="text-sm text-gray-500 mt-2 text-center">
              Creates a game with 3 AI players for testing
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
