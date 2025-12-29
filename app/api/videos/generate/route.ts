import { NextRequest, NextResponse } from 'next/server'
import { generateVideoIdea, createCatVideoMontage } from '@/lib/videoGenerator'
import { saveVideo } from '@/lib/storage'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { scheduleTime } = body

    // Generate video idea using AI
    const videoIdea = await generateVideoIdea()

    // Create video montage (simulated for now - in production would use actual video editing)
    const videoUrl = await createCatVideoMontage(videoIdea)

    // Save video to storage
    const video = await saveVideo({
      title: videoIdea.title,
      description: videoIdea.description,
      videoUrl,
      status: scheduleTime ? 'scheduled' : 'ready',
      scheduledTime: scheduleTime || null
    })

    return NextResponse.json({
      success: true,
      video
    })
  } catch (error) {
    console.error('Error generating video:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate video'
    }, { status: 500 })
  }
}
