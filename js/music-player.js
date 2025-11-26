// =============================================
// 🎵 music-player.js
// - เล่น YouTube ด้วย Iframe API
// - มีปุ่ม Play / Pause, Prev, Next
// - เปิด Modal เลือกเพลงได้
// - จำเพลงล่าสุดด้วย localStorage
// =============================================

// ---------- ค่าเริ่มต้น & เพลย์ลิสต์ ----------
let player;
let isPlaying = false;

// รายการเพลง (เปลี่ยน videoId / title ได้ตามใจเลย)
const MUSIC_LIST = [
  { id: "9jEp4bL0TxU", title: "🎵 เพลง 1" },
  { id: "DXzqL0LJXQ0", title: "🎵 เพลง 2" },
  { id: "eJdOTLlzkNU", title: "🎵 เพลง 3" },
  { id: "0x_vaUOrotU", title: "🎵 เพลง 4" },
];

// key สำหรับจำเพลงล่าสุดใน localStorage
const STORAGE_KEY = "gh_current_track_index";

// โหลด index เพลงล่าสุด ถ้าไม่มีให้เป็น 0
let currentTrackIndex = Number(localStorage.getItem(STORAGE_KEY)) || 0;
if (currentTrackIndex < 0 || currentTrackIndex >= MUSIC_LIST.length) {
  currentTrackIndex = 0;
}
let currentVideoId = MUSIC_LIST[currentTrackIndex].id;

// ---------- โหลด YouTube Iframe API ----------
const tag = document.createElement("script");
tag.src = "https://www.youtube.com/iframe_api";
const firstScriptTag = document.getElementsByTagName("script")[0];
firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

// ---------- สร้าง Player เมื่อ API พร้อม ----------
function onYouTubeIframeAPIReady() {
  const container = document.getElementById("hiddenYoutubePlayer");
  if (!container) {
    console.warn("ไม่พบ #hiddenYoutubePlayer ในหน้า HTML");
    return;
  }

  player = new YT.Player("hiddenYoutubePlayer", {
    height: "1",
    width: "1",
    videoId: currentVideoId,
    playerVars: {
      autoplay: 0,
      controls: 0,
      showinfo: 0,
      origin: window.location.origin,
    },
    events: {
      onReady: onPlayerReady,
      onStateChange: onPlayerStateChange,
    },
  });
}

// ---------- ฟังก์ชันช่วย ----------
function updateTrackTitle() {
  const titleEl = document.getElementById("trackTitle");
  if (!titleEl) return;

  const track = MUSIC_LIST[currentTrackIndex];
  titleEl.textContent = track ? track.title : "🎵 เพลง";
}

// เล่นเพลงตาม index ใน MUSIC_LIST
function playTrackByIndex(index) {
  if (!player) return;
  if (index < 0 || index >= MUSIC_LIST.length) return;

  currentTrackIndex = index;
  currentVideoId = MUSIC_LIST[index].id;
  localStorage.setItem(STORAGE_KEY, currentTrackIndex);

  player.loadVideoById(currentVideoId);
  player.unMute();
  player.setVolume(100);
  player.playVideo();
  isPlaying = true;

  updateTrackTitle();
}

// เล่นเพลงตาม videoId (ใช้ตอนกดเลือกจาก modal)
function playTrackByVideoId(videoId, titleFromButton) {
  if (!player) return;

  const idx = MUSIC_LIST.findIndex((t) => t.id === videoId);
  if (idx !== -1) {
    // ถ้าอยู่ในเพลย์ลิสต์เรา → ใช้ index นั้น
    playTrackByIndex(idx);
  } else {
    // ถ้าไม่อยู่ในเพลย์ลิสต์ (เผื่ออนาคต) ก็เล่นตรง ๆ
    currentVideoId = videoId;
    player.loadVideoById(videoId);
    player.unMute();
    player.setVolume(100);
    player.playVideo();
    isPlaying = true;
  }

  // ตั้งชื่อเพลงบน UI
  const titleEl = document.getElementById("trackTitle");
  if (titleEl) {
    if (titleFromButton) titleEl.textContent = titleFromButton;
    else updateTrackTitle();
  }
}

// เพลงถัดไป
function nextTrack() {
  let next = currentTrackIndex + 1;
  if (next >= MUSIC_LIST.length) next = 0;
  playTrackByIndex(next);
}

// เพลงก่อนหน้า
function prevTrack() {
  let prev = currentTrackIndex - 1;
  if (prev < 0) prev = MUSIC_LIST.length - 1;
  playTrackByIndex(prev);
}

// ---------- Callback ของ Player ----------
function onPlayerReady(event) {
  // แค่ตั้งชื่อเพลงตาม track ที่เลือก (ยังไม่ auto-play)
  updateTrackTitle();
}

function onPlayerStateChange(event) {
  const visualizer = document.getElementById("waveVisualizer");
  const playIcon = document.querySelector("#playPauseBtn i");

  if (event.data === YT.PlayerState.PLAYING) {
    isPlaying = true;
    if (playIcon) playIcon.className = "bi bi-pause-fill";
    visualizer?.classList.add("visualizer-active");
  } else {
    isPlaying = false;
    if (playIcon) playIcon.className = "bi bi-play-fill";
    visualizer?.classList.remove("visualizer-active");
  }
}

// ---------- ผูก Event หลัง DOM โหลด ----------
document.addEventListener("DOMContentLoaded", () => {
  // ปุ่ม Play / Pause
  const playBtn = document.getElementById("playPauseBtn");
  playBtn?.addEventListener("click", () => {
    if (!player) return;

    if (isPlaying) {
      player.pauseVideo();
    } else {
      player.unMute();
      player.setVolume(100);
      player.playVideo();
    }
  });

  // ปุ่ม Prev / Next
  // ถ้ามี id ให้ใช้ id ก่อน
  let prevBtn = document.getElementById("btnPrev");
  let nextBtn = document.getElementById("btnNext");

  // ถ้ายังไม่ได้ใส่ id ใน HTML จะ fallback หา .small-btn 2 ตัวแรกแทน
  if (!prevBtn || !nextBtn) {
    const smallBtns = document.querySelectorAll(".player-controls .small-btn");
    if (smallBtns.length >= 2) {
      prevBtn = prevBtn || smallBtns[0];
      nextBtn = nextBtn || smallBtns[smallBtns.length - 1];
    }
  }

  prevBtn?.addEventListener("click", prevTrack);
  nextBtn?.addEventListener("click", nextTrack);

  // ปุ่มไอคอนเพลง (เปิด modal เลือกเพลง)
  const openSelector = document.getElementById("openMusicSelector");
  const musicModalEl = document.getElementById("musicSelectModal");
  let musicModal = null;

  if (musicModalEl && window.bootstrap) {
    musicModal = new bootstrap.Modal(musicModalEl);
  }

  openSelector?.addEventListener("click", () => {
    musicModal?.show();
  });

  // ปุ่มเลือกเพลงใน Modal (.music-choice)
  document.querySelectorAll(".music-choice").forEach((btn) => {
    btn.addEventListener("click", () => {
      const vid = btn.dataset.videoId;
      const title = btn.dataset.title;

      if (vid) {
        playTrackByVideoId(vid, title);
      }

      musicModal?.hide();
    });
  });

  // ตอนโหลดหน้า ให้ตั้งชื่อเพลงตามเพลงล่าสุดที่จำไว้
  updateTrackTitle();
});
