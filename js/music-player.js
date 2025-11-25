// =============================================
// ไฟล์: js/music-player.js (ควบคุม YouTube API)
// =============================================

let player; // ตัวแปรเก็บ YouTube Player Object
let isPlaying = false; // สถานะการเล่น

// 1. โหลด YouTube Iframe API Script (วิธีนี้เป็นมาตรฐานของ Google)
var tag = document.createElement('script');
tag.src = "https://www.youtube.com/iframe_api";
var firstScriptTag = document.getElementsByTagName('script')[0];
firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

// 2. ฟังก์ชันหลัก: สร้าง Player เมื่อ API พร้อม
function onYouTubeIframeAPIReady() {
    player = new YT.Player('hiddenYoutubePlayer', {
        height: '1', // ซ่อน Player ไว้
        width: '1',
        // ID เพลง Live Stream (Lofi Girl) - ใช้สำหรับการทดสอบ
        videoId: 'ckNE0vsmzSo', 
        playerVars: {
            'autoplay': 0, 
            'controls': 0, 
            'showinfo': 0,
            'origin': window.location.origin // ช่วยแก้ปัญหา CORS
        },
        events: {
            'onReady': onPlayerReady,
            'onStateChange': onPlayerStateChange
        }
    });
}

// 3. เมื่อ Player พร้อมใช้งาน
function onPlayerReady(event) {
    // ดึงชื่อเพลงมาแสดง
    const videoData = player.getVideoData();
    if (videoData && videoData.title) {
        document.getElementById('trackTitle').innerText = videoData.title;
    } else {
        document.getElementById('trackTitle').innerText = "LIVE Lo-fi Music";
    }
}

// 4. เมื่อสถานะ Player เปลี่ยนแปลง (ใช้ควบคุม Visualizer และ Icon)
function onPlayerStateChange(event) {
    const visualizer = document.getElementById('waveVisualizer');
    const playIcon = document.querySelector('#playPauseBtn i');

    if (event.data == YT.PlayerState.PLAYING) {
        isPlaying = true;
        playIcon.className = 'bi bi-pause-fill';
        visualizer.classList.add('visualizer-active'); // สั่งให้ CSS Animation ทำงาน
    } else {
        isPlaying = false;
        playIcon.className = 'bi bi-play-fill';
        visualizer.classList.remove('visualizer-active'); // หยุด Visualizer
    }
}

// 5. ฟังก์ชันควบคุมปุ่ม Play/Pause (ผูกกับปุ่มใน HTML)
document.getElementById('playPauseBtn')?.addEventListener('click', function() {
    if (!player) return;

    if (isPlaying) {
        player.pauseVideo();
    } else {
        // บังคับเปิดเสียงและเล่น (สำคัญมากสำหรับ Browser ใหม่ๆ)
        player.unMute(); 
        player.setVolume(100);
        player.playVideo();
    }
});