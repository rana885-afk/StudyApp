import {
  buildSearchQuery,
  decodeHtml,
  videoUrl,
  parseVideos,
  searchVideos,
  YouTubeError,
} from '../src/services/youtube';

describe('buildSearchQuery', () => {
  test('adds "explained" to the subject', () => {
    expect(buildSearchQuery('Mathematics')).toBe('Mathematics explained');
  });

  test('returns empty string for empty subject', () => {
    expect(buildSearchQuery('   ')).toBe('');
    expect(buildSearchQuery(undefined)).toBe('');
  });
});

describe('decodeHtml', () => {
  test('decodes common HTML entities', () => {
    expect(decodeHtml('Tom &amp; Jerry &#39;s &quot;show&quot; &lt;3&gt;')).toBe(
      'Tom & Jerry \'s "show" <3>'
    );
  });
});

describe('videoUrl', () => {
  test('builds a watch link', () => {
    expect(videoUrl('abc123')).toBe('https://www.youtube.com/watch?v=abc123');
  });
});

describe('parseVideos', () => {
  test('maps API items to a simple list and skips items without a video id', () => {
    const json = {
      items: [
        {
          id: { videoId: 'v1' },
          snippet: {
            title: 'Algebra &amp; Geometry',
            channelTitle: 'Math Channel',
            thumbnails: { medium: { url: 'http://img/medium.jpg' } },
          },
        },
        { id: {}, snippet: { title: 'Playlist, no video id' } },
      ],
    };
    expect(parseVideos(json)).toEqual([
      {
        id: 'v1',
        title: 'Algebra & Geometry',
        channel: 'Math Channel',
        thumbnail: 'http://img/medium.jpg',
      },
    ]);
  });

  test('returns an empty list for a missing response', () => {
    expect(parseVideos(null)).toEqual([]);
    expect(parseVideos({})).toEqual([]);
  });
});

describe('searchVideos', () => {
  test('rejects with YouTubeError when the query is empty', async () => {
    await expect(searchVideos('   ')).rejects.toBeInstanceOf(YouTubeError);
  });
});