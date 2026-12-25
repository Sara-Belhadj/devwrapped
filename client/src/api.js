function request(path, options) {
  return fetch('/api' + path, options)
}

function send(path, method, body) {
  const options = { method }

  if (body !== undefined) {
    options.headers = { 'Content-Type': 'application/json' }
    options.body = JSON.stringify(body)
  }

  return request(path, options)
}

const githubUserPath = (username) => '/github/users/' + encodeURIComponent(username)
const recapPath = (id) => '/recaps/' + encodeURIComponent(id)

export const api = {
  session: (options) => request('/auth/me', { cache: 'no-store', ...options }),
  login: (credentials) => send('/auth/login', 'POST', credentials),
  signup: (account) => send('/auth/register', 'POST', account),
  logout: () => send('/auth/logout', 'POST'),

  recaps: () => request('/recaps'),
  saveRecap: (recap) => send('/recaps', 'POST', recap),
  renameRecap: (id, title) => send(recapPath(id), 'PUT', { title }),
  deleteRecap: (id) => send(recapPath(id), 'DELETE'),

  profile: (username, options) => request(githubUserPath(username), options),
  contributions: (username, year, options) => request(
    githubUserPath(username) + '/contributions?year=' + encodeURIComponent(year),
    options,
  ),
  languages: (username, options) => request(githubUserPath(username) + '/languages', options),

  matches: (username, options) => request(
    '/internships/matches/' + encodeURIComponent(username),
    options,
  ),
  bookmarks: () => request('/internship-bookmarks'),
  removeInternship: (id) => send('/internship-bookmarks/' + encodeURIComponent(id), 'DELETE'),
  saveInternship: (id) => send(
    '/internship-bookmarks/' + encodeURIComponent(id),
    'PUT',
  ),
}