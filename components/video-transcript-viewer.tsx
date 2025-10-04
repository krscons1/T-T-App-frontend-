'use client';

import React, { useState, useRef } from 'react';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

interface TranscriptLine {
  startTime: number;
  speaker: string;
  text: string;
}

interface VideoTranscriptViewerProps {
  videoUrl?: string;
  initialTranscript?: TranscriptLine[];
}

const VideoTranscriptViewer: React.FC<VideoTranscriptViewerProps> = ({
  videoUrl = '/WhatsApp Video 2025-10-04 at 11.03.28 AM.mp4',
  initialTranscript = [
    { startTime: 83, speaker: "Speaker 1", text: "Hello everyone, welcome to today's session" },
    { startTime: 90, speaker: "Speaker 2", text: "Thank you for having me here" },
    { startTime: 95, speaker: "Speaker 1", text: "Let's start with the main topic" },
    { startTime: 102, speaker: "Speaker 2", text: "I think that's a great idea" },
    { startTime: 110, speaker: "Speaker 1", text: "So the first point is about implementation" },
    { startTime: 118, speaker: "Speaker 2", text: "Yes, I agree with that approach" }
  ]
}) => {
  // States
  const [activeTab, setActiveTab] = useState<'transcription' | 'translation'>('transcription');
  const [isTranscriptReady, setIsTranscriptReady] = useState(true); // Set to true for demo
  const [transcript, setTranscript] = useState<TranscriptLine[]>(initialTranscript);
  const [translation, setTranslation] = useState<string>('');
  const [isTranslating, setIsTranslating] = useState(false);
  
  // Video ref for seeking
  const videoRef = useRef<HTMLVideoElement>(null);

  // Format time to [hh:mm:ss]
  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Seek video to specific time
  const seekToTime = (startTime: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = startTime;
      videoRef.current.play();
    }
  };

  // Mock translation function
  const translateTranscript = async () => {
    setIsTranslating(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock translation result
    const translatedText = transcript.map(line => 
      `[${formatTime(line.startTime)}] ${line.speaker}: ${line.text} (Translated)`
    ).join('\n\n');
    
    setTranslation(translatedText);
    setIsTranslating(false);
  };

  // Get unique speakers for proper labeling
  const uniqueSpeakers = Array.from(new Set(transcript.map(line => line.speaker)));
  const hasMultipleSpeakers = uniqueSpeakers.length > 1;

  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-6">
      {/* Video Player */}
      <div className="bg-black rounded-lg overflow-hidden">
        <video
          ref={videoRef}
          className="w-full h-auto"
          controls
          preload="metadata"
        >
          <source src={videoUrl} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'transcription' | 'translation')}>
        <TabsList className="grid w-full grid-cols-2 bg-gray-100 rounded-lg p-1">
          <TabsTrigger 
            value="transcription" 
            className="rounded-md px-4 py-2 transition-colors data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-gray-900 text-gray-600"
          >
            Transcription
          </TabsTrigger>
          <TabsTrigger 
            value="translation" 
            disabled={!isTranscriptReady}
            className={`rounded-md px-4 py-2 transition-colors ${
              !isTranscriptReady 
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                : 'data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-gray-900 text-gray-600 hover:bg-gray-50'
            }`}
          >
            Translation
          </TabsTrigger>
        </TabsList>

        {/* Transcription Tab */}
        <TabsContent value="transcription" className="mt-6">
          <div className="bg-white border rounded-lg p-6 max-h-96 overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Transcript</h3>
            <div className="space-y-3">
              {transcript.map((line, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-md">
                  <button
                    onClick={() => seekToTime(line.startTime)}
                    className="text-blue-600 hover:text-blue-800 hover:underline font-mono text-sm flex-shrink-0"
                  >
                    [{formatTime(line.startTime)}]
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-700 mb-1">
                      {hasMultipleSpeakers ? line.speaker : 'Speaker 1'}
                    </div>
                    <div className="text-gray-900">{line.text}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Translation Tab */}
        <TabsContent value="translation" className="mt-6">
          <div className="bg-white border rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Translation</h3>
            
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Button 
                  onClick={translateTranscript}
                  disabled={isTranslating}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md font-medium transition-colors"
                >
                  {isTranslating ? 'Translating...' : 'Translate Transcript'}
                </Button>
                <Button 
                  variant="outline"
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 border-gray-300 px-6 py-2 rounded-md font-medium transition-colors"
                >
                  Translate to English
                </Button>
              </div>
              
              {translation && (
                <div className="mt-4 p-4 bg-gray-50 rounded-md">
                  <h4 className="font-medium mb-2">Translated Text:</h4>
                  <div className="whitespace-pre-wrap text-gray-700">
                    {translation}
                  </div>
                </div>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default VideoTranscriptViewer;
