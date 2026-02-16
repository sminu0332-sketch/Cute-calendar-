import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI, Type, Chat, GenerateContentResponse, Modality } from "@google/genai";

// --- Icons (Inline SVGs for lightweight dependency) ---
const Icons = {
    Home: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
    Calendar: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>,
    Plus: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>,
    Sparkles: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L12 3Z"/></svg>,
    Smile: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/></svg>,
    Frown: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M16 16s-1.5-2-4-2-4 2-4 2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/></svg>,
    ChevronLeft: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>,
    ChevronRight: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>,
    Check: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>,
    Trash: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>,
    Settings: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>,
    MessageCircle: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>,
    Play: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>,
    Pause: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="4" height="16" x="6" y="4"/><rect width="4" height="16" x="14" y="4"/></svg>,
    RotateCcw: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>,
    Clock: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
    X: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>,
    Send: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>,
    Volume2: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>,
    List: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/></svg>,
    Square: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/></svg>,
    CheckSquare: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="m9 12 2 2 4-4"/></svg>,
    Save: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
};

// --- Types & Themes ---

type Theme = 'pink' | 'blue' | 'lavender';
const THEMES: Record<Theme, { bg: string, card: string, accent: string, text: string, button: string, userBubble: string, aiBubble: string }> = {
    pink: {
        bg: 'bg-rose-50',
        card: 'bg-white/80',
        accent: 'text-rose-500',
        text: 'text-slate-600',
        button: 'bg-rose-300 hover:bg-rose-400',
        userBubble: 'bg-rose-200 text-rose-800',
        aiBubble: 'bg-white text-slate-700'
    },
    blue: {
        bg: 'bg-sky-50',
        card: 'bg-white/80',
        accent: 'text-sky-500',
        text: 'text-slate-600',
        button: 'bg-sky-300 hover:bg-sky-400',
        userBubble: 'bg-sky-200 text-sky-800',
        aiBubble: 'bg-white text-slate-700'
    },
    lavender: {
        bg: 'bg-violet-50',
        card: 'bg-white/80',
        accent: 'text-violet-500',
        text: 'text-slate-600',
        button: 'bg-violet-300 hover:bg-violet-400',
        userBubble: 'bg-violet-200 text-violet-800',
        aiBubble: 'bg-white text-slate-700'
    }
};

interface CalendarEvent {
    id: string;
    title: string;
    start: string; // ISO
    end: string; // ISO
    type: 'work' | 'personal' | 'social' | 'health';
    description?: string;
}

interface Todo {
    id: string;
    text: string;
    completed: boolean;
}

// --- AI Setup ---
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Audio Utils ---

function decode(base64: string) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}

async function playAudio(base64: string) {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const audioBuffer = await audioContext.decodeAudioData(decode(base64).buffer);
    const source = audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContext.destination);
    source.start(0);
}

// --- Components ---

