import React from 'react';

const VideoBackground: React.FC = () => {
  return (
    <div className="video-background">
      <video autoPlay loop muted playsInline>
        <source src="/img/covid_19.mp4" type="video/mp4" />
        <source src="/img/covid_19.webm" type="video/webm" />
        Tu navegador no soporta videos HTML5.
      </video>
      <div className="video-overlay"></div>
    </div>
  );
};

export default VideoBackground;