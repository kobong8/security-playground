import { catalog } from './catalog'

const groups = [
  ['보안의 첫걸음', ['F01', 'F02', 'F03', 'F04']],
  ['암호학 입문', ['C01', 'C02', 'C05', 'C06', 'C07', 'C08', 'C09']],
  ['네트워크와 통신 보호', ['N01', 'N02', 'N03', 'N04', 'C10', 'N05', 'N06']],
  ['웹과 API 보호', ['W01', 'W02', 'W03', 'W04', 'W05', 'W06', 'W07']],
  ['운영과 사고 대응', ['S01', 'K01', 'P01', 'D01', 'D02', 'D03', 'I02', 'E01']],
  ['블록 암호의 내부 구조', ['C03', 'C04']],
] as const

const lessons = catalog.filter(item => item.section === 'academy')
export const curriculum = groups.map(([title, ids]) => ({
  title,
  lessons: lessons.filter(item => (ids as readonly string[]).includes(item.id)).sort(
    (first, second) => (ids as readonly string[]).indexOf(first.id) - (ids as readonly string[]).indexOf(second.id),
  ),
}))
export const orderedLessons = curriculum.flatMap(group => group.lessons)
