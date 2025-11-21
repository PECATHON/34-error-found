import React, { useState } from 'react';
import { doc, setDoc, getDoc, updateDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { Users, Crown } from 'lucide-react';
import { TRANSLATIONS } from '../constants/translations';
import { QUESTION_BANK } from '../constants/questions';
import MultiplayerGame from './MultiplayerGame';

const generateRoomCode = () => Math.floor(1000 + Math.random() * 9000).toString();

const MultiplayerLobby = ({ user, userName, setView, db, appId, lang }) => {
  const t = (key) => TRANSLATIONS[lang][key];
  const isRTL = lang === 'ar';
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [currentRoom, setCurrentRoom] = useState(null);
  const [players, setPlayers] = useState([]);
  const [isHost, setIsHost] = useState(false);
  const [error, setError] = useState('');

  const createRoom = async () => {
    const code = generateRoomCode();
    const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', code);
    try {
      await setDoc(roomRef, {
        hostId: user.uid,
        hostName: userName,
        status: 'waiting',
        currentQuestionIndex: -1,
        players: [{ uid: user.uid, name: userName, score: 0 }],
        createdAt: serverTimestamp()
      });
      setIsHost(true);
      subscribeToRoom(code);
    } catch (error) {
      console.error("Error creating room:", error);
      alert(`Failed to create room. Please check your Firebase security rules and ensure you are authenticated. Error: ${error.message}`);
    }
  };

  const joinRoom = async () => {
    if (roomCodeInput.length !== 4) return;
    const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', roomCodeInput);
    const roomSnap = await getDoc(roomRef);
    if (roomSnap.exists()) {
      const roomData = roomSnap.data();
      if (roomData.status !== 'waiting') {
        setError("Game already started!");
        return;
      }
      const newPlayers = [...roomData.players, { uid: user.uid, name: userName, score: 0 }];
      const uniquePlayers = newPlayers.filter((v,i,a)=>a.findIndex(t=>(t.uid===v.uid))===i);
      await updateDoc(roomRef, { players: uniquePlayers });
      setIsHost(false);
      subscribeToRoom(roomCodeInput);
    } else {
      setError("Room not found");
    }
  };

  const subscribeToRoom = (code) => {
    const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', code);
    onSnapshot(roomRef, (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setCurrentRoom({ id: doc.id, ...data });
        setPlayers(data.players || []);
      }
    });
  };

  const startGame = async () => {
    if (!currentRoom || !isHost) return;
    const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', currentRoom.id);
    const questions = QUESTION_BANK.sort(()=>0.5-Math.random()).slice(0, 20);
    await updateDoc(roomRef, {
      status: 'playing',
      questions: questions,
      currentQuestionIndex: 0,
      startTime: serverTimestamp() 
    });
  };

  if (currentRoom) {
    if (currentRoom.status === 'playing') {
      return <MultiplayerGame room={currentRoom} user={user} isHost={isHost} db={db} appId={appId} setView={setView} lang={lang} />;
    }
    return (
      <div className="w-full max-w-md mx-auto space-y-6 animate-fadeIn text-center relative z-10" dir={isRTL ? 'rtl' : 'ltr'}>
        <div className="bg-slate-900/80 backdrop-blur-md p-8 rounded-xl border border-slate-600 shadow-2xl">
          <h2 className="text-3xl font-serif text-amber-400">{t('roomCode')}: <span className="font-mono text-white tracking-widest">{currentRoom.id}</span></h2>
          <p className="text-slate-400 mt-2">{isHost ? t('waitingForPlayers') : t('waitingForHost')}</p>
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 mt-6">
            <h3 className="text-slate-300 font-semibold mb-4 flex items-center justify-center gap-2"><Users size={20}/> {t('players')}</h3>
            <ul className="space-y-2">
              {players.map((p, i) => (
                <li key={i} className="bg-slate-900/50 p-3 rounded flex justify-between items-center text-slate-200">
                    <span>{p.name}</span>
                    {p.uid === currentRoom.hostId && <Crown size={16} className="text-yellow-500"/>}
                </li>
              ))}
            </ul>
          </div>
          {isHost && (
            <button onClick={startGame} className="w-full py-3 rounded-lg font-semibold bg-green-600 hover:bg-green-500 text-white shadow-lg mt-6">
              {t('startGame')}
            </button>
          )}
          <button onClick={() => setView('menu')} className="text-slate-500 hover:text-slate-300 underline mt-4">{t('home')}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto space-y-8 animate-fadeIn text-center relative z-10" dir={isRTL ? 'rtl' : 'ltr'}>
      <h2 className="text-3xl font-serif text-amber-400 drop-shadow-md">{t('multiplayer')}</h2>
      <div className="bg-slate-900/80 backdrop-blur-md p-6 rounded-xl border border-slate-600 shadow-2xl space-y-6">
        <div>
          <button onClick={createRoom} className="w-full py-3 rounded-lg font-semibold bg-indigo-600 hover:bg-indigo-500 text-white mb-4">
            {t('createRoom')}
          </button>
          <div className="flex items-center gap-2 text-slate-500 my-2"><div className="h-px bg-slate-700 flex-1"></div>OR<div className="h-px bg-slate-700 flex-1"></div></div>
        </div>
        <div className="space-y-2">
          <input 
            type="number" 
            placeholder={t('roomCode')}
            value={roomCodeInput}
            onChange={(e) => setRoomCodeInput(e.target.value)}
            className="w-full px-4 py-3 rounded bg-slate-900 border border-slate-600 focus:border-indigo-500 text-white text-center tracking-widest font-mono"
          />
          <button onClick={joinRoom} className="w-full py-3 rounded-lg font-semibold bg-slate-700 hover:bg-slate-600 text-white">
            {t('joinRoom')}
          </button>
          {error && <p className="text-red-400 text-sm">{error}</p>}
        </div>
      </div>
      <button onClick={() => setView('menu')} className="text-slate-200 hover:text-white underline shadow-black drop-shadow-sm">{t('home')}</button>
    </div>
  );
};

export default MultiplayerLobby;
