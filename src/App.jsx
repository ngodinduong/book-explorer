import { useEffect, useState } from "react"

const SearchForm = ({value, onSearch}) => {
  return (
    <form>
      <label htmlFor="search">Search: </label>
      <input value={value} type="text" id="search" onChange={onSearch}/>
    </form>
  )
}

const List = ({list, onRemove}) => {
  return (
    <>
      {list.map(({id,...item}) => {
        return (
          <Item key={id} id={id} {...item} onRemove={onRemove}/>
        )
      })}
    </>
  )
}

const Item = ({id, title, author, category, price, stock, onRemove}) => {
  return (
    <li>
      <span>Title: {title}</span>
      <span>Author: {author}</span>
      <span>Category: {category}</span>
      <span>Price: {price}</span>
      <span>Stock: {stock}</span>
      <button onClick={() => onRemove(id)}>Dismiss</button>
    </li>
  )
}

// Custom hook
const useStorageState = (key, initialState) => {
  const [value, setValue] = useState(localStorage.getItem(key) || initialState);
  
  useEffect(() => {
    localStorage.setItem(key, value)
  }, [key, value])

  return [value, setValue];
}

const initialBooks = [
    { "id": 1, "title": "Clean Code", "author": "Robert C. Martin", "category": "Programming", "price": 25, "stock": 12 },
    { "id": 2, "title": "Atomic Habits", "author": "James Clear", "category": "Self Help", "price": 18, "stock": 20 },
    { "id": 3, "title": "The Pragmatic Programmer", "author": "Andrew Hunt", "category": "Programming", "price": 30, "stock": 10 }
]


const App = () => {

  const [searchTerm, setSearchTerm] = useStorageState("search", "React");
  const [books, setBooks] = useState(initialBooks);

  const handleSearch = (event) => {
    setSearchTerm(event.target.value)
  }

  const searchedBooks = books.filter((book) => 
    book.title.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleRemove = (id) => {
    setBooks(books.filter((book) => book.id !== id))
  }

  return (
    <>
      <h1>Book Explorer</h1>
      <SearchForm onSearch={handleSearch} value={searchTerm}/>
      <List list={searchedBooks} onRemove={handleRemove}/>
    </>
  )
}

 export default App;