const MoodSelector = ({ onMoodSelect, currentMood }: { onMoodSelect: (m: string) => void, currentMood: string | null }) => {
    const moods = [
        { id: 'happy', icon: <Icons.Smile />, label: 'Happy' },
        { id: 'focused', icon: <Icons.Sparkles />, label: 'Focused' },
        { id: 'tired', icon: <Icons.Frown />, label: 'Tired' },
    ];

    return (
        <div className="flex gap-4 my-6 justify-center">
            {moods.map((m) => (
                <button
                    key={m.id}
                    onClick={() => onMoodSelect(m.id)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-2xl transition-all duration-300 ${
                        currentMood === m.id
                            ? 'bg-white shadow-md scale-105 ring-2 ring-rose-200'
                            : 'bg-white/40 hover:bg-white/60'
                    }`}
                >
                    <div className={currentMood === m.id ? 'text-rose-500' : 'text-slate-400'}>
                        {m.icon}
                    </div>
                    <span className="text-xs font-medium text-slate-500">{m.label}</span>
                </button>
            ))}
        </div>
    );
};

const SmartInput = ({ onEventCreate, theme }: { onEventCreate: (e: CalendarEvent) => void, theme: Theme }) => {
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);

    const handleMagicCreate = async () => {
        if (!input.trim()) return;
        setLoading(true);
        try {
            const prompt = `
            You are a smart calendar assistant.
            Current Date/Time: ${new Date().toISOString()}.
            User Input: "${input}".
            
            Task: Extract event details and return a valid JSON object (NO markdown).
            Schema:
            {
                "title": string,
                "start": string (ISO8601),
                "end": string (ISO8601),
                "type": "work" | "personal" | "social" | "health",
                "description": string
            }
            If duration is not specified, assume 1 hour.
            `;

            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: prompt,
                config: {
                    responseMimeType: 'application/json',
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            title: { type: Type.STRING },
                            start: { type: Type.STRING },
                            end: { type: Type.STRING },
                            type: { type: Type.STRING, enum: ['work', 'personal', 'social', 'health'] },
                            description: { type: Type.STRING }
                        }
                    }
                }
            });

            const text = response.text;
            if (text) {
                const eventData = JSON.parse(text);
                const newEvent: CalendarEvent = {
                    id: Math.random().toString(36).substr(2, 9),
                    ...eventData
                };
                onEventCreate(newEvent);
                setInput('');
            }
        } catch (e) {
            console.error("AI Error:", e);
            alert("Sorry, I couldn't understand that. Please try again!");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative group z-20">
            <div className={`absolute -inset-1 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 ${
                theme === 'pink' ? 'bg-gradient-to-r from-pink-300 to-rose-300' : 
                theme === 'blue' ? 'bg-gradient-to-r from-sky-300 to-blue-300' :
                'bg-gradient-to-r from-violet-300 to-purple-300'
            }`}></div>
            <div className="relative flex items-center bg-white rounded-2xl shadow-sm p-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleMagicCreate()}
                    placeholder="Type naturally... 'Lunch with Sarah at 1pm tomorrow'"
                    className="flex-1 bg-transparent border-none outline-none px-4 text-slate-600 placeholder-slate-400"
                    disabled={loading}
                />
                <button
                    onClick={handleMagicCreate}
                    disabled={loading}
                    className={`p-3 rounded-xl text-white transition-all shadow-md ${
                        loading ? 'bg-slate-300 animate-pulse' : THEMES[theme].button
                    }`}
                >
                    {loading ? <Icons.Sparkles /> : <Icons.Plus />}
                </button>
            </div>
        </div>
    );
};

interface EventCardProps {
    event: CalendarEvent;
    theme: Theme;
    onDelete: (id: string) => void;
}

const EventCard: React.FC<EventCardProps> = ({ event, theme, onDelete }) => {
    const startTime = new Date(event.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const typeColors = {
        work: 'bg-blue-100 text-blue-600',
        personal: 'bg-rose-100 text-rose-600',
        social: 'bg-amber-100 text-amber-600',
        health: 'bg-emerald-100 text-emerald-600'
    };

    return (
        <div className={`group flex items-center justify-between p-4 mb-3 rounded-2xl ${THEMES[theme].card} shadow-sm border border-white/50 hover:shadow-md transition-all animate-slide-up`}>
            <div className="flex items-center gap-4">
                <div className={`w-2 h-12 rounded-full ${
                    event.type === 'work' ? 'bg-blue-400' :
                    event.type === 'personal' ? 'bg-rose-400' :
                    event.type === 'social' ? 'bg-amber-400' : 'bg-emerald-400'
                }`}></div>
                <div>
                    <h3 className="font-semibold text-slate-700">{event.title}</h3>
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                        <span>{startTime}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${typeColors[event.type]}`}>
                            {event.type}
                        </span>
                    </div>
                </div>
            </div>
            <button 
                onClick={() => onDelete(event.id)}
                className="opacity-0 group-hover:opacity-100 p-2 text-slate-300 hover:text-rose-400 transition-all"
            >
                <Icons.Trash />
            </button>
        </div>
    );
};

const TodoList = ({ todos, setTodos, theme }: { todos: Todo[], setTodos: React.Dispatch<React.SetStateAction<Todo[]>>, theme: Theme }) => {
    const [newTodo, setNewTodo] = useState('');

    const addTodo = () => {
        if (!newTodo.trim()) return;
        setTodos(prev => [...prev, { id: Math.random().toString(36).substr(2, 9), text: newTodo, completed: false }]);
        setNewTodo('');
    };

    const toggleTodo = (id: string) => {
        setTodos(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    };

    const deleteTodo = (id: string) => {
        setTodos(prev => prev.filter(t => t.id !== id));
    };

    return (
        <div className={`mt-6 p-6 rounded-3xl ${THEMES[theme].card} shadow-sm border border-white/60 animate-fade-in`}>
            <h2 className="text-lg font-semibold text-slate-700 mb-4 flex items-center gap-2">
                <Icons.List />
                <span>My Tasks</span>
            </h2>
            <div className="flex gap-2 mb-4">
                <input 
                    type="text" 
                    value={newTodo}
                    onChange={(e) => setNewTodo(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addTodo()}
                    placeholder="Add a new task..."
                    className="flex-1 bg-white/50 border-none outline-none px-4 py-2 rounded-xl text-slate-700 placeholder-slate-400 focus:bg-white transition-colors"
                />
                <button 
                    onClick={addTodo}
                    className={`p-2 rounded-xl text-white shadow-sm hover:opacity-90 transition-opacity ${THEMES[theme].button}`}
                >
                    <Icons.Plus />
                </button>
            </div>
            <div className="space-y-2">
                {todos.length === 0 && <p className="text-center text-slate-400 text-sm py-4">No tasks yet. You're free!</p>}
                {todos.map(todo => (
                    <div key={todo.id} className="flex items-center justify-between group p-2 rounded-xl hover:bg-white/40 transition-colors">
                        <div className="flex items-center gap-3">
                            <button 
                                onClick={() => toggleTodo(todo.id)}
                                className={`text-slate-400 hover:text-slate-600 transition-colors ${todo.completed ? THEMES[theme].accent : ''}`}
                            >
                                {todo.completed ? <Icons.CheckSquare /> : <Icons.Square />}
                            </button>
                            <span className={`text-slate-700 ${todo.completed ? 'line-through text-slate-400' : ''}`}>{todo.text}</span>
                        </div>
                        <button 
                            onClick={() => deleteTodo(todo.id)}
                            className="opacity-0 group-hover:opacity-100 p-1 text-slate-300 hover:text-rose-400 transition-all"
                        >
                            <Icons.Trash />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

const VoiceBriefing = ({ mood, events, todos, theme }: { mood: string | null, events: CalendarEvent[], todos: Todo[], theme: Theme }) => {
    const [loading, setLoading] = useState(false);

    const handlePlayBriefing = async () => {
        if (loading) return;
        setLoading(true);
        try {
            // Step 1: Generate the briefing text using a text model
            const textPrompt = `
                Generate a cute, short, encouraging daily briefing for me.
                My mood: ${mood || 'neutral'}.
                I have ${events.length} events today and ${todos.filter(t => !t.completed).length} pending tasks.
                Keep it under 3 sentences. Be warm and supportive. Just the text to speak.
            `;
            
            const textResponse = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: textPrompt,
            });

            const textToSpeak = textResponse.text;
            if (!textToSpeak) throw new Error("No text generated");

            // Step 2: Convert the generated text to speech
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-preview-tts',
                contents: [{ parts: [{ text: textToSpeak }] }],
                config: {
                    responseModalities: [Modality.AUDIO],
                    speechConfig: {
                        voiceConfig: {
                            prebuiltVoiceConfig: { voiceName: 'Kore' },
                        },
                    },
                },
            });

            const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
            if (audioData) {
                await playAudio(audioData);
            }
        } catch (e) {
            console.error("Audio generation failed", e);
            alert("Oops! I lost my voice for a moment.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <button 
            onClick={handlePlayBriefing}
            disabled={loading}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all shadow-sm
                ${loading ? 'bg-slate-100 text-slate-400' : 'bg-white text-slate-600 hover:bg-slate-50'} border border-slate-100`}
        >
            {loading ? (
                <span className="animate-pulse">Thinking...</span>
            ) : (
                <>
                    <Icons.Volume2 />
                    <span>Daily Brief</span>
                </>
            )}
        </button>
    );
};

const PomodoroTimer = ({ theme }: { theme: Theme }) => {
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [workDuration, setWorkDuration] = useState(25);
    const [breakDuration, setBreakDuration] = useState(5);
    
    // Internal timer state
    const [timeLeft, setTimeLeft] = useState(workDuration * 60);
    const [isActive, setIsActive] = useState(false);
    const [mode, setMode] = useState<'focus' | 'break'>('focus');

    // Sync timer when settings change or mode changes
    useEffect(() => {
        if (!isActive) {
            setTimeLeft(mode === 'focus' ? workDuration * 60 : breakDuration * 60);
        }
    }, [mode, workDuration, breakDuration]);

    useEffect(() => {
        let interval: any = null;
        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            setIsActive(false);
            // Auto switch mode idea or just stop
        }
        return () => clearInterval(interval);
    }, [isActive, timeLeft]);

    const toggleTimer = () => setIsActive(!isActive);
    const resetTimer = () => {
        setIsActive(false);
        setTimeLeft(mode === 'focus' ? workDuration * 60 : breakDuration * 60);
    };

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    if (settingsOpen) {
        return (
            <div className={`mt-6 p-6 rounded-3xl ${THEMES[theme].card} shadow-sm border border-white/60 animate-fade-in relative`}>
                 <div className="flex justify-between items-center mb-6">
                    <h3 className="font-semibold text-slate-700 flex items-center gap-2">
                        <Icons.Settings /> Timer Settings
                    </h3>
                    <button onClick={() => setSettingsOpen(false)} className="text-slate-400 hover:text-slate-600">
                        <Icons.X />
                    </button>
                </div>
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1 uppercase tracking-wider">Focus Duration (mins)</label>
                        <input 
                            type="number" 
                            value={workDuration} 
                            onChange={(e) => setWorkDuration(Number(e.target.value))}
                            className="w-full bg-white/50 border border-slate-200 rounded-xl px-4 py-2 text-slate-700 outline-none focus:border-rose-300 transition-colors"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1 uppercase tracking-wider">Break Duration (mins)</label>
                        <input 
                            type="number" 
                            value={breakDuration} 
                            onChange={(e) => setBreakDuration(Number(e.target.value))}
                            className="w-full bg-white/50 border border-slate-200 rounded-xl px-4 py-2 text-slate-700 outline-none focus:border-rose-300 transition-colors"
                        />
                    </div>
                    <button 
                        onClick={() => { setSettingsOpen(false); resetTimer(); }}
                        className={`w-full py-3 rounded-xl text-white font-medium shadow-md transition-all ${THEMES[theme].button}`}
                    >
                        Save Changes
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className={`mt-6 p-6 rounded-3xl ${THEMES[theme].card} shadow-sm border border-white/60 animate-fade-in relative group`}>
            <button 
                onClick={() => setSettingsOpen(true)}
                className="absolute top-6 right-6 text-slate-300 hover:text-slate-500 transition-colors"
            >
                <Icons.Settings />
            </button>

            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2 text-slate-700 font-semibold">
                    <Icons.Clock />
                    <span>Focus Timer</span>
                </div>
            </div>

             <div className="flex justify-center gap-2 mb-6">
                <button 
                    onClick={() => { setMode('focus'); setIsActive(false); setTimeLeft(workDuration*60); }}
                    className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${mode === 'focus' ? `${THEMES[theme].accent.replace('text', 'bg')} text-white shadow-md` : 'bg-white/50 text-slate-500 hover:bg-white'}`}
                >
                    Focus
                </button>
                <button 
                    onClick={() => { setMode('break'); setIsActive(false); setTimeLeft(breakDuration*60); }}
                    className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${mode === 'break' ? `${THEMES[theme].accent.replace('text', 'bg')} text-white shadow-md` : 'bg-white/50 text-slate-500 hover:bg-white'}`}
                >
                    Break
                </button>
            </div>
            
            <div className="flex flex-col items-center justify-center py-2">
                <div className={`text-6xl font-light tracking-tighter mb-6 ${THEMES[theme].accent} tabular-nums`}>
                    {formatTime(timeLeft)}
                </div>
                <div className="flex gap-4">
                    <button 
                        onClick={toggleTimer}
                        className={`w-14 h-14 flex items-center justify-center rounded-full text-white shadow-lg transition-transform hover:scale-105 active:scale-95 ${THEMES[theme].button}`}
                    >
                        {isActive ? <Icons.Pause /> : <Icons.Play />}
                    </button>
                    <button 
                        onClick={resetTimer}
                        className="w-14 h-14 flex items-center justify-center rounded-full bg-white text-slate-400 hover:text-slate-600 shadow-md transition-colors"
                    >
                        <Icons.RotateCcw />
                    </button>
                </div>
            </div>
        </div>
    );
};

const AIChatBot = ({ theme }: { theme: Theme }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([
        {role: 'model', text: 'Hi! I am your Calendery assistant. How can I help you plan your day?'}
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const chatSession = useRef<Chat | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const handleSend = async () => {
        if (!input.trim()) return;
        const userMsg = input;
        setInput('');
        setMessages(prev => [...prev, {role: 'user', text: userMsg}]);
        setLoading(true);

        try {
            if (!chatSession.current) {
                chatSession.current = ai.chats.create({
                    model: 'gemini-3-flash-preview',
                    config: {
                        systemInstruction: "You are a warm, helpful, aesthetic scheduling assistant named Calendery. Keep responses concise, gentle, and encouraging.",
                    }
                });
            }
            const result: GenerateContentResponse = await chatSession.current.sendMessage({ message: userMsg });
            setMessages(prev => [...prev, {role: 'model', text: result.text || "I'm thinking..."}]);
        } catch (e) {
            console.error(e);
            setMessages(prev => [...prev, {role: 'model', text: "I'm having a little trouble connecting right now."}]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Floating Toggle Button */}
            <button 
                onClick={() => setIsOpen(true)}
                className={`fixed bottom-24 right-6 p-4 rounded-full shadow-xl z-30 transition-transform hover:scale-110 active:scale-95 ${THEMES[theme].button} text-white`}
            >
                <Icons.MessageCircle />
            </button>

            {/* Chat Window Overlay */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center pointer-events-none">
                    <div 
                        className="absolute inset-0 bg-black/20 backdrop-blur-sm pointer-events-auto" 
                        onClick={() => setIsOpen(false)} 
                    />
                    <div className="w-full sm:w-96 h-[80vh] sm:h-[600px] bg-white/90 backdrop-blur-xl shadow-2xl rounded-t-3xl sm:rounded-3xl flex flex-col pointer-events-auto animate-scale-in m-0 sm:m-6 overflow-hidden border border-white/50">
                        {/* Header */}
                        <div className={`p-4 flex justify-between items-center border-b border-slate-100 ${THEMES[theme].bg}`}>
                            <div className="flex items-center gap-2 text-slate-700 font-semibold">
                                <div className={`p-2 rounded-full bg-white/50 ${THEMES[theme].accent}`}>
                                    <Icons.Sparkles />
                                </div>
                                <span>Assistant</span>
                            </div>
                            <button onClick={() => setIsOpen(false)} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-black/5 transition-colors">
                                <Icons.X />
                            </button>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white/30">
                            {messages.map((msg, idx) => (
                                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                                        msg.role === 'user' 
                                            ? `${THEMES[theme].userBubble} rounded-br-none` 
                                            : `${THEMES[theme].aiBubble} rounded-bl-none border border-slate-100`
                                    }`}>
                                        {msg.text}
                                    </div>
                                </div>
                            ))}
                            {loading && (
                                <div className="flex justify-start">
                                    <div className={`px-4 py-2 rounded-full ${THEMES[theme].aiBubble} text-xs flex gap-1 items-center`}>
                                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-75"></span>
                                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-150"></span>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-4 bg-white border-t border-slate-50">
                            <div className="flex gap-2 items-center bg-slate-50 p-1 pr-1.5 rounded-full border border-slate-100 focus-within:border-rose-200 focus-within:ring-2 focus-within:ring-rose-100 transition-all">
                                <input 
                                    className="flex-1 bg-transparent border-none outline-none px-4 py-2 text-sm text-slate-700 placeholder-slate-400"
                                    placeholder="Ask me anything..."
                                    value={input}
                                    onChange={e => setInput(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && handleSend()}
                                />
                                <button 
                                    onClick={handleSend}
                                    disabled={loading || !input.trim()}
                                    className={`p-2.5 rounded-full text-white transition-all shadow-sm ${loading || !input.trim() ? 'bg-slate-300' : THEMES[theme].button}`}
                                >
                                    <Icons.Send />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

const CalendarGrid = ({ currentDate, events, theme }: { currentDate: Date, events: CalendarEvent[], theme: Theme }) => {
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const blanks = Array.from({ length: firstDay }, (_, i) => i);

    const hasEvent = (day: number) => {
        const checkDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        return events.some(e => {
            const eDate = new Date(e.start);
            return eDate.getDate() === day && eDate.getMonth() === currentDate.getMonth() && eDate.getFullYear() === currentDate.getFullYear();
        });
    };

    return (
        <div className={`p-6 rounded-3xl ${THEMES[theme].card} shadow-sm border border-white/60`}>
            <div className="grid grid-cols-7 gap-1 mb-2 text-center text-xs font-bold text-slate-400 uppercase tracking-widest">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => <div key={d}>{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-2">
                {blanks.map(b => <div key={`blank-${b}`} />)}
                {days.map(day => {
                    const isToday = new Date().getDate() === day && new Date().getMonth() === currentDate.getMonth();
                    const active = hasEvent(day);
                    return (
                        <div 
                            key={day}
                            className={`
                                h-10 w-10 flex items-center justify-center rounded-full text-sm font-medium transition-all cursor-pointer relative
                                ${isToday ? `bg-slate-800 text-white shadow-lg` : 'hover:bg-slate-100 text-slate-600'}
                            `}
                        >
                            {day}
                            {active && !isToday && (
                                <div className={`absolute bottom-1 w-1 h-1 rounded-full ${THEMES[theme].accent.replace('text', 'bg')}`}></div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const AISuggestionBox = ({ mood, theme }: { mood: string | null, theme: Theme }) => {
    const [suggestion, setSuggestion] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!mood) {
            setSuggestion(null);
            return;
        }

        const fetchSuggestion = async () => {
            setLoading(true);
            try {
                const response = await ai.models.generateContent({
                    model: 'gemini-3-flash-preview',
                    contents: `Give a very short, warm, aesthetic advice (max 15 words) for someone feeling ${mood}.`,
                });
                setSuggestion(response.text);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };

        fetchSuggestion();
    }, [mood]);

    if (!mood) return null;

    return (
        <div className={`p-4 rounded-2xl ${THEMES[theme].card} shadow-sm border border-white/60 animate-fade-in`}>
            <div className="flex gap-3 items-center">
                <div className={`p-2 rounded-full bg-white/50 ${THEMES[theme].accent}`}>
                    <Icons.Sparkles />
                </div>
                <div className="flex-1">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Mindful Whisper</h4>
                    {loading ? (
                        <div className="h-4 w-3/4 bg-slate-200/50 rounded animate-pulse"/>
                    ) : (
                        <p className="text-sm text-slate-600 font-medium italic">"{suggestion}"</p>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- Main App ---

const App = () => {
    const [theme, setTheme] = useState<Theme>('pink');
    const [currentDate, setCurrentDate] = useState(new Date());
    const [events, setEvents] = useState<CalendarEvent[]>([]);
    const [todos, setTodos] = useState<Todo[]>([]);
    const [mood, setMood] = useState<string | null>(null);
    const [view, setView] = useState<'dashboard' | 'calendar'>('dashboard');

    // Load events from local storage on mount (simulated persistence)
    useEffect(() => {
        const savedEvents = localStorage.getItem('calendery_events');
        if (savedEvents) {
            try {
                setEvents(JSON.parse(savedEvents));
            } catch (e) {
                console.error("Failed to load events");
            }
        }
        const savedTodos = localStorage.getItem('calendery_todos');
        if (savedTodos) {
            try {
                setTodos(JSON.parse(savedTodos));
            } catch (e) {
                console.error("Failed to load todos");
            }
        }
    }, []);

    // Save events & todos
    useEffect(() => {
        localStorage.setItem('calendery_events', JSON.stringify(events));
    }, [events]);
    
    useEffect(() => {
        localStorage.setItem('calendery_todos', JSON.stringify(todos));
    }, [todos]);

    const handleAddEvent = (event: CalendarEvent) => {
        setEvents(prev => [...prev, event].sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime()));
    };

    const handleDeleteEvent = (id: string) => {
        setEvents(prev => prev.filter(e => e.id !== id));
    };

    // Filter events for the list (Show upcoming)
    const upcomingEvents = events.filter(e => new Date(e.start) >= new Date(new Date().setHours(0,0,0,0)));

    return (
        <div className={`min-h-screen transition-colors duration-700 ease-in-out ${THEMES[theme].bg} font-sans`}>
            <div className="max-w-md mx-auto min-h-screen flex flex-col relative overflow-hidden bg-white/30 backdrop-blur-3xl shadow-2xl">
                
                {/* Header */}
                <header className="px-6 pt-12 pb-4 flex justify-between items-center z-10">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Calendery.</h1>
                        <p className="text-slate-500 text-sm mt-1">Plan beautifully, live gently.</p>
                    </div>
                    <button 
                        onClick={() => setTheme(prev => prev === 'pink' ? 'blue' : prev === 'blue' ? 'lavender' : 'pink')}
                        className="p-3 bg-white/50 rounded-full hover:bg-white transition shadow-sm"
                    >
                        <div className={`w-4 h-4 rounded-full ${
                            theme === 'pink' ? 'bg-rose-400' : theme === 'blue' ? 'bg-sky-400' : 'bg-violet-400'
                        }`}></div>
                    </button>
                </header>

                {/* Main Content Area */}
                <main className="flex-1 px-6 pb-24 overflow-y-auto z-10 no-scrollbar relative">
                    
                    {view === 'dashboard' && (
                        <div className="animate-fade-in space-y-6">
                            
                            <div className="flex items-center justify-between">
                                <MoodSelector onMoodSelect={setMood} currentMood={mood} />
                            </div>
                            
                            {/* Flex Container for Suggestion and Voice Button */}
                            <div className="flex flex-col gap-4">
                                <div className="flex justify-between items-center">
                                    <VoiceBriefing mood={mood} events={upcomingEvents} todos={todos} theme={theme} />
                                </div>
                                <AISuggestionBox mood={mood} theme={theme} />
                            </div>

                            <div>
                                <h2 className="text-lg font-semibold text-slate-700 mb-4 flex items-center gap-2">
                                    <Icons.Sparkles />
                                    <span>Quick Plan</span>
                                </h2>
                                <SmartInput onEventCreate={handleAddEvent} theme={theme} />
                            </div>

                            <TodoList todos={todos} setTodos={setTodos} theme={theme} />

                            <PomodoroTimer theme={theme} />

                            <div>
                                <h2 className="text-lg font-semibold text-slate-700 mb-4">Upcoming</h2>
                                {upcomingEvents.length === 0 ? (
                                    <div className="text-center py-12 opacity-50 bg-white/40 rounded-3xl border border-white/50">
                                        <p className="text-slate-400">No plans yet. Enjoy the quiet.</p>
                                    </div>
                                ) : (
                                    upcomingEvents.slice(0, 5).map(event => (
                                        <EventCard key={event.id} event={event} theme={theme} onDelete={handleDeleteEvent} />
                                    ))
                                )}
                            </div>
                        </div>
                    )}

                    {view === 'calendar' && (
                        <div className="animate-fade-in">
                            <div className="flex justify-between items-center mb-6 px-2">
                                <h2 className="text-2xl font-bold text-slate-700">
                                    {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                                </h2>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))}
                                        className="p-2 hover:bg-white/50 rounded-full text-slate-600"
                                    >
                                        <Icons.ChevronLeft />
                                    </button>
                                    <button 
                                        onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))}
                                        className="p-2 hover:bg-white/50 rounded-full text-slate-600"
                                    >
                                        <Icons.ChevronRight />
                                    </button>
                                </div>
                            </div>
                            
                            <CalendarGrid currentDate={currentDate} events={events} theme={theme} />
                            
                            <div className="mt-8">
                                <h3 className="font-semibold text-slate-700 mb-4 px-2">Events this month</h3>
                                {events
                                    .filter(e => new Date(e.start).getMonth() === currentDate.getMonth())
                                    .sort((a,b) => new Date(a.start).getTime() - new Date(b.start).getTime())
                                    .map(event => (
                                    <EventCard key={event.id} event={event} theme={theme} onDelete={handleDeleteEvent} />
                                ))}
                            </div>
                        </div>
                    )}

                </main>

                {/* Bottom Navigation Dock */}
                <nav className="absolute bottom-6 left-6 right-6 bg-white/90 backdrop-blur-xl rounded-full shadow-2xl p-2 flex justify-around items-center z-20 border border-white/50">
                    <button 
                        onClick={() => setView('dashboard')}
                        className={`p-4 rounded-full transition-all duration-300 ${
                            view === 'dashboard' ? `${THEMES[theme].button} text-white shadow-lg transform -translate-y-2` : 'text-slate-400 hover:text-slate-600'
                        }`}
                    >
                        <Icons.Home />
                    </button>
                    <button 
                        className={`p-4 rounded-full bg-slate-800 text-white shadow-lg transform -translate-y-6 hover:scale-110 transition-transform`}
                        onClick={() => {
                            // Quick focus mode or just focus input
                            const input = document.querySelector('input');
                            if (input) input.focus();
                        }}
                    >
                        <Icons.Plus />
                    </button>
                    <button 
                        onClick={() => setView('calendar')}
                        className={`p-4 rounded-full transition-all duration-300 ${
                            view === 'calendar' ? `${THEMES[theme].button} text-white shadow-lg transform -translate-y-2` : 'text-slate-400 hover:text-slate-600'
                        }`}
                    >
                        <Icons.Calendar />
                    </button>
                </nav>

                <AIChatBot theme={theme} />

                {/* Ambient Background Blobs */}
                <div className={`absolute -top-20 -left-20 w-64 h-64 rounded-full blur-3xl opacity-40 animate-float ${
                    theme === 'pink' ? 'bg-rose-300' : theme === 'blue' ? 'bg-sky-300' : 'bg-violet-300'
                }`}></div>
                <div className={`absolute top-40 -right-20 w-72 h-72 rounded-full blur-3xl opacity-30 animate-float delay-1000 ${
                    theme === 'pink' ? 'bg-pink-200' : theme === 'blue' ? 'bg-blue-200' : 'bg-purple-200'
                }`}></div>
                 <div className={`absolute bottom-0 left-20 w-80 h-80 rounded-full blur-3xl opacity-30 animate-float delay-2000 ${
                    theme === 'pink' ? 'bg-orange-100' : theme === 'blue' ? 'bg-cyan-100' : 'bg-fuchsia-100'
                }`}></div>

            </div>
        </div>
    );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);