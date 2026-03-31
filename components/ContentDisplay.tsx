import React from 'react';

interface ContentDisplayProps {
  content: string;
  isLoading: boolean;
  onWordClick: (word: string) => void;
}

const InteractiveContent: React.FC<{
  content: string;
  onWordClick: (word: string) => void;
}> = ({ content, onWordClick }) => {
  const paragraphs = content.split('\n').filter(p => p.trim().length > 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {paragraphs.map((p, pIndex) => {
        const words = p.split(/(\s+)/).filter(Boolean); // Keep whitespace for spacing
        return (
          <p key={pIndex} style={{ margin: 0 }}>
            {words.map((word, index) => {
              // Only make non-whitespace words clickable
              if (/\S/.test(word)) {
                const cleanWord = word.replace(/[.,!?;:()"']/g, '');
                if (cleanWord) {
                  return (
                    <button
                      key={index}
                      onClick={() => onWordClick(cleanWord)}
                      className="interactive-word"
                      aria-label={`Learn more about ${cleanWord}`}
                    >
                      {word}
                    </button>
                  );
                }
              }
              // Render whitespace as-is
              return <span key={index}>{word}</span>;
            })}
          </p>
        );
      })}
    </div>
  );
};

const StreamingContent: React.FC<{ content: string }> = ({ content }) => {
  const paragraphs = content.split('\n');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {paragraphs.map((p, index) => (
        <p key={index} style={{ margin: 0 }}>
          {p}
          {index === paragraphs.length - 1 && <span className="blinking-cursor">|</span>}
        </p>
      ))}
    </div>
  );
};

const ContentDisplay: React.FC<ContentDisplayProps> = ({ content, isLoading, onWordClick }) => {
  if (isLoading) {
    return <StreamingContent content={content} />;
  }
  
  if (content) {
    return <InteractiveContent content={content} onWordClick={onWordClick} />;
  }

  return null;
};

export default ContentDisplay;