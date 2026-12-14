import { useEffect, useRef, useState } from 'react';
import SupportPopup from './components/SupportPopup';
import { DEFAULT_CATEGORIES, getAudioBlobUrl, saveAudioBlob } from './utils/offlineStore';
import {
  Search,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  FolderHeart,
  Disc3,
  Download,
  Plus,
  Check,
  Music2,
  Upload,
  Trash2,
  UserCheck,
  WifiOff,
} from 'lucide-react';

const TRACKS_KEY = 'valune_ios_tracks_v1';
const CATS_KEY = 'valune_ios_cats_v1';

export default function App() {
  const [showPopup, setShowPopup] = useState(true);
  const [activeTab, setActiveTab] = useState('discover'); // discover | categories | offline | support
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const [savedTracks, setSavedTracks] = useState(() => {
    try {
      const s = localStorage.getItem(TRACKS_KEY);
      if (s) return JSON.parse(s);
    } catch {}
    return [];
  });

  const [categories, setCategories] = useState(() => {
    try {
      const s = localStorage.getItem(CATS_KEY);
      if (s) return JSON.parse(s);
    } catch {}
    return DEFAULT_CATEGORIES;
  });

  const [selectedCatId, setSelectedCatId] = useState(DEFAULT_CATEGORIES[0].id);
  const [newCatName, setNewCatName] = useState('');
  const [queue, setQueue] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [categoryPickerTrack, setCategoryPickerTrack] = useState(null);

  const audioRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(TRACKS_KEY, JSON.stringify(savedTracks));
    } catch {}
  }, [savedTracks]);

  useEffect(() => {
    try {
      localStorage.setItem(CATS_KEY, JSON.stringify(categories));
    } catch {}
  }, [categories]);

  const currentTrack = queue[currentIdx] || null;

  // Initial trending search on first open
  useEffect(() => {
    handleSearch('Arijit Singh');
  }, []);

  const handleSearch = async (term = query) => {
    const q = term.trim();
    if (!q) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&limit=20`
      );
      const data = await res.json();
      const mapped = (data.results || [])
        .filter((r) => r.previewUrl)
        .map((r) => ({
          id: `it-${r.trackId}`,
          title: r.trackName,
          artist: r.artistName,
          artwork: r.artworkUrl100?.replace('100x100bb', '400x400bb') || '/oreao_dp.jpg',
          audioUrl: r.previewUrl,
          source: 'online',
        }));
      setSearchResults(mapped);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const playTrackFromList = async (track, list) => {
    const idx = list.findIndex((t) => t.id === track.id);
    setQueue(list);
    setCurrentIdx(idx >= 0 ? idx : 0);

    // Ensure track is cached offline in IndexedDB automatically when played!
    const existing = savedTracks.find((t) => t.id === track.id);
    if (!existing) {
      setSavedTracks((prev) => [{ ...track, cachedOffline: true }, ...prev]);
    }

    let playableSrc = await getAudioBlobUrl(track.id);
    if (!playableSrc && track.audioUrl) {
      playableSrc = track.audioUrl;
      // Background cache audio blob for future offline playback
      fetch(track.audioUrl)
        .then((r) => r.blob())
        .then((blob) => saveAudioBlob(track.id, blob))
        .catch(() => {});
    }

    if (audioRef.current && playableSrc) {
      audioRef.current.src = playableSrc;
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }

    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: track.artist,
        artwork: [{ src: track.artwork || '/oreao_dp.jpg', sizes: '400x400', type: 'image/jpeg' }],
      });
    }
  };

  const togglePlay = () => {
    if (!audioRef.current || !currentTrack) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const playStep = (dir) => {
    if (queue.length === 0) return;
    const nextIdx = (currentIdx + dir + queue.length) % queue.length;
    playTrackFromList(queue[nextIdx], queue);
  };

  const handleImportAudioFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    for (const f of files) {
      const id = `loc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      await saveAudioBlob(id, f);
      const track = {
        id,
        title: f.name.replace(/\.[^.]+$/, ''),
        artist: 'Local Offline Audio',
        artwork: '/oreao_dp.jpg',
        audioUrl: '',
        source: 'local',
        cachedOffline: true,
      };
      setSavedTracks((prev) => [track, ...prev]);
    }
    e.target.value = '';
    setActiveTab('offline');
  };

  const toggleTrackInCategory = (catId, track) => {
    // Also ensure track exists in savedTracks
    setSavedTracks((prev) =>
      prev.some((t) => t.id === track.id) ? prev : [{ ...track, cachedOffline: true }, ...prev]
    );
    fetch(track.audioUrl || '')
      .then((r) => r.blob())
      .then((blob) => saveAudioBlob(track.id, blob))
      .catch(() => {});

    setCategories((prev) =>
      prev.map((c) => {
        if (c.id !== catId) return c;
        const exists = c.songIds.includes(track.id);
        return {
          ...c,
          songIds: exists ? c.songIds.filter((id) => id !== track.id) : [...c.songIds, track.id],
        };
      })
    );
  };

  const handleCreateCategory = (e) => {
    e.preventDefault();
    const clean = newCatName.trim();
    if (!clean) return;
    const id = `cat-${Date.now()}`;
    setCategories((prev) => [...prev, { id, name: clean, songIds: [] }]);
    setSelectedCatId(id);
    setNewCatName('');
  };

  const activeCategory = categories.find((c) => c.id === selectedCatId) || categories[0];
  const activeCatSongs = activeCategory
    ? savedTracks.filter((t) => activeCategory.songIds.includes(t.id))
    : [];

  return (
    <div className="min-h-screen bg-[#0b0912] pb-40 text-[#f3f4f6] safe-bottom">
      <audio
        ref={audioRef}
        onEnded={() => playStep(1)}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />

      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0b0912]/90 backdrop-blur-md safe-top">
        <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/oreao_dp.jpg"
              alt="Vikranta"
              className="h-9 w-9 rounded-full border border-[#a855f7]/60 object-cover"
            />
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">Vikranta</h1>
              <p className="font-mono text-[10px] text-[#a7a3b8]">ONLINE + OFFLINE MUSIC</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#a855f7]/45 bg-[#1d1830] px-3 py-1.5 text-xs font-semibold text-white"
          >
            <Upload className="h-3.5 w-3.5 text-[#c084fc]" />
            Import MP3
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            multiple
            onChange={handleImportAudioFiles}
            className="hidden"
          />
        </div>
      </header>

      <main className="mx-auto max-w-xl space-y-5 px-4 pt-4">
        {/* DISCOVER TAB */}
        {activeTab === 'discover' && (
          <section className="space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSearch(query);
              }}
              className="flex gap-2"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9ca3af]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search songs, artists, Hindi/Punjabi..."
                  className="w-full rounded-full border border-white/10 bg-[#14111f] py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#7d8496] focus:border-[#a855f7] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-full bg-gradient-to-r from-[#e040fb] to-[#7c3aed] px-5 text-xs font-semibold text-white"
              >
                {searching ? '...' : 'Search'}
              </button>
            </form>

            {/* Quick Occasion Chips */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {['Bollywood Party', 'Haldi Mehndi', 'Birthday Song', 'Shaadi Dance', 'Lo-fi Chill'].map(
                (tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      setQuery(tag);
                      handleSearch(tag);
                    }}
                    className="shrink-0 rounded-full border border-white/10 bg-[#14111f] px-3 py-1 text-xs text-[#d1d5db] hover:border-[#a855f7]"
                  >
                    {tag}
                  </button>
                )
              )}
            </div>

            <div className="space-y-2.5">
              {searchResults.map((track) => {
                const active = currentTrack?.id === track.id;
                return (
                  <div
                    key={track.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-2.5 ${
                      active
                        ? 'border-[#a855f7]/60 bg-[#1d1830]'
                        : 'border-white/10 bg-[#14111f]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => playTrackFromList(track, searchResults)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <img
                        src={track.artwork}
                        alt={track.title}
                        className="h-12 w-12 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-white">
                          {track.title}
                        </div>
                        <div className="truncate text-xs text-[#9ca3af]">{track.artist}</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      title="Save to Occasion Category"
                      onClick={() => setCategoryPickerTrack(track)}
                      className="shrink-0 rounded-full border border-white/15 bg-[#1d1830] p-2 text-[#c084fc] hover:border-[#a855f7]"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* CATEGORIES TAB */}
        {activeTab === 'categories' && (
          <section className="space-y-4">
            <form onSubmit={handleCreateCategory} className="flex gap-2">
              <input
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="New category (e.g. Reception, Garba)..."
                className="flex-1 rounded-full border border-white/10 bg-[#14111f] px-4 py-2 text-xs text-white placeholder-[#7d8496] focus:border-[#a855f7] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-full bg-[#a855f7] px-4 py-2 text-xs font-semibold text-white"
              >
                + Create
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCatId(cat.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                    activeCategory?.id === cat.id
                      ? 'bg-gradient-to-r from-[#e040fb] to-[#7c3aed] text-white'
                      : 'border border-white/10 bg-[#14111f] text-[#9ca3af]'
                  }`}
                >
                  {cat.name} ({cat.songIds.length})
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#14111f] p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-white">{activeCategory?.name}</h2>
                  <p className="text-xs text-[#9ca3af]">
                    {activeCatSongs.length} saved track(s) · Works offline
                  </p>
                </div>
                {activeCatSongs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => playTrackFromList(activeCatSongs[0], activeCatSongs)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#059669] px-4 py-2 text-xs font-semibold text-white"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Play All
                  </button>
                )}
              </div>

              {activeCatSongs.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#7d8496]">
                  Discover tab me kisi bhi song ke + button se yahan save karein.
                </p>
              ) : (
                <div className="mt-4 space-y-2">
                  {activeCatSongs.map((track) => (
                    <div
                      key={track.id}
                      className="flex items-center justify-between gap-3 rounded-xl bg-[#1d1830] p-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => playTrackFromList(track, activeCatSongs)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <img
                          src={track.artwork}
                          alt={track.title}
                          className="h-10 w-10 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-white">
                            {track.title}
                          </div>
                          <div className="truncate text-xs text-[#9ca3af]">{track.artist}</div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleTrackInCategory(activeCategory.id, track)}
                        className="p-1.5 text-[#9ca3af] hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* OFFLINE VAULT TAB */}
        {activeTab === 'offline' && (
          <section className="space-y-3">
            <div className="flex items-center justify-between rounded-2xl border border-[#34d399]/30 bg-[#059669]/10 p-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#34d399]">
                  <WifiOff className="h-4 w-4" />
                  UNLIMITED OFFLINE CACHE
                </div>
                <p className="mt-0.5 text-xs text-[#d1d5db]">
                  {savedTracks.length} track(s) cached on this device
                </p>
              </div>
              {savedTracks.length > 0 && (
                <button
                  type="button"
                  onClick={() => playTrackFromList(savedTracks[0], savedTracks)}
                  className="rounded-full bg-[#059669] px-4 py-2 text-xs font-semibold text-white"
                >
                  Play Offline
                </button>
              )}
            </div>

            {savedTracks.map((track) => (
              <div
                key={track.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#14111f] p-2.5"
              >
                <button
                  type="button"
                  onClick={() => playTrackFromList(track, savedTracks)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <img
                    src={track.artwork}
                    alt={track.title}
                    className="h-11 w-11 rounded-xl object-cover"
                  />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-white">{track.title}</div>
                    <div className="truncate text-xs text-[#9ca3af]">{track.artist}</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setCategoryPickerTrack(track)}
                  className="rounded-full border border-white/15 bg-[#1d1830] p-2 text-[#c084fc]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            ))}
          </section>
        )}

        {/* SUPPORT & ABOUT TAB */}
        {activeTab === 'support' && (
          <section className="space-y-3">
            <div className="rounded-2xl border border-white/10 bg-[#14111f] p-4">
              <h2 className="text-xs font-bold tracking-wider text-[#c084fc]">
                SUPPORT &amp; DEVELOPER
              </h2>
              <div className="mt-3 space-y-2.5">
                <a
                  href="https://github.com/vikrantsayz"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-xl bg-[#1d1830] p-3"
                >
                  <img
                    src="https://github.com/vikrantsayz.png"
                    alt="GitHub"
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <div>
                    <div className="text-sm font-semibold text-white">𝐕ɪᴋᴋᴜ &lt;/&gt;</div>
                    <div className="text-xs text-[#9ca3af]">GitHub Profile</div>
                  </div>
                </a>

                <a
                  href="https://www.instagram.com/vikrant.sayz/"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-xl bg-[#1d1830] p-3"
                >
                  <img
                    src="/oreao_dp.jpg"
                    alt="Instagram"
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <div>
                    <div className="text-sm font-semibold text-white">𝓞𝓻𝓮𝓪𝓸</div>
                    <div className="text-xs text-[#9ca3af]">Instagram Profile</div>
                  </div>
                </a>

                <a
                  href="https://t.me/vikrantsayz"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-xl bg-[#1d1830] p-3"
                >
                  <img
                    src="/telegram_dp.jpg"
                    alt="Telegram"
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <div>
                    <div className="text-sm font-semibold text-white">١٥٧٤♡</div>
                    <div className="text-xs text-[#9ca3af]">Telegram Profile</div>
                  </div>
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowPopup(true)}
              className="w-full rounded-2xl border border-[#a855f7]/45 bg-[#1d1830] py-3 text-xs font-semibold text-[#c084fc]"
            >
              Open Vikrant Sayz Support Card
            </button>
          </section>
        )}
      </main>

      {/* Mini Player Bar */}
      {currentTrack && (
        <div className="fixed bottom-16 left-0 right-0 z-30 mx-auto max-w-xl px-4">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#a855f7]/45 bg-[#181229]/95 p-2.5 shadow-xl backdrop-blur-md">
            <div className="flex min-w-0 items-center gap-2.5">
              <img
                src={currentTrack.artwork}
                alt={currentTrack.title}
                className="h-10 w-10 rounded-xl object-cover"
              />
              <div className="min-w-0">
                <div className="truncate text-xs font-bold text-white">{currentTrack.title}</div>
                <div className="truncate text-[10px] text-[#a7a3b8]">{currentTrack.artist}</div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => playStep(-1)} className="p-2 text-white">
                <SkipBack className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={togglePlay}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#0b0912]"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
              <button type="button" onClick={() => playStep(1)} className="p-2 text-white">
                <SkipForward className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-white/10 bg-[#0b0912]/95 backdrop-blur-md safe-bottom">
        <div className="mx-auto grid max-w-xl grid-cols-4 py-2 text-[11px] font-medium">
          {[
            { id: 'discover', label: 'Discover', icon: Disc3 },
            { id: 'categories', label: 'Categories', icon: FolderHeart },
            { id: 'offline', label: 'Offline', icon: Download },
            { id: 'support', label: 'Support', icon: UserCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center gap-1 py-1 ${
                  active ? 'text-[#c084fc]' : 'text-[#7d8496]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Save-to-Category Picker Modal */}
      {categoryPickerTrack && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-xs sm:items-center"
          onClick={() => setCategoryPickerTrack(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#14111f] p-5"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Music2 className="h-4 w-4 text-[#c084fc]" />
              Save "{categoryPickerTrack.title}" to:
            </div>
            <div className="mt-3 space-y-2">
              {categories.map((c) => {
                const added = c.songIds.includes(categoryPickerTrack.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleTrackInCategory(c.id, categoryPickerTrack)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                      added
                        ? 'border-[#34d399]/50 bg-[#059669]/15 text-[#34d399]'
                        : 'border-white/10 bg-[#1d1830] text-white'
                    }`}
                  >
                    <span>{c.name}</span>
                    {added && <Check className="h-4 w-4" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <SupportPopup open={showPopup} onClose={() => setShowPopup(false)} />
    </div>
  );
}
