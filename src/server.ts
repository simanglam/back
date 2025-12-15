import app from './app.ts'
import * as os from 'os'

// to use env variables
import './common/env.ts'

const PORT = process.env.PORT

app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`)
})
