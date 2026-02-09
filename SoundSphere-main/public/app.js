document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = 'login.html';
      return;
    }
  
    fetchSongs();
    fetchPlaylists();
  
    document.getElementById('createPlaylist').addEventListener('click', createPlaylist);
    document.getElementById('logoutBtn').addEventListener('click', logout);
  });
  
  function fetchSongs() {
    fetch('/songs', {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    })
      .then(response => response.json())
      .then(songs => {
        const songList = document.getElementById('songs');
        songs.forEach(song => {
          const li = document.createElement('li');
          li.textContent = `${song.title} - ${song.artist}`;
          li.onclick = () => playSong(song.filePath);
          songList.appendChild(li);
        });
      });
  }
  
  function fetchPlaylists() {
    fetch('/playlists', {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    })
      .then(response => response.json())
      .then(playlists => {
        const playlistList = document.getElementById('playlists');
        playlists.forEach(playlist => {
          const li = document.createElement('li');
          li.textContent = playlist.name;
          playlistList.appendChild(li);
        });
      });
  }
  
  function createPlaylist() {
    const name = document.getElementById('playlistName').value;
    fetch('/playlists', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({ name })
    })
      .then(response => response.json())
      .then(() => {
        fetchPlaylists();
        document.getElementById('playlistName').value = '';
      });
  }
  
  function playSong(filePath) {
    const audioPlayer = document.getElementById('audioPlayer');
    audioPlayer.src = filePath;
    audioPlayer.play();
  }
  
  function logout() {
    localStorage.removeItem('token');
    window.location.href = 'login.html';
  }
  