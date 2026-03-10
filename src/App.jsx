import { useMemo, useState } from 'react'
import './App.css'
import { useNavigate } from 'react-router-dom'

const TRAITS = ['开放性', '尽责性', '外向性', '宜人性', '情绪稳定性']

const QUESTIONS = [
  { text: '我喜欢尝试新鲜事物', trait: '开放性', reverse: false },
  { text: '我会认真规划并按时完成任务', trait: '尽责性', reverse: false },
  { text: '我在社交场合感到精力充沛', trait: '外向性', reverse: false },
  { text: '我乐于帮助他人并体谅他人感受', trait: '宜人性', reverse: false },
  { text: '我很少因压力而情绪波动', trait: '情绪稳定性', reverse: false },
  { text: '我更倾向于遵循熟悉的方式', trait: '开放性', reverse: true },
  { text: '我经常拖延或随性处理事情', trait: '尽责性', reverse: true },
  { text: '我更喜欢安静独处而不是热闹聚会', trait: '外向性', reverse: true },
  { text: '我容易与他人产生分歧或争执', trait: '宜人性', reverse: true },
  { text: '我经常感到紧张或担忧', trait: '情绪稳定性', reverse: true },
]

const scaleOptions = [
  { value: 1, label: '非常不同意' },
  { value: 2, label: '不同意' },
  { value: 3, label: '暂时还不确定' },
  { value: 4, label: '同意' },
  { value: 5, label: '非常同意' },
]

function App() {
  const navigate = useNavigate()
  const [answers, setAnswers] = useState(Array(QUESTIONS.length).fill(null))

  const handleAnswerChange = (idx, value) => {
    setAnswers((prev) => {
      const next = [...prev]
      next[idx] = value
      return next
    })
  }

  const allAnswered = useMemo(() => answers.every((v) => v != null), [answers])

  const computeScores = () => {
    const sums = Object.fromEntries(TRAITS.map((t) => [t, { sum: 0, count: 0 }]))
    QUESTIONS.forEach((q, idx) => {
      const raw = answers[idx]
      const score = q.reverse ? 6 - raw : raw
      sums[q.trait].sum += score
      sums[q.trait].count += 1
    })
    return TRAITS.map((t) =>
      Number((sums[t].sum / sums[t].count).toFixed(2))
    )
  }

  const handleSubmit = () => {
    if (!allAnswered) return
    const scores = computeScores()
    navigate('/results', { state: { scores } })
  }

  const handleReset = () => {
    setAnswers(Array(QUESTIONS.length).fill(null))
  }

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: 24 }}>
      <h1 style={{ marginBottom: 8 }}>晚上好</h1>
      <p style={{ marginBottom: 20 }}>
        遵从内心的想法，一起迈出我们的第一步
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 24 }}>
        <div>
          {QUESTIONS.map((q, idx) => (
            <div
              key={idx}
              style={{
                border: '1px solid #e5e7eb',
                borderRadius: 8,
                padding: 12,
                marginBottom: 12,
              }}
            >
              <div style={{ fontWeight: 600, marginBottom: 8 }}>
                {q.text}
              </div>
              <div style={{ padding: '4px 0' }}>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={answers[idx] ?? 3}
                  onChange={(e) => handleAnswerChange(idx, Number(e.target.value))}
                  className="slider"
                  style={{
                    width: '100%',
                    opacity: answers[idx] == null ? 0.2 : 1,
                    '--val': `${(((answers[idx] ?? 3) - 1) / 4) * 100}%`,
                  }}
                />
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(5, 1fr)',
                    gap: 8,
                    marginTop: 6,
                    fontSize: 12,
                    color: '#6b7280',
                  }}
                >
                  {scaleOptions.map((opt) => (
                    <div key={opt.value} style={{ textAlign: 'center' }}>
                      {opt.label}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
          <div style={{ display: 'flex', gap: 12, marginTop: 8, justifyContent: 'center' }}>
            <button
              onClick={handleSubmit}
              disabled={!allAnswered}
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid #e5e7eb',
                background: allAnswered ? '#6366f1' : '#c7c9ff',
                color: '#fff',
                cursor: allAnswered ? 'pointer' : 'not-allowed',
              }}
            >
              提交问卷
            </button>
            <button
              onClick={handleReset}
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid #e5e7eb',
                background: '#fff',
                color: '#111827',
                cursor: 'pointer',
              }}
            >
              重置
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
