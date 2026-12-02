// Service: talks to the YouTube Data API v3. No UI and no React here.

const API_URL = 'https://www.googleapis.com/youtube/v3/search';
const API_KEY = process.env.EXPO_PUBLIC_YOUTUBE_API_KEY;

export class YouTubeError extends Error {}

// Default search text for a subject, e.g. "Mathematics explained"
export const buildSearchQuery = (subject) => {
  const s = (subject || '').trim();
  return s ? `${s} explained` : '';
};

// The API returns titles with HTML entities (&amp;, &#39;...)
export const decodeHtml = (text = '') =>
  text
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

export const videoUrl = (id) => `https://www.youtube.com/watch?v=${id}`;

// Raw API response -> simple list the UI can show
export const parseVideos = (json) =>
  (json?.items || [])
    .filter((it) => it?.id?.videoId)
    .map((it) => ({
      id: it.id.videoId,
      title: decodeHtml(it.snippet?.title),
      channel: decodeHtml(it.snippet?.channelTitle),
      thumbnail:
        it.snippet?.thumbnails?.medium?.url || it.snippet?.thumbnails?.default?.url || null,
    }));

export const searchVideos = async (query, maxResults = 8) => {
  const q = (query || '').trim();
  if (!q) throw new YouTubeError('Type something to search for.');
  if (!API_KEY) {
    throw new YouTubeError(
      'YouTube API key is missing. Add EXPO_PUBLIC_YOUTUBE_API_KEY to your .env file and restart Metro.'
    );
  }

  const url =
    `${API_URL}?part=snippet&type=video&safeSearch=strict` +
    `&maxResults=${maxResults}&q=${encodeURIComponent(q)}&key=${API_KEY}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  let res;
  try {
    res = await fetch(url, { signal: controller.signal });
  } catch (err) {
    throw new YouTubeError(
      err.name === 'AbortError'
        ? 'The request took too long. Check your connection and try again.'
        : 'Could not reach YouTube. Check your internet connection.'
    );
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    if (res.status === 403) {
      throw new YouTubeError('YouTube quota reached or this key is not allowed. Try again later.');
    }
    if (res.status === 400) {
      throw new YouTubeError('YouTube rejected the request. Check that the API key is correct.');
    }
    throw new YouTubeError(`YouTube returned an error (${res.status}).`);
  }

  return parseVideos(await res.json());
};