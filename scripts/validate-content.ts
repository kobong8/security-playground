import { rawCatalog, validateCatalog } from '../src/content/catalog'
console.log(`콘텐츠 검증: ${validateCatalog(rawCatalog).length}개`)
