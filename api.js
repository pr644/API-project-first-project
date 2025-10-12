let currentJoke = "";
let history = [];
let laughCounter = (function () {
  let count = 0;
  return function () {
    count++;
    return count;
  };
})();

let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
updateFavorites();

async function getJoke() {
  showLoader(true);
  document.getElementById("setup").innerText = "Loading joke...";
  document.getElementById("punchline").innerText = "";
  document.getElementById("hindi").innerText = "";

  try {
    let response = await fetch("https://official-joke-api.appspot.com/random_joke"); 
    let data = await response.json();

    currentJoke = `${data.setup} - ${data.punchline}`;

    document.getElementById("setup").textContent = data.setup;
    document.getElementById("punchline").textContent = data.punchline;

    document.getElementById("counter").textContent = laughCounter();
    addToHistory(currentJoke);
  } catch {
    document.getElementById("setup").textContent = "Oops! Failed to load joke.";
    document.getElementById("punchline").textContent = "";
  } 
  showLoader(false);
}

async function translateJoke() {
  if (!currentJoke) return alert("Please get a joke first!");
  document.getElementById("hindi").innerText = "Translating...";
  try {
    let response = await fetch("https://api.mymemory.translated.net/get?q=" + encodeURIComponent(currentJoke) + "&langpair=en|hi");
    let data = await response.json();
    document.getElementById("hindi").innerText = "🇮🇳 " + data.responseData.translatedText;
  } catch {
    document.getElementById("hindi").innerText = "Translation failed 😞";
  } 
}

function saveJoke() {
  if (currentJoke) {
    favorites.push(currentJoke);
    localStorage.setItem("favorites", JSON.stringify(favorites));
    updateFavorites();
  }
}

function updateFavorites(list = favorites) {
  let ul = document.getElementById("favorites");
  ul.innerHTML = "";
  list.forEach((joke, index) => {
    let li = document.createElement("li");
    li.textContent = joke;

    let delBtn = document.createElement("button");
    delBtn.textContent = "❌";
    delBtn.onclick = () => deleteFavorite(index);

    li.appendChild(delBtn);
    ul.appendChild(li);
  });
}

function deleteFavorite(index) {
  favorites.splice(index, 1);
  localStorage.setItem("favorites", JSON.stringify(favorites));
  updateFavorites();
}

function showLoader(show) {  
  document.getElementById("loader").classList.toggle("hidden", !show);
}

function copyJoke() {
  if (currentJoke) {
    navigator.clipboard.writeText(currentJoke);
    alert("✅ Joke copied!");
  } else {
    alert("⚠️ No joke to copy!");
  }
}

function addToHistory(joke) {
  history.unshift(joke);
  if (history.length > 5) history.pop();
  let ul = document.getElementById("history");
  ul.innerHTML = "";
  history.forEach(j => {
    let li = document.createElement("li");
    li.textContent = j;
    ul.appendChild(li);
  });
}

function speakJoke() {
  if (currentJoke) {
    let utter = new SpeechSynthesisUtterance(currentJoke);
    speechSynthesis.speak(utter);
  }
}

document.getElementById("joke-btn").addEventListener("click", getJoke);
document.getElementById("save-btn").addEventListener("click", saveJoke);
document.getElementById("translate-btn").addEventListener("click", translateJoke);
document.getElementById("copyJoke").addEventListener("click", copyJoke);
document.getElementById("speak-btn").addEventListener("click", speakJoke);

document.getElementById("clear-favorites").addEventListener("click", () => {
  favorites = [];
  localStorage.removeItem("favorites");
  updateFavorites();
});

document.getElementById("share-whatsapp").addEventListener("click", () => {
  if (!currentJoke) return alert("Get a joke first!");
  window.open("https://wa.me/?text=" + encodeURIComponent(currentJoke), "_blank");
});

document.getElementById("share-twitter").addEventListener("click", () => {
  if (!currentJoke) return alert("Get a joke first!");
  window.open("https://twitter.com/intent/tweet?text=" + encodeURIComponent(currentJoke), "_blank");
});

document.getElementById("toggle-mode").addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  document.querySelectorAll("button").forEach(btn => btn.classList.toggle("dark-mode"));
});

document.querySelectorAll(".category-btn").forEach(btn => {
  btn.addEventListener("click", async () => {
    let category = btn.getAttribute("data-category");
    showLoader(true);
    try {
      let response = await fetch(`https://v2.jokeapi.dev/joke/${category}?type=single`);
      let data = await response.json();
      currentJoke = data.joke || `${data.setup} - ${data.delivery}`;
      document.getElementById("setup").textContent = data.joke || data.setup;
      document.getElementById("punchline").textContent = data.delivery || "";
      addToHistory(currentJoke);
    } catch {
      document.getElementById("setup").textContent = "Failed to load joke.";
      document.getElementById("punchline").textContent = "";
    }
    showLoader(false);
  });
});

document.getElementById("search").addEventListener("input", (e) => {
  let term = e.target.value.toLowerCase();
  let filtered = favorites.filter(joke => joke.toLowerCase().includes(term));
  updateFavorites(filtered);
});



const clearHistoryBtn = document.getElementById("clear-history");
const historyList = document.getElementById("history");

clearHistoryBtn.addEventListener("click", () => {
  historyList.innerHTML = ""; 
  localStorage.removeItem("jokeHistory"); 
});





