import { NextRequest, NextResponse } from 'next/server'
import { getScheduledVideos, updateVideo } from '@/lib/storage'
import { uploadToYouTube } from '@/lib/youtube'
import { cookies } from 'next/headers'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    // Verify cron secret for security
    const authHeader = request.headers.get('authorization')
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get scheduled videos that are due
    const scheduledVideos = await getScheduledVideos()
    const now = new Date()
    const dueVideos = scheduledVideos.filter(
      v => v.scheduledTime && new Date(v.scheduledTime) <= now
    )

    const cookieStore = await cookies()
    const accessToken = cookieStore.get('youtube_access_token')?.value
    const refreshToken = cookieStore.get('youtube_refresh_token')?.value

    const results = []

    for (const video of dueVideos) {
      try {
        if (!accessToken) {
          console.error('No access token available for scheduled upload')
          continue
        }

        const youtubeId = await uploadToYouTube({
          title: video.title,
          description: video.description,
          videoUrl: video.videoUrl,
          accessToken,
          refreshToken
        })

        await updateVideo(video.id, {
          status: 'uploaded',
          youtubeId
        })

        results.push({ videoId: video.id, success: true, youtubeId })
      } catch (error) {
        console.error(`Failed to upload video ${video.id}:`, error)
        results.push({ videoId: video.id, success: false, error: String(error) })
      }
    }

    return NextResponse.json({
      success: true,
      processed: results.length,
      results
    })
  } catch (error) {
    console.error('Error in scheduled upload cron:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Cron job failed'
    }, { status: 500 })
  }
}
