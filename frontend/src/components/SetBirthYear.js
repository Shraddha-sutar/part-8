import React, { useState } from 'react'
import { useMutation } from '@apollo/client'
import { EDIT_AUTHOR } from '../graphql/mutations'
import { ALL_AUTHORS } from '../graphql/queries'

const SetBirthYear = () => {
  const [name, setName] = useState('')
  const [year, setYear] = useState('')

  const [ editAuthor ] = useMutation(EDIT_AUTHOR, {
    refetchQueries: [{ query: ALL_AUTHORS }]
  })

  const submit = (event) => {
    event.preventDefault()
    editAuthor({ variables: { name, setBornTo: Number(year) } })
    setName('')
    setYear('')
  }

  return (
    <div>
      <h2>Set Birth Year</h2>
      <form onSubmit={submit}>
        <div>
          Name <input value={name} onChange={({ target }) => setName(target.value)} />
        </div>
        <div>
          Birth Year <input type="number" value={year} onChange={({ target }) => setYear(target.value)} />
        </div>
        <button type="submit">Update Author</button>
      </form>
    </div>
  )
}

export default SetBirthYear
