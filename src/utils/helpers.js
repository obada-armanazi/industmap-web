export const formatDate = (date) => {
  return new Date(date).toLocaleDateString()
}

export const truncateText = (text, length = 50) => {
  return text.length > length ? `${text.slice(0, length)}...` : text
}

export const isAuthenticated = () => {
  return !!localStorage.getItem('token')
}