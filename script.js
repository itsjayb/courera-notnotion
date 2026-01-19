// DOM Elements
const newsContainer = document.getElementById('news-container');
const categoryBtns = document.querySelectorAll('.category-btn');

// API Configuration Object
const apiConfig = {
    "us-all": "https://newsapi.org/v2/top-headlines?country=us&apiKey=30e3b08e36bb482eb24bf2c13eab98b3",
    "in-all": "https://newsapi.org/v2/top-headlines?country=in&apiKey=30e3b08e36bb482eb24bf2c13eab98b3",
    "jp-all": "https://newsapi.org/v2/top-headlines?country=jp&apiKey=30e3b08e36bb482eb24bf2c13eab98b3",
    "ru-all": "https://newsapi.org/v2/top-headlines?country=ru&apiKey=30e3b08e36bb482eb24bf2c13eab98b3",
};

// Articles storage
let articles = [];

// Function to fetch news from API
async function fetchNews(category) {
    const apiUrl = apiConfig[category];
    
    if (!apiUrl) {
        console.error('Invalid category:', category);
        return;
    }

    try {
        // Show loading state
        newsContainer.innerHTML = '<p style="text-align: center; padding: 40px;">Loading news...</p>';
        
        const response = await fetch(apiUrl);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.status === 'ok' && data.articles) {
            articles = data.articles;
            displayNewsCards(articles);
        } else {
            throw new Error('Invalid API response');
        }
    } catch (error) {
        console.error('Error fetching news:', error);
        newsContainer.innerHTML = `<p style="text-align: center; padding: 40px; color: #d32f2f;">Error loading news. Please try again later.</p>`;
    }
}

// Function to format date
function formatDate(dateString) {
    if (!dateString) return 'Date unavailable';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

// Function to create and display news cards
function displayNewsCards(articles) {
    // Clear existing cards
    newsContainer.innerHTML = '';
    
    if (!articles || articles.length === 0) {
        newsContainer.innerHTML = '<p style="text-align: center; padding: 40px;">No news articles found.</p>';
        return;
    }
    
    // Create card for each article
    articles.forEach(article => {
        const card = createNewsCard(article);
        newsContainer.appendChild(card);
    });
}

// Function to create a single news card element
function createNewsCard(article) {
    // Create main article element
    const articleElement = document.createElement('article');
    articleElement.className = 'news-card';
    
    // Create image container
    const imageDiv = document.createElement('div');
    imageDiv.className = 'article-image';
    const img = document.createElement('img');
    img.src = article.urlToImage || 'https://via.placeholder.com/200x150?text=No+Image';
    img.alt = article.title || 'Article image';
    img.onerror = function() {
        this.src = 'https://via.placeholder.com/200x150?text=No+Image';
    };
    imageDiv.appendChild(img);
    
    // Create content container
    const contentDiv = document.createElement('div');
    contentDiv.className = 'article-content';
    
    // Create headline
    const headline = document.createElement('h2');
    headline.className = 'article-headline';
    const highlightSpan = document.createElement('span');
    highlightSpan.className = 'highlight';
    highlightSpan.textContent = article.title || 'No title available';
    headline.appendChild(highlightSpan);
    
    // Create summary
    const summary = document.createElement('p');
    summary.className = 'article-summary';
    summary.textContent = article.description || article.content?.substring(0, 150) + '...' || 'No description available';
    
    // Create meta information
    const metaDiv = document.createElement('div');
    metaDiv.className = 'article-meta';
    
    const timestamp = document.createElement('span');
    timestamp.className = 'article-timestamp';
    timestamp.textContent = formatDate(article.publishedAt);
    
    const sourceTag = document.createElement('span');
    sourceTag.className = 'source-tag';
    sourceTag.textContent = article.source?.name || 'Unknown Source';
    
    metaDiv.appendChild(timestamp);
    metaDiv.appendChild(sourceTag);
    
    // Append to content div
    contentDiv.appendChild(headline);
    contentDiv.appendChild(summary);
    contentDiv.appendChild(metaDiv);
    
    // Create action button
    const actionDiv = document.createElement('div');
    actionDiv.className = 'article-action';
    const readBtn = document.createElement('button');
    readBtn.className = 'read-article-btn';
    readBtn.textContent = 'Read Article →';
    readBtn.onclick = function() {
        if (article.url) {
            window.open(article.url, '_blank');
        }
    };
    actionDiv.appendChild(readBtn);
    
    // Append all to article element
    articleElement.appendChild(imageDiv);
    articleElement.appendChild(contentDiv);
    articleElement.appendChild(actionDiv);
    
    return articleElement;
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
    console.log("Script loaded");
    
    // Add click event listeners to category buttons
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active class from all buttons
            categoryBtns.forEach(b => b.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Get category from data attribute
            const category = this.getAttribute('data-category');
            
            // Fetch and display news for selected category
            fetchNews(category);
        });
    });
    
    // Set first category button as active on first load
    const defaultCategory = 'us-all';
    const firstBtn = document.querySelector(`.category-btn[data-category="${defaultCategory}"]`);
    if (firstBtn) {
        firstBtn.classList.add('active');
    }
    
    // Load default category
    fetchNews(defaultCategory);
});