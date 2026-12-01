import auth from './auth'
import teams from './teams'
import categories from './categories'
import patients from './patients'
import users from './users'
import appointments from './appointments'
import wards from './wards'
import wardRound from './ward-round'
import admissions from './admissions'
import nursing from './nursing'
import consultations from './consultations'
import laboratories from './laboratories'
import prescriptions from './prescriptions'
import billings from './billings'

const v1 = {
    auth: Object.assign(auth, auth),
    teams: Object.assign(teams, teams),
    categories: Object.assign(categories, categories),
    patients: Object.assign(patients, patients),
    users: Object.assign(users, users),
    appointments: Object.assign(appointments, appointments),
    wards: Object.assign(wards, wards),
    wardRound: Object.assign(wardRound, wardRound),
    admissions: Object.assign(admissions, admissions),
    nursing: Object.assign(nursing, nursing),
    consultations: Object.assign(consultations, consultations),
    laboratories: Object.assign(laboratories, laboratories),
    prescriptions: Object.assign(prescriptions, prescriptions),
    billings: Object.assign(billings, billings),
}

export default v1