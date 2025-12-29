// Simple in-memory storage (in production, use a database)
interface Video {
  id: string
  title: string
  description: string
  videoUrl: string
  status: 'generating' | 'ready' | 'scheduled' | 'uploaded'
  scheduledTime: string | null
  youtubeId?: string
  createdAt: string
}

let videos: Video[] = []

export async function saveVideo(data: Omit<Video, 'id' | 'createdAt'>): Promise<Video> {
  const video: Video = {
    ...data,
    id: Math.random().toString(36).substring(7),
    createdAt: new Date().toISOString()
  }
  videos.push(video)
  return video
}

export async function getVideos(): Promise<Video[]> {
  return videos.sort((a, b) =>
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}

export async function getVideo(id: string): Promise<Video | null> {
  return videos.find(v => v.id === id) || null
}

export async function updateVideo(id: string, data: Partial<Video>): Promise<Video | null> {
  const index = videos.findIndex(v => v.id === id)
  if (index === -1) return null

  videos[index] = { ...videos[index], ...data }
  return videos[index]
}

export async function getScheduledVideos(): Promise<Video[]> {
  return videos.filter(v => v.status === 'scheduled')
}
