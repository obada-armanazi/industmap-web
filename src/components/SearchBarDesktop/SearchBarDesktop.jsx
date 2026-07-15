import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './SearchBarDesktop.css'

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
    <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" />
    <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

const CATEGORIES = ['الكل', 'معدات صناعية', 'معدات كهربائية', 'معدات زراعية', 'قطع غيار']

const SearchBarDesktop = () => {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    const q = query.trim()
    navigate(`/search?q=${encodeURIComponent(q || ' ')}&cat=${encodeURIComponent(category)}`)
  }

  return (
    <form className="search-bar-desktop" onSubmit={handleSubmit} dir="rtl">
      <select
        className="search-bar-desktop__category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      >
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
      <div className="search-bar-desktop__divider" />
      <input
        className="search-bar-desktop__input"
        placeholder="ابحث عن منتجات، موردين، فئات..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        dir="rtl"
      />
      <button type="submit" className="search-bar-desktop__submit">
        <SearchIcon />
        <span>بحث</span>
      </button>
    </form>
  )
}

export default SearchBarDesktop
