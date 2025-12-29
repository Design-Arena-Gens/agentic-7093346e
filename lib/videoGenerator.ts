import OpenAI from 'openai'

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null

interface VideoIdea {
  title: string
  description: string
  tags: string[]
}

const catVideoTemplates = [
  {
    title: "Cats React to [Random Thing] - Hilarious Compilation! 😹",
    description: "Watch these adorable cats react to unexpected situations! Their reactions are priceless. #cats #funny #compilation",
    tags: ["cats", "funny", "pets", "animals", "compilation", "cute cats", "cat videos"]
  },
  {
    title: "Epic Cat Fails Compilation 2024 🐱💥",
    description: "The funniest cat fails you've ever seen! These silly cats will make your day. Subscribe for more! #catfails #funny",
    tags: ["cat fails", "funny cats", "pets", "fails", "compilation", "animals"]
  },
  {
    title: "Cats Being Jerks - Ultimate Funny Moments! 😼",
    description: "Cats doing what they do best - being absolutely hilarious jerks! You won't stop laughing. #cats #funny",
    tags: ["cats", "funny", "cats being jerks", "pets", "compilation", "cat behavior"]
  },
  {
    title: "When Cats Don't Want to Share - Funny Cat Compilation 🐈",
    description: "These cats are NOT in the mood to share! Watch the most possessive and hilarious cats ever. #cats #funny",
    tags: ["funny cats", "cats", "pets", "compilation", "cat videos", "animals"]
  },
  {
    title: "Cats vs Cucumbers - Why Are Cats Afraid?! 😱🥒",
    description: "The classic cats vs cucumbers compilation! Watch these cats jump in surprise. #cats #funny #cucumber",
    tags: ["cats", "funny", "cats vs cucumbers", "scared cats", "compilation", "pets"]
  }
]

export async function generateVideoIdea(): Promise<VideoIdea> {
  // Try to use OpenAI if available, otherwise use template
  if (openai) {
    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are an expert at creating viral YouTube video titles and descriptions for cat videos. Generate engaging, click-worthy titles and descriptions."
          },
          {
            role: "user",
            content: "Generate a viral YouTube title, description, and tags for a funny cat video compilation. Return as JSON with keys: title, description, tags (array)"
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.9
      })

      const content = completion.choices[0].message.content
      if (content) {
        const idea = JSON.parse(content)
        return idea as VideoIdea
      }
    } catch (error) {
      console.error('OpenAI generation failed, using template:', error)
    }
  }

  // Fallback to template
  const template = catVideoTemplates[Math.floor(Math.random() * catVideoTemplates.length)]
  return template
}

export async function createCatVideoMontage(videoIdea: VideoIdea): Promise<string> {
  // In a real implementation, this would:
  // 1. Fetch cat video clips from Pexels API
  // 2. Use FFmpeg or video editing API to create montage
  // 3. Add background music
  // 4. Add text overlays
  // 5. Export and upload to storage

  // For demo purposes, we'll simulate the process and return a placeholder
  console.log('Creating video montage for:', videoIdea.title)

  // Simulate video creation delay
  await new Promise(resolve => setTimeout(resolve, 2000))

  // Return a placeholder URL (in production, this would be an actual video file)
  return `https://placeholder-video-url.com/${Date.now()}.mp4`
}

// Helper function to fetch cat videos from Pexels (requires API key)
async function fetchCatClips(count: number = 5): Promise<string[]> {
  const PEXELS_API_KEY = process.env.PEXELS_API_KEY

  if (!PEXELS_API_KEY) {
    console.log('No Pexels API key, using placeholders')
    return Array(count).fill('placeholder_clip.mp4')
  }

  try {
    const response = await fetch(
      `https://api.pexels.com/videos/search?query=cat&per_page=${count}`,
      {
        headers: {
          Authorization: PEXELS_API_KEY
        }
      }
    )

    const data = await response.json()
    return data.videos.map((v: any) => v.video_files[0].link)
  } catch (error) {
    console.error('Failed to fetch cat clips:', error)
    return Array(count).fill('placeholder_clip.mp4')
  }
}
