import { useState } from "react"
import FaceScanner from "./components/FaceScanner"
import Editor from "./components/Editor"

export default function App() {
  const [user, setUser] = useState(null)

  if (!user) {
    return <FaceScanner onIdentified={setUser} />
  }

  return <Editor user={user} />
}