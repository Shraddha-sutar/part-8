import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import Authors from './components/Authors'
import Books from './components/Books'
import AddBook from './components/AddBook'
import Recommendation from './components/Recommendation'
import LoginForm from './components/LoginForm'

const App = () => {
  const [token, setToken] = useState(null)

  useEffect(() => {
    const savedToken = localStorage.getItem('library-user-token')
    if (savedToken) setToken(savedToken)
  }, [])

  const handleLogout = () => {
    setToken(null)
    localStorage.removeItem('library-user-token')
  }

  return (
    <Router>
      <div>
        <nav>
          <Link to="/authors">Authors</Link> | 
          <Link to="/books">Books</Link> | 
          <Link to="/add">Add Book</Link> | 
          <Link to="/recommendation">Recommendation</Link> | 
          {token ? <button onClick={handleLogout}>Logout</button> : <Link to="/login">Login</Link>}
        </nav>

        <Routes>
          <Route path="/authors" element={<Authors />} />
          <Route path="/books" element={<Books />} />
          <Route path="/add" element={<AddBook token={token} />} />
          <Route path="/recommendation" element={<Recommendation token={token} />} />
          <Route path="/login" element={<LoginForm setToken={setToken} />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
