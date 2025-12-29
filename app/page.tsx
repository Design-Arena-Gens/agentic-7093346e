'use client'

import { useState, useEffect } from 'react'

interface Video {
  id: string
  title: string
  status: string
  scheduledTime: string
  youtubeId?: string
}

export default function Home() {
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [scheduleTime, setScheduleTime] = useState('')

  useEffect(() => {
    checkAuth()
    fetchVideos()
  }, [])

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth/status')
      const data = await res.json()
      setIsAuthenticated(data.authenticated)
    } catch (error) {
      console.error('Auth check failed:', error)
    }
  }

  const fetchVideos = async () => {
    try {
      const res = await fetch('/api/videos')
      const data = await res.json()
      setVideos(data.videos || [])
    } catch (error) {
      console.error('Failed to fetch videos:', error)
    }
  }

  const handleYouTubeAuth = () => {
    window.location.href = '/api/auth/youtube'
  }

  const generateVideo = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/videos/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scheduleTime: scheduleTime || null })
      })
      const data = await res.json()
      if (data.success) {
        alert('Video generation started! Check status below.')
        fetchVideos()
      } else {
        alert('Failed to generate video: ' + data.error)
      }
    } catch (error) {
      alert('Error generating video')
      console.error(error)
    }
    setLoading(false)
  }

  const uploadNow = async (videoId: string) => {
    try {
      const res = await fetch('/api/videos/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoId })
      })
      const data = await res.json()
      if (data.success) {
        alert('Video uploaded successfully!')
        fetchVideos()
      } else {
        alert('Upload failed: ' + data.error)
      }
    } catch (error) {
      alert('Error uploading video')
      console.error(error)
    }
  }

  return (
    <main className="min-h-screen p-8 bg-gradient-to-br from-purple-900 via-blue-900 to-black">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            🐱 YouTube Cat Videos Agent
          </h1>
          <p className="text-gray-300 text-lg">
            Automated viral cat video creator and uploader
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-xl p-8 mb-8 border border-white/20">
          <h2 className="text-2xl font-bold text-white mb-6">Authentication</h2>
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-green-300">Connected to YouTube</span>
            </div>
          ) : (
            <div>
              <p className="text-gray-300 mb-4">
                Connect your YouTube account to start uploading videos
              </p>
              <button
                onClick={handleYouTubeAuth}
                className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold transition"
              >
                Connect YouTube Account
              </button>
            </div>
          )}
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-xl p-8 mb-8 border border-white/20">
          <h2 className="text-2xl font-bold text-white mb-6">Generate New Video</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-gray-300 mb-2">
                Schedule Upload Time (Optional)
              </label>
              <input
                type="datetime-local"
                value={scheduleTime}
                onChange={(e) => setScheduleTime(e.target.value)}
                className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500"
              />
              <p className="text-gray-400 text-sm mt-2">
                Leave empty to upload immediately after generation
              </p>
            </div>
            <button
              onClick={generateVideo}
              disabled={loading}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-4 rounded-lg font-bold text-lg transition disabled:opacity-50 disabled:cursor-not-allowed w-full"
            >
              {loading ? '🎬 Generating Video...' : '✨ Generate Viral Cat Video'}
            </button>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-xl p-8 border border-white/20">
          <h2 className="text-2xl font-bold text-white mb-6">Video Queue</h2>
          {videos.length === 0 ? (
            <p className="text-gray-400 text-center py-8">
              No videos yet. Generate your first viral cat video!
            </p>
          ) : (
            <div className="space-y-4">
              {videos.map((video) => (
                <div
                  key={video.id}
                  className="bg-white/5 rounded-lg p-6 border border-white/10 hover:border-white/30 transition"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-white mb-2">
                        {video.title}
                      </h3>
                      <div className="flex gap-4 text-sm text-gray-400">
                        <span className="flex items-center gap-2">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              video.status === 'uploaded'
                                ? 'bg-green-500'
                                : video.status === 'scheduled'
                                ? 'bg-yellow-500'
                                : video.status === 'generating'
                                ? 'bg-blue-500 animate-pulse'
                                : 'bg-gray-500'
                            }`}
                          ></span>
                          {video.status}
                        </span>
                        {video.scheduledTime && (
                          <span>📅 {new Date(video.scheduledTime).toLocaleString()}</span>
                        )}
                      </div>
                      {video.youtubeId && (
                        <a
                          href={`https://youtube.com/watch?v=${video.youtubeId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-purple-400 hover:text-purple-300 text-sm mt-2 inline-block"
                        >
                          🎥 View on YouTube
                        </a>
                      )}
                    </div>
                    {video.status === 'ready' && (
                      <button
                        onClick={() => uploadNow(video.id)}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
                      >
                        Upload Now
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
