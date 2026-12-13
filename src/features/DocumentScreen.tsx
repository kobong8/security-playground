import { isConsoleMission } from '../content/consoleMissions'
import { useState } from 'react'
import Markdown from 'react-markdown'
import { Link } from 'react-router-dom'
import { ChapterFlow, ChapterTable, chapterFigures } from './ChapterFigures'
import { catalog, entryPath, type Entry } from '../content/catalog'

export function DocumentScreen({ item, done }: { item: Entry; done: () => void }) {
  const [answers, setAnswers] = useState<Record<number,number>>({})
  const [graded, setGraded] = useState(false)
  const linkedLab = item.related.map(id=>catalog.find(candidate=>candidate.id===id)).find(candidate=>candidate?.section==='playground')
  return <>
    {(item.objectives || item.prerequisites.length > 0) && <section className="panel">
      {item.objectives && <><h2>학습 목표</h2><ul>{item.objectives.map(objective => <li key={objective}>{objective}</li>)}</ul></>}
      {item.prerequisites.length > 0 && <><h2>선수 단원</h2><ul>{item.prerequisites.map(id => {
        const lesson = catalog.find(candidate => candidate.id === id)
        return lesson && <li key={id}><Link to={entryPath(lesson)}>{lesson.title}</Link></li>
      })}</ul></>}
    </section>}
    <section className="panel prose">
      {item.body?.split(/^(\[\[(?:figure|flow|table):[^\n]+\]\])[ \t]*$/m).map((part, index) => {
        if (index % 2 === 0) return <Markdown key={index} skipHtml disallowedElements={['img']} urlTransform={url => url.startsWith('https://') ? url : ''}>{part}</Markdown>
        const directive = part.slice(2, -2)
        if (directive.startsWith('figure:')) {
          const name = directive.slice('figure:'.length)
          return Object.hasOwn(chapterFigures, name) ? <div key={index}>{chapterFigures[name]}</div> : null
        }
        const separator = directive.indexOf(':')
        const [caption, ...lines] = directive.slice(separator + 1).split('|').map(value => value.trim())
        if (directive.startsWith('table:')) {
          const [headers, ...rows] = lines.map(line => line.split('~').map(value => value.trim()))
          return <ChapterTable key={index} caption={caption} headers={headers} rows={rows} />
        }
        return <ChapterFlow key={index} caption={caption} steps={lines} />
      })}
      {linkedLab && <p><Link className="button" to={entryPath(linkedLab)}>{item.id==='C06'?'블록 모드 실험 열기':`${linkedLab.title} 열기`}</Link></p>}
      {item.section === 'academy' && isConsoleMission(item.id) && <p>
        <Link className="button secondary" to={`/playground/l12?case=${item.id}`}>이 단원 콘솔 실습 열기</Link>
      </p>}
      {item.updatedAt && <small>문서 업데이트 {item.updatedAt}</small>}
    </section>
    {item.quiz && <section className="panel"><h2>이해도 확인</h2>{item.quiz.map((question,index)=><fieldset key={question.prompt}>
      <legend>{question.prompt}</legend>{question.options.map((option,optionIndex)=><label key={option} className="option">
        <input type="radio" name={`${item.id}-${index}`} checked={answers[index]===optionIndex} onChange={()=>{
          setAnswers({...answers,[index]:optionIndex});setGraded(false)
        }}/> {option}</label>)}
      {graded && <p>{answers[index]===question.answer?'정답':'다시 확인'} · {question.explanation}</p>}
    </fieldset>)}
    <button disabled={Object.keys(answers).length !== item.quiz.length} onClick={()=>{
      setGraded(true)
      if (item.quiz?.every((question,index)=>question.answer===answers[index])) done()
    }}>답안 확인</button>
    {graded && <p role="status">각 문항의 결과와 해설을 확인하세요.</p>}</section>}
  </>
}
