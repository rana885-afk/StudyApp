import { useState, useCallback } from 'react';
import { Linking } from 'react-native';
import {
  searchVideos, buildSearchQuery, videoUrl, YouTubeError,
} from '../services/youtube';

export function useStudyVideos(subject) {
  const [query, setQuery] = useState(buildSearchQuery(subject));
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const search = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setVideos(await searchVideos(query));
      setSearched(true);
    } catch (err) {
      setVideos([]);
      setError(
        err instanceof YouTubeError ? err.message : 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [query]);

  // Hands the video over to the YouTube app (or the browser if it is not installed)
  const openVideo = async (video) => {
    try {
      await Linking.openURL(videoUrl(video.id));
    } catch (err) {
      setError('Could not open this video on your device.');
    }
  };

  return { query, setQuery, videos, loading, error, searched, search, openVideo };
}