"use client";
import { Play } from "lucide-react";
import { useRef } from "react";
import { useState, useEffect } from "react";
import History from "../components/history";

export default function Home() {
  const [inputToday, setInputToday] = useState(false);

  useEffect(() => {
    async function fetchTodayMood() {
      try {
        const response = await fetch('/api/moods/today');
        const input = await response.json();
        if (input.length > 0) {
          setInputToday(true);
        }
      } catch (error) {
        console.error('Error fetching today\'s mood:', error);
      }
    }   
    fetchTodayMood();
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-2">
      {inputToday ? (
        <History />
      ) : (
        <MoodQuestion setInputToday={setInputToday} />
      )}
    </div>
  );
}

function MoodQuestion({ setInputToday }) {
  const textareaRef = useRef(null);

  const [mood, setMood] = useState(-1);
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleInput = (e) => {
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  };

  const saveMood = async () => {
    if (mood === -1) {
      setMessage('Please select a mood first!');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/moods', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ mood: parseInt(mood), text }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setMessage('Mood saved successfully!');
        setInputToday(true); // This will hide the form and show "already logged" message
        // Reset form
        setMood(-1);
        setText('');
        // Reset textarea height
        if (textareaRef.current) {
          textareaRef.current.style.height = 'auto';
        }
      } else {
        setMessage(data.error || 'Failed to save mood. Please try again.');
      }
    } catch (error) {
      console.error('Error saving mood:', error);
      setMessage('Failed to save mood. Please try again.');
    } finally {
      setIsLoading(false);
      // Clear message after 3 seconds
      setTimeout(() => setMessage(''), 3000);
    }
  };

  return (
    <div className="flex flex-col items-center w-full">
      <p className={"text-lg"}>
        How are you feeling today?
      </p>
      <div className="w-9/10 justify-center flex-row flex items-center gap-4">
        <select className="mt-4 p-2 border border-gray-300 rounded" onChange={(e) => setMood(e.target.value)} value={mood}>
          <option value="-1" disabled hidden>Mood?</option>
          <option value="10">Amazing</option>
          <option value="8">Good</option>
          <option value="5">Okay</option>
          <option value="3">Bad</option>
          <option value="1">Terrible</option>
        </select>
        {mood !== -1 && (
          <textarea
            ref={textareaRef}
            placeholder="Let's talk about it..."
            className="mt-4 p-2 border border-gray-300 rounded w-1/2 resize-none overflow-hidden"
            rows={1}
            onInput={handleInput}
            onChange={(e) => setText(e.target.value)}
            value={text}
          />
        )}
        {mood !== -1 && (
          <button 
            onClick={saveMood}
            className={`mt-4 px-4 py-2 text-white border border-gray-300 rounded ${
              isLoading || mood === -1 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-blue-500 hover:bg-blue-600'
            }`}
            disabled={isLoading || mood === -1}
          >
          {isLoading ? (
            <span>Saving...</span>
          ) : (
            <Play className="inline-block w-4 h-4" />
          )}
          </button>
        )}
      </div>
      {message && (
        <p className={`mt-4 text-sm ${
          message.includes('successfully') ? 'text-green-600' : 'text-red-600'
        }`}>
          {message}
        </p>
      )}
    </div>
  )
}