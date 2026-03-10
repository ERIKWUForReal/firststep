import { useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js'
import { Radar } from 'react-chartjs-2'

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
)

const TRAITS = ['开放性', '尽责性', '外向性', '宜人性', '情绪稳定性']

export default function Results() {
  const navigate = useNavigate()
  const location = useLocation()
  const scores = location.state?.scores

  const chartData = useMemo(
    () => ({
      labels: TRAITS,
      datasets: [
        {
          label: '大五人格得分',
          data: scores ?? [0, 0, 0, 0, 0],
          backgroundColor: 'rgba(99, 102, 241, 0.2)',
          borderColor: 'rgba(99, 102, 241, 1)',
          pointBackgroundColor: 'rgba(99, 102, 241, 1)',
        },
      ],
    }),
    [scores]
  )

  const chartOptions = useMemo(
    () => ({
      responsive: true,
      scales: {
        r: {
          min: 1,
          max: 5,
          ticks: { stepSize: 1 },
          grid: { color: 'rgba(0,0,0,0.1)' },
          angleLines: { color: 'rgba(0,0,0,0.1)' },
        },
      },
      plugins: {
        legend: { display: true },
        tooltip: { enabled: true },
      },
    }),
    []
  )

  const profileText = useMemo(() => {
    if (!scores) return null
    const map = Object.fromEntries(TRAITS.map((t, i) => [t, scores[i]]))
    const values = scores
    const avg = values.reduce((a, b) => a + b, 0) / values.length
    const variance = values.reduce((a, b) => a + (b - avg) * (b - avg), 0) / values.length
    const std = Math.sqrt(variance)
    const high = (x) => x >= 4
    const low = (x) => x <= 2.5

    const types = {
      balanced: {
        title: '全面均衡型',
        desc:
          '各维度较为均衡，说明你能在不同情境中保持稳定与适应。优点是可塑性强、切换成本低。建议在关键目标上做阶段性聚焦，让优势更突出，同时保留弹性以应对变化。',
      },
      innovative: {
        title: '探索创新型（开放性高）',
        desc:
          '你对新观点、新体验敏感，学习速度快、创意丰富。建议借助最小可行步骤与复盘机制，把灵感转为可执行成果；与适度的结构化管理结合，能显著提升落地率。',
      },
      disciplined: {
        title: '自律高效型（尽责性高）',
        desc:
          '你目标明确、执行稳定，擅长规划与交付。建议为探索与休息留出时间窗口，避免过度控制导致疲劳；在流程中嵌入灵活性，以兼顾效率与创造力。',
      },
      extravert: {
        title: '社交活力型（外向性高）',
        desc:
          '你在互动中获得能量，行动力强、容易促成合作。建议设计稳定的补能方式（独处、深度思考），避免过度外部刺激；在关键场合用结构化表达提升说服力。',
      },
      agreeable: {
        title: '温和协作型（宜人性高）',
        desc:
          '你善于共情与协同，容易建立信任与长期合作。建议练习边界感与优先级管理，确保自身需求被看见；在冲突中使用“先确认、再表达”的沟通策略效果更好。',
      },
      stable: {
        title: '稳定抗压型（情绪稳定性高）',
        desc:
          '你在压力下保持冷静，复原速度快。建议保持对细微情绪与身体信号的敏感度，避免忽略提醒；在团队中承担稳定器角色的同时，也为自己设定健康的界限。',
      },
      introverted: {
        title: '内省谨慎型（外向性低）',
        desc:
          '你更偏好深度思考与独立完成，专注力是优势。建议选择有结构的表达场景逐步扩展舒适圈；通过预演与要点清单提升外部沟通的效率与从容度。',
      },
      unstructured: {
        title: '灵活随性型（尽责性低）',
        desc:
          '你对规则与流程依附度低，灵活度高。建议使用轻量化清单与时间盒提升完成率，同时保留自由探索时段；把“想到就做”的冲动转化为小步快跑的节奏。',
      },
      sensitive: {
        title: '敏感易压型（情绪稳定性低）',
        desc:
          '你对情绪与环境更敏感，容易受压力影响。建议建立稳定作息、分步暴露与情绪标记，逐步累积安全感；必要时寻求专业支持，让自我关怀成为稳定的底座。',
      },
      creative_free: {
        title: '创意自由型（开放性高且尽责性低）',
        desc:
          '你拥有强烈好奇心与原创性，同时不受流程束缚。建议以最小可行版本快速验证，设置简单里程碑与复盘，形成“灵感→原型→迭代”的闭环，让创意持续落地。',
      },
    }

    if (std < 0.35 && values.every((v) => v >= 3 && v <= 4.5)) return types.balanced
    if (low(map['情绪稳定性'])) return types.sensitive
    if (high(map['开放性']) && low(map['尽责性'])) return types.creative_free
    if (high(map['尽责性'])) return types.disciplined
    if (high(map['开放性'])) return types.innovative
    if (high(map['外向性'])) return types.extravert
    if (low(map['外向性'])) return types.introverted
    if (high(map['宜人性'])) return types.agreeable
    if (low(map['尽责性'])) return types.unstructured
    if (high(map['情绪稳定性'])) return types.stable
    return types.balanced
  }, [scores])

  if (!scores) {
    return (
      <div style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
        <div style={{ color: '#6b7280', marginBottom: 12 }}>
          尚未获取结果。请先完成并提交问卷。
        </div>
        <button
          onClick={() => navigate('/')}
          style={{
            padding: '8px 12px',
            borderRadius: 8,
            border: '1px solid #e5e7eb',
            background: '#fff',
            color: '#111827',
            cursor: 'pointer',
          }}
        >
          返回问卷
        </button>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: 24 }}>
      <div
        style={{
          border: '1px solid #e5e7eb',
          borderRadius: 8,
          padding: 12,
        }}
      >
        <h2 style={{ marginBottom: 12 }}>结果雷达图</h2>
        <Radar data={chartData} options={chartOptions} />
        {profileText && (
          <div style={{ marginTop: 12 }}>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>
              {profileText.title}
            </div>
            <div style={{ fontSize: 14, color: '#374151' }}>
              {profileText.desc}
            </div>
          </div>
        )}
        <div style={{ marginTop: 12, fontSize: 12, color: '#6b7280' }}>
          分值范围 1-5，越高表示该维度倾向越明显；带“反向计分”的题目已自动转换。
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
        <button
          onClick={() => navigate('/')}
          style={{
            padding: '8px 12px',
            borderRadius: 8,
            border: '1px solid #e5e7eb',
            background: '#fff',
            color: '#111827',
            cursor: 'pointer',
          }}
        >
          返回问卷
        </button>
      </div>
    </div>
  )
}
