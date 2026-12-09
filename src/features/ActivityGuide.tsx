import { activityGuides } from '../content/activityGuides'
import { ChapterFlow } from './ChapterFigures'

export function ActivityGuide({ id }: { id: string }) {
  const guide = activityGuides[id]
  if (!guide) return null

  return <details className="panel activity-guide">
    <summary>학습 안내와 관찰 예제</summary>
    <ChapterFlow caption="진행 순서" steps={guide.steps} />
    <h2>예제로 이해하기</h2>
    <p>{guide.example}</p>
    <h2>결과에서 살펴볼 점</h2>
    <p>{guide.check}</p>
  </details>
}
