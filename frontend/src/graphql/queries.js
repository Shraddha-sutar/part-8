import { gql } from '@apollo/client'

export const ALL_BOOKS = gql`
  query {
    allBooks {
      id
      title
      published
      genres
      author {
        name
      }
    }
  }
`

export const ALL_AUTHORS = gql`
  query {
    allAuthors {
      id
      name
      born
      bookCount
    }
  }
`

export const RECOMMENDED_BOOKS = gql`
  query {
    recommendedBooks {
      id
      title
      published
      author {
        name
      }
      genres
    }
  }
`
