//https://newsapi.org/v2/everything?q=keyword&apiKey=35895351702743579328fcfcabf75f79
const API_KEY = '35895351702743579328fcfcabf75f79'; // API key
const PAGE_SIZE = 6;
let currentPage = 1;
let currentCategory = 'general';
let currentQuery = '';
let totalResults = 0;

// DOM elements
const newsContainer = document.getElementById('newsContainer');
const loadingIndicator = document.getElementById('loading');
const prevPageBtn = document.getElementById('prevPage');
const nextPageBtn = document.getElementById('nextPage');
const categoryButtons = document.querySelectorAll('.category-btn');
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');

function showLoading(show) {
  if (show) {
    loadingIndicator.classList.remove('d-none');
  } else {
    loadingIndicator.classList.add('d-none');
  }
}

function clearNews() {
  newsContainer.innerHTML = '';
}

function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function createNewsCard(article) {
  const {
    urlToImage,
    title,
    description,
    author,
    publishedAt,
    url
  } = article;

  const imageSrc = urlToImage || 'https://via.placeholder.com/400x180?text=No+Image';
  const displayAuthor = author || 'Unknown';

  const card = document.createElement('div');
  card.className = 'col-sm-12 col-md-6 col-lg-4 mb-4';

  card.innerHTML = `
    <div class="card h-100 shadow-sm">
      <img src="${imageSrc}" alt="News image" class="card-img-top" />
      <div class="card-body d-flex flex-column">
        <h5 class="card-title">${title}</h5>
        <p class="card-text flex-grow-1">${description || ''}</p>
        <small class="text-muted mb-2">By ${displayAuthor} | ${formatDate(publishedAt)}</small>
        <a href="${url}" target="_blank" rel="noopener noreferrer" class="btn btn-primary mt-auto">Read More</a>
      </div>
    </div>
  `;

  return card;
}

async function fetchNews(page = 1, category = 'general', query = '') {
  showLoading(true);
  clearNews();

  let url;

  if (query) {
    // Search query URL
    url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&pageSize=${PAGE_SIZE}&page=${page}&apiKey=${API_KEY}`;
  } else {
    // Category based top-headlines URL
    url = `https://newsapi.org/v2/top-headlines?country=us&category=${category}&pageSize=${PAGE_SIZE}&page=${page}&apiKey=${API_KEY}`;
  }

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('Network response was not ok');
    const data = await res.json();

    if (data.status !== 'ok') throw new Error(data.message || 'Error fetching news');

    totalResults = data.totalResults;
    if (totalResults === 0) {
      newsContainer.innerHTML = `<p class="text-center text-muted">No articles found. Try a different search </p>`;
      showLoading(false);
      return;
    }

    data.articles.forEach(article => {
      if (article.title && article.url) {
        newsContainer.appendChild(createNewsCard(article));
      }
    });

    updatePagination();
  } catch (error) {
    newsContainer.innerHTML = `<p class="text-center text-danger">Error fetching news: ${error.message}</p>`;
  } finally {
    showLoading(false);
  }
}

function updatePagination() {
  prevPageBtn.classList.toggle('disabled', currentPage <= 1);
  const maxPage = Math.ceil(totalResults / PAGE_SIZE);
  nextPageBtn.classList.toggle('disabled', currentPage >= maxPage);
}

prevPageBtn.addEventListener('click', () => {
  if (currentPage > 1) {
    currentPage--;
    fetchNews(currentPage, currentCategory, currentQuery);
  }
});

nextPageBtn.addEventListener('click', () => {
  const maxPage = Math.ceil(totalResults / PAGE_SIZE);
  if (currentPage < maxPage) {
    currentPage++;
    fetchNews(currentPage, currentCategory, currentQuery);
  }
});

categoryButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.classList.contains('active')) return;
    categoryButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    currentCategory = btn.dataset.category;
    currentQuery = '';
    searchInput.value = '';
    currentPage = 1;
    fetchNews(currentPage, currentCategory);
  });
});

searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const query = searchInput.value.trim();
  if (!query) return;

  categoryButtons.forEach(b => b.classList.remove('active'));
  currentQuery = query;
  currentPage = 1;
  fetchNews(currentPage, '', currentQuery);
});

// Initialize app with default category
document.querySelector('.category-btn[data-category="general"]').classList.add('active');
fetchNews();

