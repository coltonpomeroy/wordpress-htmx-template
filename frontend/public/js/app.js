/**
 * WordPress HTMX Frontend Application
 * Transforms WordPress REST API JSON responses into HTML
 */

// Transform WordPress API responses into HTML
document.body.addEventListener('htmx:beforeSwap', function(evt) {
    // Check if this is a JSON response from WordPress API
    if (evt.detail.xhr.getResponseHeader('content-type')?.includes('application/json')) {
        try {
            const data = JSON.parse(evt.detail.serverResponse);
            evt.detail.serverResponse = transformResponse(data, evt.detail.requestConfig.path);
        } catch (e) {
            console.error('Error parsing response:', e);
        }
    }
});

/**
 * Route API response to appropriate render function
 */
function transformResponse(data, path) {
    if (!Array.isArray(data) && data.id) {
        // Single post/page
        return renderSinglePost(data);
    }

    if (path.includes('/categories')) {
        return renderCategories(data);
    }

    if (path.includes('/pages')) {
        return renderPages(data);
    }

    // Default: posts
    return renderPosts(data);
}

/**
 * Render posts grid
 */
function renderPosts(posts) {
    if (!posts.length) {
        return '<div class="welcome"><h2>No posts found</h2><p>Try a different search or check back later.</p></div>';
    }

    const html = posts.map(post => {
        const featuredImage = post._embedded?.['wp:featuredmedia']?.[0]?.source_url || '';
        const author = post._embedded?.author?.[0]?.name || 'Unknown';
        const date = new Date(post.date).toLocaleDateString('en-US', {
            year: 'numeric', month: 'long', day: 'numeric'
        });

        return `
            <article class="post-card">
                ${featuredImage ? `<img src="${featuredImage}" alt="${post.title.rendered}">` :
                  '<div style="height:200px;background:#e0e0e0;display:flex;align-items:center;justify-content:center;color:#999;">No Image</div>'}
                <div class="content">
                    <h2>
                        <a href="#" hx-get="/api/wp/v2/posts/${post.id}?_embed"
                           hx-target="#content" hx-swap="innerHTML" hx-indicator="#loading">
                            ${post.title.rendered}
                        </a>
                    </h2>
                    <div class="excerpt">${post.excerpt.rendered.replace(/<[^>]*>/g, '').substring(0, 150)}...</div>
                    <div class="meta">
                        <span>📅 ${date}</span>
                        <span>👤 ${author}</span>
                    </div>
                </div>
            </article>
        `;
    }).join('');

    return `<div class="posts-grid">${html}</div>`;
}

/**
 * Render single post view
 */
function renderSinglePost(post) {
    const author = post._embedded?.author?.[0]?.name || 'Unknown';
    const date = new Date(post.date).toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric'
    });

    return `
        <article class="single-post">
            <button hx-get="/api/wp/v2/posts?_embed" hx-target="#content"
                    hx-swap="innerHTML" hx-indicator="#loading"
                    style="margin-bottom:20px;background:transparent;border:1px solid var(--border);padding:8px 16px;border-radius:5px;cursor:pointer;">
                ← Back to Posts
            </button>
            <h1>${post.title.rendered}</h1>
            <div class="meta">
                <span>📅 ${date}</span> · <span>👤 ${author}</span>
            </div>
            <div class="content">${post.content.rendered}</div>
        </article>
    `;
}

/**
 * Render pages list
 */
function renderPages(pages) {
    if (!pages.length) {
        return '<div class="welcome"><h2>No pages found</h2></div>';
    }

    const html = pages.map(page => `
        <div class="page-item">
            <h3><a href="#" hx-get="/api/wp/v2/pages/${page.id}"
                   hx-target="#content" hx-swap="innerHTML" hx-indicator="#loading">
                ${page.title.rendered}
            </a></h3>
            <p>${page.excerpt.rendered.replace(/<[^>]*>/g, '').substring(0, 100) || 'No description'}</p>
        </div>
    `).join('');

    return `<h2 style="margin-bottom:20px;">📄 Pages</h2><div class="pages-list">${html}</div>`;
}

/**
 * Render categories list
 */
function renderCategories(categories) {
    if (!categories.length) {
        return '<div class="welcome"><h2>No categories found</h2></div>';
    }

    const html = categories.map(cat => `
        <span class="category-tag"
              hx-get="/api/wp/v2/posts?categories=${cat.id}&_embed"
              hx-target="#content"
              hx-swap="innerHTML"
              hx-indicator="#loading">
            ${cat.name}<span class="count">${cat.count}</span>
        </span>
    `).join('');

    return `<h2 style="margin-bottom:20px;">🏷️ Categories</h2><div class="categories-list">${html}</div>`;
}
