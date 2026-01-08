import type { Track } from "./data";

type Props = {
  track: Track | null;
};

export default function TrackPreview({ track }: Props) {
  if (!track) {
    return (
      <div className="preview empty">
        Select a track to play
      </div>
    );
  }

  return (
    <div className="preview">
      <h3>{track.name}</h3>
      <p className="preview-note">Preview via YouTube</p>

      <iframe
	    title={`YouTube player for ${track.name}`}
        key={track.youtubeId}
        src={`https://www.youtube-nocookie.com/embed/${track.youtubeId}?autoplay=1&controls=1`}
        allow="autoplay"
      />

      <a
        href={`https://www.youtube.com/watch?v=${track.youtubeId}`}
        target="_blank"
        rel="noopener noreferrer"
        className="full-link"
      >
        ▶ Open on YouTube
      </a>
    </div>
  );
}

