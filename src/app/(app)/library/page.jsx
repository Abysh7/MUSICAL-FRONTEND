'use client';
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllSongs, fetchAlbums, addFavorite, removeFavorite } from '@/lib/slices/musicSlice';

export default function LibraryPage() {
  const dispatch = useDispatch();
  const { songs, albums, userFavorites, loading } = useSelector(state => state.music);
  const { token } = useSelector(state => state.auth);
  const [activeTab, setActiveTab] = useState('songs'); // 'songs' o 'albums' o 'favorites'

  // Cargar datos al montar el componente
  useEffect(() => {
    if (token) {
      dispatch(fetchAllSongs(token));
      dispatch(fetchAlbums(token));
    }
  }, [token, dispatch]);

  // Funciones para favoritos
  const handleAddFavorite = (song) => {
    dispatch(addFavorite(song));
  };

  const handleRemoveFavorite = (songId) => {
    dispatch(removeFavorite(songId));
  };

  const isFavorite = (songId) => {
    return userFavorites.some(song => song.id === songId);
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">📚 Mi Biblioteca Musical</h1>
      
      {/* Pestañas de navegación */}
      <div className="flex space-x-4 mb-6 border-b">
        <button
          onClick={() => setActiveTab('songs')}
          className={`pb-2 px-4 ${activeTab === 'songs' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'}`}
        >
          🎵 Todas las Canciones ({songs.length})
        </button>
        <button
          onClick={() => setActiveTab('albums')}
          className={`pb-2 px-4 ${activeTab === 'albums' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'}`}
        >
          💿 Álbumes ({albums.length})
        </button>
        <button
          onClick={() => setActiveTab('favorites')}
          className={`pb-2 px-4 ${activeTab === 'favorites' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'}`}
        >
          ❤️ Mis Favoritos ({userFavorites.length})
        </button>
      </div>

      {loading && <p className="text-center">Cargando...</p>}

      {/* Contenido según pestaña activa */}
      <div className="mt-4">
        {/* Pestaña: Todas las Canciones */}
        {activeTab === 'songs' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {songs.map(song => (
              <div key={song.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                <h3 className="font-bold text-lg">{song.title}</h3>
                <p className="text-gray-600">{song.artist}</p>
                <p className="text-sm text-gray-500">{song.genre}</p>
                <div className="mt-3 flex justify-between items-center">
                  <span className="text-xs text-gray-400">
                    {Math.floor(song.duration / 60)}:{(song.duration % 60).toString().padStart(2, '0')}
                  </span>
                  <button
                    onClick={() => isFavorite(song.id) ? handleRemoveFavorite(song.id) : handleAddFavorite(song)}
                    className={`px-3 py-1 rounded text-sm ${
                      isFavorite(song.id) 
                        ? 'bg-red-500 text-white' 
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {isFavorite(song.id) ? '❤️ Quitar' : '🤍 Agregar'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pestaña: Álbumes */}
        {activeTab === 'albums' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {albums.map(album => (
              <div key={album.id} className="border rounded-lg p-4 text-center hover:shadow-lg transition-shadow">
                <div className="w-32 h-32 bg-gray-200 rounded-lg mx-auto mb-3 flex items-center justify-center">
                  {album.coverUrl ? (
                    <img src={album.coverUrl} alt={album.title} className="w-full h-full object-cover rounded-lg" />
                  ) : (
                    <span className="text-4xl">💿</span>
                  )}
                </div>
                <h3 className="font-bold">{album.title}</h3>
                <p className="text-gray-600 text-sm">{album.artist}</p>
                <p className="text-gray-500 text-xs mt-2">{album.genre}</p>
              </div>
            ))}
          </div>
        )}

        {/* Pestaña: Mis Favoritos */}
        {activeTab === 'favorites' && (
          <div>
            {userFavorites.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">Aún no tienes canciones favoritas</p>
                <p className="text-gray-400">Agrega algunas canciones desde la pestaña "Todas las Canciones"</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {userFavorites.map(song => (
                  <div key={song.id} className="border rounded-lg p-4 bg-yellow-50 hover:shadow-md transition-shadow">
                    <h3 className="font-bold text-lg">{song.title}</h3>
                    <p className="text-gray-600">{song.artist}</p>
                    <p className="text-sm text-gray-500">{song.genre}</p>
                    <div className="mt-3 flex justify-between items-center">
                      <span className="text-xs text-gray-400">
                        {Math.floor(song.duration / 60)}:{(song.duration % 60).toString().padStart(2, '0')}
                      </span>
                      <button
                        onClick={() => handleRemoveFavorite(song.id)}
                        className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                      >
                        ❌ Quitar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}