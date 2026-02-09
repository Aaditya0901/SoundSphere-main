document.addEventListener("DOMContentLoaded", function () {
    const songs = [
        { title: "Espresso", src: "/songs/Sabrina Carpenter - Espresso (Official Video).mp3" },
        { title: "Blank Space", src: "/songs/Taylor Swift - Blank Space.mp3" },
        { title: "Baby", src: "/songs/Justin Bieber - Baby (Lyrics) Feat. Ludacris.mp3" },
        { title: "Shape of You", src: "/songs/Ed Sheeran - Shape of You (Official Music Video).mp3" },
        { title: "Perfect", src: "/songs/Ed Sheeran - Perfect (Lyrics).mp3" },
        { title: "Hymn For The Weekend", src: "/songs/Coldplay - Hymn For The Weekend (Official Video).mp3" },
        { title: "Thick Of It", src: "/songs/KSI - Thick Of It (feat. Trippie Redd) [Official Music Video].mp3" },
        { title: "Die With A Smile", src: "/songs/Lady Gaga, Bruno Mars - Die With A Smile (Official Music Video).mp3" },
        { title: "There's Nothing Holdin' Me Back", src: "/songs/Shawn Mendes - There's Nothing Holdin' Me Back (Official Music Video).mp3" },
        { title: "Blue", src: "/songs/yung kai - blue (Lyrics).mp3" }
    ];

    const songList = document.getElementById("songs");
    const audioPlayer = document.getElementById("audioPlayer");

    songs.forEach(song => {
        const li = document.createElement("li");
        li.textContent = song.title;
        li.addEventListener("click", function () {
            audioPlayer.src = song.src;
            audioPlayer.play();
        });
        songList.appendChild(li);
    });

    document.getElementById("createPlaylist").addEventListener("click", function () {
        const playlistName = document.getElementById("playlistName").value.trim();
        if (playlistName) {
            const playlists = document.getElementById("playlists");
            const li = document.createElement("li");
            li.textContent = playlistName;
            playlists.appendChild(li);
            document.getElementById("playlistName").value = "";
        }
    });
});
