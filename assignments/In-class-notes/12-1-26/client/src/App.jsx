import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  // let returnValue = useState(0) 
  // let count = returnvalue[0]
  // let setCount = returnValue[1]

  return (
    <>
      <h1>Welcome to Vite + React</h1>
      {count + 10} 
    </>
  )
}

export default App
