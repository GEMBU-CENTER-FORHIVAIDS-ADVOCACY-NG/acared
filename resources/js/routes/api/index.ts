import users from './users'
import categories from './categories'
import patients from './patients'
import v1 from './v1'

const api = {
    users: Object.assign(users, users),
    categories: Object.assign(categories, categories),
    patients: Object.assign(patients, patients),
    v1: Object.assign(v1, v1),
}

export default api