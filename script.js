// Sample creators and videos (Using reliable open-source test videos)
const creators = [
  { id: 1, name: "Nature Explorer", initials: "NE" },
  { id: 2, name: "Tech Daily", initials: "TD" },
  { id: 3, name: "Animation Studio", initials: "AS" }
];

const videos = [
  {
    id: 101,
    creatorId: 1,
    caption: "Morning wildlife and peaceful scenery in high definition.",
    videoUrl: "https://googleapis.com",
    likes: 24,
    liked: false
  },
  {
    id: 102,
    creatorId: 3,
    caption: "Classic animated short film clip! Watch till the end.",
    videoUrl: "https://googleapis.com",
    likes: 89,
    liked: false
  },
  {
    id: 103,
    creatorId: 2,
    caption: "Testing out new camera angles on the road.",
    videoUrl: "https://googleapis.com",
    likes: 15,
    liked: false
  }
];

// App State
let currentUser = localStorage.getItem("fb_user") || null;
let followingIds = JSON.parse(localStorage.getItem("fb_following")) || [];
let currentTab = "all";

// DOM Elements
const loginScreen = document.getElementById("login-screen");
const appScreen = document.getElementById("app-screen");
const loginForm = document.getElementById("login-form");
const logoutBtn = document.getElementById("logout-btn");
const displayUsername = document.getElementById("display-username");
const feedContainer = document.getElementById("feed-container");
const usersList = document.getElementById("users-list");
const followingCount = document.getElementById("following-count");

// Initialize App
function init() {
  if (currentUser) {
    showApp();
  } else {
    showLogin();
  }
}

// Handle Login
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const username = document.getElementById("username-input").value.trim();
  if (username) {
    currentUser = username;
    localStorage.setItem("fb_user", currentUser);
    showApp();
  }
});

// Handle Logout
logoutBtn.addEventListener("click", () => {
  currentUser = null;
  localStorage.removeItem("fb_user");
  showLogin();
});

function showLogin() {
  loginScreen.classList.remove("hidden");
  appScreen.classList.add("hidden");
}

function showApp() {
  loginScreen.classList.add("hidden");
  appScreen.classList.remove("hidden");
  displayUsername.textContent = currentUser;
  updateFollowingCount();
  renderSidebar();
  renderFeed();
}

// Toggle Follow / Unfollow
function toggleFollow(creatorId) {
  if (followingIds.includes(creatorId)) {
    followingIds = followingIds.filter(id => id !== creatorId);
  } else {
    followingIds.push(creatorId);
  }
  localStorage.setItem("fb_following", JSON.stringify(followingIds));
  updateFollowingCount();
  renderSidebar();
  renderFeed();
}

function updateFollowingCount() {
  followingCount.textContent = followingIds.length;
}

// Switch between "Home Feed" and "Following" tabs
function switchTab(tab) {
  currentTab = tab;
  document.querySelectorAll(".tab-btn").forEach(btn => btn.classList.remove("active"));
  event.target.classList.add("active");
  renderFeed();
}

// Like a video
function toggleLike(videoId) {
  const video = videos.find(v => v.id === videoId);
  if (video) {
    video.liked = !video.liked;
    video.likes += video.liked ? 1 : -1;
    renderFeed();
  }
}

// Render Sidebar ("People to Follow")
function renderSidebar() {
  usersList.innerHTML = "";
  creators.forEach(creator => {
    const isFollowing = followingIds.includes(creator.id);
    const row = document.createElement("div");
    row.className = "user-row";
    row.innerHTML = `
      <div class="author-info">
        <div class="avatar">${creator.initials}</div>
        <strong>${creator.name}</strong>
      </div>
      <button class="btn-follow ${isFollowing ? 'following' : ''}" onclick="toggleFollow(${creator.id})">
        ${isFollowing ? 'Following' : '+ Follow'}
      </button>
    `;
    usersList.appendChild(row);
  });
}

// Render Video Feed
function renderFeed() {
  feedContainer.innerHTML = "";
  
  const filteredVideos = currentTab === "following"
    ? videos.filter(v => followingIds.includes(v.creatorId))
    : videos;

  if (filteredVideos.length === 0) {
    feedContainer.innerHTML = `
      <div class="post-card" style="padding: 30px; text-align: center; color: #65676b;">
        <p>You aren't following anyone yet. Click <strong>+ Follow</strong> on the right to see their videos here!</p>
      </div>
    `;
    return;
  }

  filteredVideos.forEach(video => {
    const creator = creators.find(c => c.id === video.creatorId);
    const isFollowing = followingIds.includes(creator.id);

    const card = document.createElement("div");
    card.className = "post-card";
    card.innerHTML = `
      <div class="post-header">
        <div class="author-info">
          <div class="avatar">${creator.initials}</div>
          <div>
            <strong>${creator.name}</strong>
            <div style="font-size: 0.8rem; color: #65676b;">Suggested Video</div>
          </div>
        </div>
        <button class="btn-follow ${isFollowing ? 'following' : ''}" onclick="toggleFollow(${creator.id})">
          ${isFollowing ? 'Following' : '+ Follow'}
        </button>
      </div>
      <p class="post-caption">${video.caption}</p>
      <div class="video-wrapper">
        <video controls preload="metadata">
          <source src="${video.videoUrl}" type="video/mp4">
          Your browser does not support the video tag.
        </video>
      </div>
      <div class="post-actions">
        <button class="action-btn ${video.liked ? 'liked' : ''}" onclick="toggleLike(${video.id})">
          👍 Like (${video.likes})
        </button>
      </div>
    `;
    feedContainer.appendChild(card);
  });
}

// Start the app
init();