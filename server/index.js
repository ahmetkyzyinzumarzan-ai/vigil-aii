import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

// Сервер жұмысын тексеру
app.get('/api/health', (req, res) => {
  res.json({
    status: 'success',
    message: 'VIGIL AI Backend is running!'
  })
})

// Сілтемені VirusTotal-ға жіберу
app.post('/api/scan-url', async (req, res) => {
  console.log('SCAN URL REQUEST:', req.body)

  try {
    const { url } = req.body

    if (!url) {
      return res.status(400).json({
        error: 'URL енгізілмеген'
      })
    }

    if (!process.env.VIRUSTOTAL_API_KEY) {
      return res.status(500).json({
        error: 'VirusTotal API key табылмады'
      })
    }

    let parsedUrl

    try {
      parsedUrl = new URL(url)
    } catch {
      return res.status(400).json({
        error: 'URL форматы дұрыс емес'
      })
    }

    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      return res.status(400).json({
        error: 'Тек HTTP немесе HTTPS сілтемелері қабылданады'
      })
    }

    const form = new URLSearchParams()
    form.append('url', parsedUrl.href)

    const response = await fetch(
      'https://www.virustotal.com/api/v3/urls',
      {
        method: 'POST',
        headers: {
          'x-apikey': process.env.VIRUSTOTAL_API_KEY,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: form
      }
    )

    const data = await response.json()

    console.log('VirusTotal response:', response.status, data)

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || 'VirusTotal сұрауын орындамады'
      })
    }

    res.json({
      status: 'submitted',
      message: 'Сілтеме VirusTotal жүйесіне жіберілді',
      analysisId: data.data.id
    })

  } catch (error) {
    console.error('VirusTotal error:', error)

    res.status(500).json({
      error: 'Серверде қате пайда болды'
    })
  }
})

// Талдау нәтижесін алу
app.get('/api/scan-result/:id', async (req, res) => {
  try {
    const { id } = req.params

    const response = await fetch(
      `https://www.virustotal.com/api/v3/analyses/${encodeURIComponent(id)}`,
      {
        headers: {
          'x-apikey': process.env.VIRUSTOTAL_API_KEY
        }
      }
    )

    const data = await response.json()

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || 'Талдау нәтижесін алу мүмкін болмады'
      })
    }

    const attributes = data.data.attributes

    res.json({
      status: attributes.status,
      stats: attributes.stats,
      results: attributes.results
    })

  } catch (error) {
    console.error('Scan result error:', error)

    res.status(500).json({
      error: 'Серверде қате пайда болды'
    })
  }
})
// VIGIL AI — AI Cybersecurity Assistant
app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: 'Хабарлама енгізіңіз'
      })
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        error: 'OpenAI API key табылмады'
      })
    }

    const conversation = messages
      .filter(m =>
        ['user', 'assistant'].includes(m.role) &&
        typeof m.content === 'string'
      )
      .slice(-12)
      .map(m => ({
        role: m.role,
        content: m.content.slice(0, 4000)
      }))

    const response = await fetch(
      'https://api.openai.com/v1/responses',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'gpt-5.4-mini',
          instructions: `You are VIGIL AI, a personal cybersecurity assistant.
Help users understand phishing, scams, suspicious links,
password safety, online fraud and digital privacy.
Answer in the same language as the user.
Be clear, practical and concise.
Never claim a link is safe without reliable evidence.
Never ask users to share passwords, SMS codes or API keys.
For suspicious situations, give clear steps to stay safe.`,
          input: conversation,
          max_output_tokens: 500,
          store: false
        })
      }
    )

    const data = await response.json()

    if (!response.ok) {
      console.error('OpenAI API error:', data)
      return res.status(response.status).json({
        error: data.error?.message || 'AI сұрауын орындау мүмкін болмады'
      })
    }

    res.json({
      reply: data.output_text
    })

  } catch (error) {
    console.error('AI chat error:', error)

    res.status(500).json({
      error: 'AI көмекшісімен байланысу мүмкін болмады'
    })
  }
})

app.listen(PORT, () => {
  console.log(`VIGIL AI server running on port ${PORT}`)
})