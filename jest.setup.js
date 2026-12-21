// jsdom (Jest 26) has no fetch; this polyfill uses XMLHttpRequest, which
// msw intercepts in tests.
import 'whatwg-fetch';

// .env is not loaded in tests (and doesn't exist in CI), so give the API
// URLs stable values for msw handlers to match.
const testUrls = {
  API_URL: 'http://localhost/announcements',
  AUTH_API_URL: 'http://localhost/auth',
  EMAIL_API_URL: 'http://localhost/email',
  IMAGE_API_URL: 'http://localhost/images'
};
Object.entries(testUrls).forEach(([key, value]) => {
  process.env[key] = process.env[key] || value;
});

// jsdom doesn't implement scrolling.
window.scrollTo = () => {};
