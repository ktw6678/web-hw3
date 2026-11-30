const board = document.getElementById("board");
const countEl = document.getElementById("count");
const likeCountEl = document.getElementById("likeCount");
const dialog = document.getElementById("detail");
const detailBody = document.getElementById("detailBody");
const closeDetailBtn = document.getElementById("closeDetail");

function posterUrl(path, size) {
  if (!path) return "";
  return "https://image.tmdb.org/t/p/" + size + path;
}

function search(list, keyword) {
  const q = keyword.trim().toLowerCase();
  if (!q) return list;
  return list.filter(function (m) {
    return m.title.toLowerCase().includes(q);
  });
}

function sortBy(list, key, desc) {
  const copy = list.slice();
  copy.sort(function (a, b) {
    let result = 0;
    if (key === "title") {
      result = a.title.localeCompare(b.title, "ko");
    } else if (key === "year") {
      result = a.year - b.year;
    } else {
      result = a.rating - b.rating;
    }
    return desc ? -result : result;
  });
  return copy;
}

function getView() {
  const keyword = document.getElementById("q").value;
  const type = document.querySelector('input[name="type"]:checked').value;
  const sortKey = document.getElementById("sort").value;

  let result = search(movies, keyword);
  if (type !== "all") {
    result = result.filter(function (m) {
      return m.type === type;
    });
  }
  return sortBy(result, sortKey, sortKey !== "title");
}

function renderCards(list) {
  board.innerHTML = "";
  countEl.textContent = list.length + "편";

  if (list.length === 0) {
    board.classList.add("is-empty");
  } else {
    board.classList.remove("is-empty");
  }

  for (let i = 0; i < list.length; i++) {
    const m = list[i];
    const card = document.createElement("article");
    card.className = "card";
    card.setAttribute("data-type", m.type);
    card.setAttribute("data-title", m.title);

    const rankHtml = m.type === "boxoffice"
      ? '<span class="rank">' + m.rank + "위</span>"
      : "";

    let posterHtml = "";
    if (m.poster) {
      posterHtml = '<img src="' + posterUrl(m.poster, "w342") + '" alt="' + m.title + '">';
    } else {
      card.classList.add("no-poster");
      posterHtml = '<div class="poster-fallback">' + m.title[0] + "</div>";
    }

    const hotClass = m.rating >= 8 ? "badge hot" : "badge";
    const isLiked = liked.includes(m.title);
    const likeClass = isLiked ? "like liked" : "like";
    const likeText = isLiked ? "찜 해제" : "찜";

    card.innerHTML =
      rankHtml +
      posterHtml +
      '<div class="info">' +
        "<h3>" + m.title + "</h3>" +
        '<span class="' + hotClass + '">' + m.rating + "</span>" +
      "</div>" +
      '<button type="button" class="' + likeClass + '">' + likeText + "</button>";

    board.appendChild(card);
  }

  likeCountEl.textContent = liked.length;
}

function openDetail(title) {
  const movie = movies.find(function (m) {
    return m.title === title;
  });
  if (!movie) return;

  const imgHtml = movie.poster
    ? '<img src="' + posterUrl(movie.poster, "w500") + '" alt="' + movie.title + '">'
    : '<div class="poster-fallback">' + movie.title[0] + "</div>";

  const overviewText = movie.overview ? movie.overview : "줄거리 정보가 없습니다.";

  detailBody.innerHTML =
    imgHtml +
    "<h2>" + movie.title + "</h2>" +
    "<p>개봉일: " + movie.date + ", 평점: " + movie.rating + "</p>" +
    "<p>" + overviewText + "</p>";

  dialog.showModal();
}

const liked = JSON.parse(localStorage.getItem("liked") || "[]");
function saveLiked() {
  localStorage.setItem("liked", JSON.stringify(liked));
}

function refresh() {
  renderCards(getView());
}

refresh();

document.getElementById("q").addEventListener("input", refresh);
document.getElementById("sort").addEventListener("change", refresh);
document.getElementById("typeFilter").addEventListener("change", refresh);

board.addEventListener("click", function (e) {
  const card = e.target.closest(".card");
  if (!card) return;
  const title = card.getAttribute("data-title");

  if (e.target.closest(".like")) {
    const idx = liked.indexOf(title);
    if (idx === -1) {
      liked.push(title);
    } else {
      liked.splice(idx, 1);
    }
    saveLiked();
    refresh();
    return;
  }

  openDetail(title);
});

closeDetailBtn.addEventListener("click", function () {
  dialog.close();
});
