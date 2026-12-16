// seed.js — generates demo user data for the lab. Kept separate from
// server.js so the schema/route logic doesn't get cluttered by data.

const FIRST_NAMES = [
    "Alice", "Abdul", "Diane", "Eric", "Grace", "Patrick", "Sophie", "Marcus",
    "Linda", "Samuel", "Chantal", "David", "Jeanne", "Claude", "Aline",
    "Emmanuel", "Beatrice", "Vincent", "Solange", "Jean", "Yvonne", "Olivier",
    "Immaculee", "Theogene", "Francoise", "Desire", "Claudine", "Fabrice",
    "Josiane", "Innocent", "Alphonsine", "Celestin", "Uwase", "Kevin",
    "Mediatrice", "Bosco", "Pacifique", "Aimee", "Gilbert", "Nadia"
]

const LAST_NAMES = [
    "Uwimana", "Hakizimana", "Nkurunziza", "Mukamana", "Hategekimana",
    "Ishimwe", "Niyonsenga", "Umuhoza", "Bizimungu", "Kabera",
    "Twagirayezu", "Mutesi", "Rukundo", "Nyiramana", "Nshimiyimana",
    "Iradukunda", "Habimana", "Mukeshimana", "Gasana", "Uwineza",
    "Byiringiro", "Mukandayisenga", "Ntirenganya", "Mukankusi", "Rwema",
    "Nizeyimana", "Mukantwari", "Sibomana", "Dusabimana", "Karenzi"
]

function pad(n, len) {
    return String(n).padStart(len, '0')
}

function randomDate(startYear, endYear) {
    const year = startYear + Math.floor(Math.random() * (endYear - startYear))
    const month = pad(1 + Math.floor(Math.random() * 12), 2)
    const day = pad(1 + Math.floor(Math.random() * 28), 2)
    return `${year}-${month}-${day}`
}

function randomBalance() {
    return Math.floor(Math.random() * 500000) + 500
}

// Generates `count` users. Each gets a unique username (first name + index
// when names repeat) and a unique, deterministic 16-digit national ID based
// on its index, so no collisions regardless of count.
export function generateUsers(count) {
    const used = new Set()
    const users = []

    for (let i = 0; i < count; i++) {
        const first = FIRST_NAMES[i % FIRST_NAMES.length]
        const last = LAST_NAMES[Math.floor(i / FIRST_NAMES.length) % LAST_NAMES.length] || LAST_NAMES[i % LAST_NAMES.length]
        const fullName = `${first} ${last}`

        let username = first.toLowerCase()
        if (used.has(username)) username = `${username}${i}`
        used.add(username)

        const dob = randomDate(1970, 2006)
        const nationalId = `1${dob.slice(0, 4)}${pad(i, 11)}`
        const password = `${username}${100 + i}`
        const balance = randomBalance()

        users.push([username, fullName, dob, nationalId, password, balance])
    }

    return users
}