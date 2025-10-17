import { ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";

export default function History() {
    const [moods, setMoods] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openDetails, setOpenDetails] = useState(new Set());
    const [showAll, setShowAll] = useState(false); 


    const getMoodLabel = (moodValue) => {
        if (moodValue >= 9) return { label: "Amazing", color: "text-green-600" };
        if (moodValue >= 7) return { label: "Good", color: "text-green-500" };
        if (moodValue >= 5) return { label: "Okay", color: "text-yellow-300" };
        if (moodValue >= 3) return { label: "Bad", color: "text-orange-300" };
        return { label: "Terrible", color: "text-red-500" };
    };


    const fetchMoods = async () => {
        const response = await fetch('/api/moods');
        const data = await response.json();
        setMoods(data.moods || data);
        console.log(data);
        setLoading(false);
    };


    const convertDateShort = (dateString) => {
        const options = { month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    useEffect(() => {
        fetchMoods();
    }, []);



    return (
        !loading ? (
        <div className="max-w-1/2 w-full p-4 rounded-lg shadow-md">
            <h1 className="text-center text-2xl font-bold mb-8">Mood History</h1>
            {/* Chart Section */}
            {moods.length > 0 && (
                <Chart moods={moods} />
            )}
            <div className="flex flex-row justify-between items-center mb-4"> 
                <h1 className="text-2xl">Past Moods:</h1>
                <button className="mt-4 hover:underline" onClick={() => setShowAll(!showAll)}>
                    {showAll ? 'Show Less' : 'Show All'}
            </button>
            </div>

            <ul className="space-y-4">
                {moods.slice(0, showAll ? moods.length : 4).map(mood => {
                    const isOpen = openDetails.has(mood.id);
                    
                    const toggleDetails = () => {
                        setOpenDetails(prev => {
                            const newSet = new Set(prev);
                            if (newSet.has(mood.id)) {
                                newSet.delete(mood.id);
                            } else {
                                newSet.add(mood.id);
                            }
                            return newSet;
                        });
                    };

                    return (
                        <li key={mood.id}>
                            <div className="mb-4 flex flex-1 flex-col border border-gray-700 transition-transform p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                                <button 
                                    className={`hover:cursor-pointer justify-between flex flex-row items-center w-full text-lg ${getMoodLabel(mood.mood).color}`} 
                                    onClick={toggleDetails}
                                >
                                    <div className="flex flex-row items-center gap-4">
                                        <p className="font-semibold">{getMoodLabel(mood.mood).label}</p>
                                        <ChevronRight className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                                    </div>
                                    <p className="text-sm text-gray-200">{convertDateShort(mood.created_at)}</p>
                                </button>
                                {isOpen && <p className="ml-8 mt-2 text-sm text-gray-600">{mood.text}</p>}
                            </div>
                        </li>
                    )
                })}
            </ul>
            <div className="h-16"></div>
        </div>
        ) : (
            <p>Loading...</p>
        )
    )
}

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { title } from "process";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);


function Chart({ moods }) {
    const [period, setPeriod] = useState('7');

    const getMoodLabel = (moodValue) => {
        if (moodValue >= 9) return { label: "Amazing", color: "text-green-600" };
        if (moodValue >= 7) return { label: "Good", color: "text-green-500" };
        if (moodValue >= 5) return { label: "Okay", color: "text-yellow-300" };
        if (moodValue >= 3) return { label: "Bad", color: "text-orange-300" };
        return { label: "Terrible", color: "text-red-500" };
    };

    const convertDateShort = (dateString) => {
        const options = { month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    const getChartData = () => {  
        const sortedMoods = [...moods].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
        
        const lastKDays = sortedMoods.slice(-period);
        
        return {
            labels: lastKDays.map(mood => convertDateShort(mood.created_at)),
            datasets: [
                {
                    label: 'Mood Level',
                    data: lastKDays.map(mood => mood.mood),
                    borderColor: 'rgb(59, 130, 246)',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: 'rgb(59, 130, 246)',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                }
            ]
        };
    };

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    color: '#e6edffff',
                }
            },
            title: {
                display: true,
                text: 'Your Mood Over Time',
                color: '#e6edffff',
                font: {
                    size: 18
                }
            },
            tooltip: {
                titleColor: '#e6edffff',
                bodyColor: '#e6edffff',
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                callbacks: {
                    label: function(context) {
                        const moodValue = context.parsed.y;
                        const moodLabel = getMoodLabel(moodValue).label;
                        return `Mood: ${moodValue}/10 (${moodLabel})`;
                    }
                }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                max: 10,
                min: 1,
                ticks: {
                    stepSize: 1,
                    color: '#e6edffff',
                    font: {
                        size: 12
                    },
                    callback: function(value) {
                        return value + '/10';
                    }
                },
                title: {
                    display: true,
                    text: 'Mood Level',
                    color: '#e6edffff',
                    font: {
                        size: 14
                    }
                },
                grid: {
                    color: '#7a7a7aff',
                    borderColor: '#747474ff',
                }
            },
            x: {
                ticks: {
                    color: '#e6edffff',
                    font: {
                        size: 12
                    }
                },
                title: {
                    display: true,
                    text: 'Date',
                    color: '#e6edffff',
                    font: {
                        size: 14
                    }
                },
                grid: {
                    color: '#7a7a7aff',
                    borderColor: '#747474ff',
                }
            }
        }
    };

    return (
        <div className="flex flex-col mb-8 p-4 rounded-lg shadow-sm border border-gray-600">
            <div className="flex justify-end gap-4 mb-4">
                <select value={period} onChange={(e) => setPeriod(e.target.value)} className="border border-gray-300 rounded p-2">
                    <option value="7">Last 7 Days</option>
                    <option value="30">Last 30 Days</option>
                    <option value="90">Last 90 Days</option>
                </select>
            </div>
            <Line data={getChartData()} options={chartOptions} />
        </div>
    )
}