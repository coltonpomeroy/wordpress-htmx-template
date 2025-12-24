# WordPress Headless + HTMX + MySQL

A Docker-based setup for running WordPress as a headless CMS with an HTMX-powered frontend.

## Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   HTMX Frontend │────▶│    WordPress    │────▶│      MySQL      │
│   (nginx:3000)  │     │  (apache:8080)  │     │    (db:3306)    │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

## Quick Start

1. **Clone and start the containers:**
   ```bash
   docker-compose up -d
   ```

2. **Complete WordPress setup:**
   - Open http://localhost:8080
   - Follow the WordPress installation wizard
   - Create your admin account

3. **View the HTMX frontend:**
   - Open http://localhost:3000
   - The frontend will fetch content from WordPress REST API

## URLs

| Service          | URL                     |
|------------------|-------------------------|
| HTMX Frontend    | http://localhost:3000   |
| WordPress Admin  | http://localhost:8080/wp-admin |
| WordPress API    | http://localhost:8080/wp-json/wp/v2/ |

## API Endpoints

The frontend proxies WordPress API requests through `/api/`:

- `GET /api/wp/v2/posts` - List posts
- `GET /api/wp/v2/posts/{id}` - Single post
- `GET /api/wp/v2/pages` - List pages
- `GET /api/wp/v2/categories` - List categories
- `GET /api/wp/v2/posts?search={query}` - Search posts

## Configuration

### Environment Variables (.env)

```env
DB_ROOT_PASSWORD=your_root_password
DB_NAME=wordpress
DB_USER=wpuser
DB_PASSWORD=your_password
```

### Enable Featured Images in API

After WordPress setup, add to your theme's `functions.php` or use a plugin:

```php
add_action('after_setup_theme', function() {
    add_theme_support('post-thumbnails');
});

// Ensure featured images appear in REST API
add_action('rest_api_init', function() {
    register_rest_field('post', 'featured_image_url', [
        'get_callback' => function($post) {
            return get_the_post_thumbnail_url($post['id'], 'full');
        }
    ]);
});
```

## Development

### Rebuild frontend after changes:
```bash
docker-compose up -d --build frontend
```

### View logs:
```bash
docker-compose logs -f
```

### Stop everything:
```bash
docker-compose down
```

### Reset (including data):
```bash
docker-compose down -v
```

## Project Structure

```
wordpress-htmx/
├── docker-compose.yml
├── .env
├── README.md
├── wordpress/
│   └── uploads.ini          # PHP upload settings
└── frontend/
    ├── Dockerfile
    ├── nginx.conf            # Nginx + API proxy config
    └── public/
        └── index.html        # HTMX frontend
```

## Customization

### Adding More HTMX Features

The frontend uses HTMX attributes for dynamic content:

```html
<!-- Load posts on click -->
<button hx-get="/api/wp/v2/posts" 
        hx-target="#content" 
        hx-swap="innerHTML">
    Load Posts
</button>

<!-- Search with debounce -->
<input type="search" 
       hx-get="/api/wp/v2/posts"
       hx-trigger="keyup changed delay:500ms"
       hx-target="#content"
       name="search">
```

### Recommended WordPress Plugins

For a better headless experience:

- **ACF to REST API** - Expose custom fields
- **JWT Authentication** - Secure API access
- **WP REST Cache** - API response caching
- **Yoast SEO** - SEO fields in API

## Production Considerations

1. Change all passwords in `.env`
2. Use proper SSL certificates
3. Set up WordPress security plugins
4. Configure proper CORS headers
5. Add caching (Redis/Varnish)
6. Use a CDN for static assets

## License

MIT
