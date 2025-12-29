import { google } from 'googleapis'
import axios from 'axios'

interface UploadParams {
  title: string
  description: string
  videoUrl: string
  accessToken: string
  refreshToken?: string
}

export async function uploadToYouTube(params: UploadParams): Promise<string> {
  const { title, description, videoUrl, accessToken, refreshToken } = params

  const oauth2Client = new google.auth.OAuth2(
    process.env.YOUTUBE_CLIENT_ID,
    process.env.YOUTUBE_CLIENT_SECRET,
    process.env.YOUTUBE_REDIRECT_URI
  )

  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken
  })

  const youtube = google.youtube({
    version: 'v3',
    auth: oauth2Client
  })

  try {
    // In a real implementation, download the video from videoUrl
    // For demo, we'll create a simple placeholder
    const videoBuffer = await downloadVideo(videoUrl)

    const response = await youtube.videos.insert({
      part: ['snippet', 'status'],
      requestBody: {
        snippet: {
          title,
          description,
          tags: ['cats', 'funny', 'pets', 'animals', 'compilation'],
          categoryId: '15', // Pets & Animals
          defaultLanguage: 'en',
          defaultAudioLanguage: 'en'
        },
        status: {
          privacyStatus: 'public',
          selfDeclaredMadeForKids: false
        }
      },
      media: {
        body: videoBuffer as any // In production, use proper stream
      }
    })

    const videoId = response.data.id
    if (!videoId) {
      throw new Error('No video ID returned from YouTube')
    }

    console.log('Video uploaded successfully:', videoId)
    return videoId
  } catch (error) {
    console.error('YouTube upload error:', error)
    throw new Error('Failed to upload to YouTube: ' + (error instanceof Error ? error.message : String(error)))
  }
}

async function downloadVideo(url: string): Promise<Buffer> {
  // In production, download the actual video file
  // For demo, return a placeholder
  console.log('Downloading video from:', url)

  try {
    // This would download the actual video in production
    // const response = await axios.get(url, { responseType: 'arraybuffer' })
    // return Buffer.from(response.data)

    // For demo, return empty buffer (upload will fail gracefully)
    return Buffer.from([])
  } catch (error) {
    console.error('Failed to download video:', error)
    throw error
  }
}

export async function refreshAccessToken(refreshToken: string): Promise<string> {
  const oauth2Client = new google.auth.OAuth2(
    process.env.YOUTUBE_CLIENT_ID,
    process.env.YOUTUBE_CLIENT_SECRET,
    process.env.YOUTUBE_REDIRECT_URI
  )

  oauth2Client.setCredentials({
    refresh_token: refreshToken
  })

  const { credentials } = await oauth2Client.refreshAccessToken()
  return credentials.access_token || ''
}
