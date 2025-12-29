import { NextRequest, NextResponse } from 'next/server'
import { uploadToYouTube } from '@/lib/youtube'
import { getVideo, updateVideo } from '@/lib/storage'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { videoId } = body

    if (!videoId) {
      return NextResponse.json({
        success: false,
        error: 'Video ID is required'
      }, { status: 400 })
    }

    // Get video from storage
    const video = await getVideo(videoId)
    if (!video) {
      return NextResponse.json({
        success: false,
        error: 'Video not found'
      }, { status: 404 })
    }

    // Get YouTube tokens
    const cookieStore = await cookies()
    const accessToken = cookieStore.get('youtube_access_token')?.value
    const refreshToken = cookieStore.get('youtube_refresh_token')?.value

    if (!accessToken) {
      return NextResponse.json({
        success: false,
        error: 'Not authenticated with YouTube'
      }, { status: 401 })
    }

    // Upload to YouTube
    const youtubeId = await uploadToYouTube({
      title: video.title,
      description: video.description,
      videoUrl: video.videoUrl,
      accessToken,
      refreshToken
    })

    // Update video status
    await updateVideo(videoId, {
      status: 'uploaded',
      youtubeId
    })

    return NextResponse.json({
      success: true,
      youtubeId
    })
  } catch (error) {
    console.error('Error uploading video:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to upload video'
    }, { status: 500 })
  }
}
