import axios from "axios";
import React, {useCallback, useEffect, useReducer, useRef, useState} from "react";

const InputWithLabel = ({isFocused, id, children, value, type='text', onInputChange}) => {
    const inputRef = useRef();

    useEffect(() => {
        if(isFocused && inputRef.current){
            inputRef.current.focus();
        }
    },[isFocused])

    return (
        <>
            <label htmlFor={id}>{children}</label>
            <input type={type}
                ref={inputRef}
                value={value}
                id={id}
                onChange={onInputChange}
            />
        </>
    );
}

const List = ({list, onRemoveItem}) => {
    return (<ul>
        {list.map(({id, ...item}) => {
            return(
                <Item key={id} id={id} onRemoveItem={onRemoveItem} {...item}/>
            )
        })}
    </ul>)
}

const Item = ({title, author, id, category, price, stock, onRemoveItem}) => {
    return (
        <li>
            <span>Title: {title}</span>
            <span>Author: {author}</span>
            <span>Category: {category}</span>
            <span>Price: {price}</span>
            <span>Stock: {stock}</span>
            <span>
                <button type="button" onClick={() => onRemoveItem(id)}>Dismiss</button>
            </span>
        </li>
    )
}

const useStorageState = (key, initialState) => {

    const [value, setValue] = useState(localStorage.getItem(key) || initialState);

    useEffect(() => {
        localStorage.setItem(key, value)
    }, [key, value])

    return [value, setValue]
}

const booksReducer = (state, action) => {
    switch(action.type){
        case 'BOOKS_FETCH_INIT':
            return{
                ...state,
                isLoading: true,
                isError: false
            };
           
        case 'BOOKS_FETCH_SUCCESS':
            return {
                ...state,
                isLoading: false,
                isError: false,
                data: action.payload
            };

        case 'BOOKS_FETCH_FAILURE':
            return {
                ...state,
                isLoading: false,
                isError: true
            }

        case 'REMOVE_BOOK':
            return {
                ...state,
                data: state.data.filter((book) => book.id !== action.payload.id)
            }

        default:
            throw new Error()
    }
}

const API_ENDPOINT = "http://localhost:3000/books?title_like=";

const App = () => {

    const [searchTerm, setSearchTerm] = useStorageState("search", "clean code")

    const [url, setUrl] = useState(`${API_ENDPOINT}${searchTerm}`)

    const [books, dispatchBooks] = useReducer(
        booksReducer, {data: [], isLoading: false, isError: false}
    )

    const handleFetchBooks = useCallback(async () => {
        dispatchBooks({type: 'BOOKS_FETCH_INIT'})

        try{

            const result = await axios.get(url)

            dispatchBooks({
                type: 'BOOKS_FETCH_SUCCESS',
                payload: result.data
            })
        }catch{
            dispatchBooks({type: 'BOOKS_FETCH_FAILURE'})
        }
    }, [url])

    useEffect(() => {
        handleFetchBooks();
    }, [handleFetchBooks])

    const handleSearchInput = (event) => {
        setSearchTerm(event.target.value);
    }

    const handleSearchSubmit = () => {
        setUrl(`${API_ENDPOINT}${searchTerm}`)
    }

    const handleRemoveBook = (id) => {
        dispatchBooks({
            type: 'REMOVE_BOOK',
            payload: {id}
        })
    }

    return (
        <div>
            <h1>BOOK EXPLORER</h1>

            <SearchForm searchTerm={searchTerm} onSearchInput={handleSearchInput}
                onSearchSubmit={handleSearchSubmit}
            />

            {books.isError && <p>Something went wrong...</p>}

            {books.isLoading ? (
                <p>Loading...</p>
            ) : (
                <List list={books.data} onRemoveItem={handleRemoveBook}/>
            )}
        </div>
    )
};

const SearchForm = ({searchTerm, onSearchInput, onSearchSubmit}) => {
    return (<form action={onSearchSubmit}>
        <InputWithLabel
            id="search"
            value={searchTerm}
            isFocused
            onInputChange={onSearchInput}
        >
            <strong>Search: </strong>
        </InputWithLabel>
        <button disabled={!searchTerm} type="submit">Submit</button>
    </form>)
}

export default App;