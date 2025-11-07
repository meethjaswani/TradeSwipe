'use client';

interface SessionStatsProps {
  likes: number;
  nopes: number;
  superlikes: number;
  streak: number;
  dailyCap: number;
  swipesToday: number;
}

const SessionStats = ({
  likes,
  nopes,
  superlikes,
}: SessionStatsProps) => {
  const getAchievementMessage = () => {
    if (likes >= 10) return '🎯 Like Master!';
    if (superlikes >= 5) return '⭐ Superliker!';
    return null;
  };

  const achievement = getAchievementMessage();

  return (
    <div className="bg-white rounded-xl p-5 border-2 border-purple-300 shadow-2xl backdrop-blur-sm" style={{ boxShadow: '0 10px 30px rgba(139, 92, 246, 0.3)' }}>
      <h3 className="text-gray-900 font-black mb-4 text-lg bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">🎮 Session Stats</h3>
      {achievement && (
        <div className="mb-4 p-3 bg-gradient-to-r from-yellow-100 to-orange-100 rounded-lg border-2 border-yellow-300 shadow-lg">
          <p className="text-center font-bold text-yellow-800 text-sm">{achievement}</p>
        </div>
      )}
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center p-3 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border-2 border-green-300 shadow-lg">
            <div className="text-3xl font-black text-green-600">{likes}</div>
            <div className="text-gray-700 text-xs mt-1 font-bold">❤️ Likes</div>
          </div>
          <div className="text-center p-3 bg-gradient-to-br from-red-50 to-rose-50 rounded-xl border-2 border-red-300 shadow-lg">
            <div className="text-3xl font-black text-red-600">{nopes}</div>
            <div className="text-gray-700 text-xs mt-1 font-bold">👎 Nopes</div>
          </div>
          <div className="text-center p-3 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border-2 border-blue-300 shadow-lg">
            <div className="text-3xl font-black text-blue-600">{superlikes}</div>
            <div className="text-gray-700 text-xs mt-1 font-bold">⭐ Superlikes</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SessionStats;

