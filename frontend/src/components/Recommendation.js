import React from 'react'
import { useQuery } from '@apollo/client'
import { RECOMMENDED_BOOKS } from '../graphql/queries'

const Recommendation = () => {
  const { loading, error, data } = useQuery(RECOMMENDED_BOOKS)

  if (loading) return <p>Loading...</p>
  if (error) return <p>Error: {error.message}</p>

  const books = data?.recommendedBooks || []

  return (
    <div>
      <h2>Recommended Books</h2>
      {books.length === 0 ? (
        <p>No recommended books available.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>Published</th>
            </tr>
          </thead>
          <tbody>
            {books.map(b => (
              <tr key={b.id}>
                <td>{b.title}</td>
                <td>{b.author?.name || 'Unknown'}</td>
                <td>{b.published}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default Recommendation
