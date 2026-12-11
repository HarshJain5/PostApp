import { imageUrl } from './src/api.js'
const cases = [
  'public\\17967982721551130192468972871094.jpeg',
  'D:\\Learning\\Qspider\\JSP_MERN\\Express\\PostApp\\Backend\\public\\1796916856354verify-1796916855.png',
  'public/abc.jpg',
  'https://example.com/x.png',
  '',
  null
]
for (const c of cases) console.log(JSON.stringify(c), '=>', imageUrl(c))
