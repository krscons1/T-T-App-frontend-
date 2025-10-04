import type { TranscriptLine } from "@/app/state/app-state"

export const sampleTamil: TranscriptLine[] = [
  { id: "l1", start: 0, end: 3, speaker: "Speaker 1", text: "வணக்கம்! இன்று நம்ம வீடியோவுக்கு வரவேற்கிறோம்." },
  { id: "l2", start: 3, end: 7, speaker: "Speaker 2", text: "இந்த காணொளியில், முக்கிய அம்சங்களை சுருக்கமாக பார்க்கலாம்." },
  { id: "l3", start: 7, end: 12, speaker: "Speaker 1", text: "முதலில், தொடங்குவதற்கான புதுப்பிப்புகளை பார்க்கலாம்." },
  { id: "l4", start: 12, end: 17, speaker: "Speaker 2", text: "பிறகு, செயல்திறன் மேம்பாடுகள் குறித்து விவாதிப்போம்." },
  { id: "l5", start: 17, end: 22, speaker: "Speaker 1", text: "இறுதியாக, அடுத்த படிகளைப் பற்றிச் சொல்லுகிறோம்." },
]

export const sampleEnglish: TranscriptLine[] = [
  { id: "l1", start: 0, end: 3, speaker: "Speaker 1", text: "Hello! Welcome to our video today." },
  { id: "l2", start: 3, end: 7, speaker: "Speaker 2", text: "In this video, we'll quickly review the key features." },
  { id: "l3", start: 7, end: 12, speaker: "Speaker 1", text: "First, we'll look at the updates to get started." },
  { id: "l4", start: 12, end: 17, speaker: "Speaker 2", text: "Then, we'll discuss performance improvements." },
  { id: "l5", start: 17, end: 22, speaker: "Speaker 1", text: "Finally, we'll talk through the next steps." },
]
