import mysql from "mysql2/promise"
import express from "express"
import session from "express-session"
import { exec } from "child_process"
import { generateUsers } from "./seed.js"

const app = express()
app.use(express.json())

app.use(session({
    secret: process.env.SESSION_SECRET || "lab-only-secret",
    resave: false,
    saveUninitialized: false
}))

const PORT = process.env.PORT || 3001
const BANK_CODE = "4502"

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,    
    user: process.env.DB_USER || 'bank',
    password: process.env.DB_PASSWORD || 'bank',
    database: process.env.DB_NAME || 'bank',
    connectionLimit: 20,
    allowPublicKeyRetrieval: true
})

const sleep = (ms )=> new Promise((r) => setTimeout(r, ms))
const requireUser = (req, res, next) => req.session.userId? next() : res.status(401).json({error: "Login Required"})
const requireAdmin = ( req, res, next ) => req.session.adminId? next() : res.status(403).json({error: "Not authorized"})
const toAccountNumber = (accountId) => BANK_CODE + String(accountId).padStart(7,'0')

async function waitForDB () {
    for( let i = 0; i < 30; i ++){
        try {
            await pool.query("SELECT 1");
            console.log("DB connection established")
            return
        } catch (error) {
            console.log("Waiting for DB...", error.code)
            await sleep(1000)
        }
    }
    throw new Error("Could not connect to the database after 30 attempts: ")
}

async function initSchema(){
    await pool.query(`
        CREATE TABLE IF NOT EXISTS users(
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        full_name VARCHAR( 100) NOT NULL,
        date_of_birth DATE NOT NULL,
        national_id VARCHAR(16) UNIQUE NOT NULL,
        password VARCHAR(100) NOT NULL
        ) ENGINE=InnoDB
        `);

    await pool.query(`
        CREATE TABLE IF NOT EXISTS accounts(
        id INT AUTO_INCREMENT PRIMARY KEY,
        owner_ID INT NOT NULL,
        account_number VARCHAR(11) UNIQUE,
        balance INT NOT NULL,
        FOREIGN KEY (owner_ID) REFERENCES users(id)
        ) ENGINE=InnoDB
         `);

    await pool.query(`
        CREATE TABLE IF NOT EXISTS admins(
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL, 
        password VARCHAR(150) NOT NULL,
        failed_attempts INT NOT NULL DEFAULT 0,
        locked TINYINT NOT NULL DEFAULT 0
        ) ENGINE=InnoDB
        `)    
    
    await pool.query(`
        CREATE TABLE IF NOT EXISTS transactions(
        id INT AUTO_INCREMENT PRIMARY KEY,
        from_account INT NOT NULL,
        to_account INT,
        to_account_number VARCHAR(11),
        amount INT NOT NULL,
        note VARCHAR(200),
        status ENUM('success','fail') NOT NULL DEFAULT 'success',
        fail_reason VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (from_account) REFERENCES accounts(id),
        FOREIGN KEY (to_account) REFERENCES accounts(id)
        ) ENGINE=InnoDB
        `)

    const [[{ nOfUsers }]] = await pool.query("SELECT COUNT(*) AS nOfUsers FROM users")
    if (nOfUsers === 0 ) {
        const FIXED_TEST_USERS = [
            ["boggy",   "Boggy Uwimana",      "1990-04-12", "1199080000000001", "boggy",   100000],
            ["bob",     "Bob Niyonsenga",     "1992-07-30", "1199280000000002", "bob123",       5000],
            ["carol",   "Carol Mukamana",     "1988-02-18", "1198880000000003", "carol123",  2370000],
            ["dave",    "Dave Hakizimana",    "1995-11-05", "1199580000000004", "dave123",      1000],
            ["erin",    "Erin Ishimwe",       "1997-09-22", "1199780000000005", "erin123",     45000],
        ]

    const seed = [...FIXED_TEST_USERS, ...generateUsers(95)]

    for (const [username, fullName, dob, nationalId, password, balance] of seed){
        const [dbResponse] = await pool.query(
            "INSERT INTO users (username, full_name, date_of_birth, national_id, password) VALUES (?,?,?,?,?)",
            [username, fullName, dob, nationalId, password]
        )
        const [accountRespose] = await pool.query(
            "INSERT INTO accounts (owner_ID, balance) VALUES (?, ?)", [dbResponse.insertId, balance]
        )
        await pool.query(
            "UPDATE accounts SET account_number = ? WHERE id = ?", [toAccountNumber(accountRespose.insertId), accountRespose.insertId]
            )
    }
    console.log(`Seeded demo initiated.\nInserted ${seed.length} users (5 fixed test accounts + ${seed.length - 5} generated)`)

    } 

    const [[{ admin }]] = await pool.query("SELECT COUNT(*) AS admin FROM admins")
    if(admin === 0){
        await pool.query("INSERT INTO admins (username, email, password) VALUES (?,?,?)", ["kar3nzi", "g.karenzi@securbank.se", "g3nius_pa55 c001"])
        console.log("Seeded admin initialized")
    }
}

app.get("/api/health", (req, res) => {
    res.json({status: "ok"})
})

app.get('/api/admin/me', requireAdmin, (req, res) => {
    res.json({ ok: true })
})

//see users (testing)
app.get('/api/users', requireAdmin, async (req, res) => {
    const [users] = await pool.query(`
        SELECT u.id, u.full_name AS fullName, u.date_of_birth AS dateOfBirth,
               a.account_number AS accountNumber
        FROM users u
        JOIN accounts a ON a.owner_ID = u.id
        ORDER BY a.account_number
    `)
    return res.status(200).json(users)
})

//create user and account
app.post('/api/accounts', async (req, res) => {
    const { username, fullName, dateOfBirth, nationalId, password } = req.body
    if (!username || !fullName || !dateOfBirth || !nationalId || !password) {
        return res.status(400).json({ error: "Username, full name, date of birth, national ID, and password required" })
    }
    if (!/^\d{16}$/.test(nationalId)) {
        return res.status(400).json({ error: "National ID must be 16 digits" })
    }

    const [exists] = await pool.query("SELECT id FROM users WHERE username = ? OR national_id = ?", [username, nationalId])
    if (exists.length > 0) {
        return res.status(409).json({ error: "Username or national ID already registered" })
    }

    const [newUser] = await pool.query(
        `INSERT INTO users(username, full_name, date_of_birth, national_id, password) VALUES (?,?,?,?,?)`,
        [username, fullName, dateOfBirth, nationalId, password]
    )
    const [newAccount] = await pool.query(`INSERT INTO accounts(owner_ID, balance) VALUES (?, 0)`, [newUser.insertId])
    const accountNumber = toAccountNumber(newAccount.insertId)
    await pool.query("UPDATE accounts SET account_number = ? WHERE id = ?", [accountNumber, newAccount.insertId])

    return res.status(201).json({ userId: newUser.insertId, accountId: newAccount.insertId, accountNumber, balance: 0 })
})

//balance check
app.get('/api/user/balance', requireUser, async (req, res) => {
    const [rows] = await pool.query(`
        SELECT a.balance, a.account_number AS accountNumber, u.full_name AS fullName
        FROM accounts a
        JOIN users u ON u.id = a.owner_ID
        WHERE a.id = ?
        `, [req.session.accountId])
    res.json(rows[0])
})

//logout
app.post('/api/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ error: "Could not log out" })
        }
        res.clearCookie('connect.sid') // default express-session cookie name
        res.json({ ok: true })
    })
})

//server admin ping
app.post("/api/admin/ping", requireAdmin, (req, res)=> {
    const {target} = req.body
    if(!target){
        return res.status(400).json({error: "No target provided"})
    }

    const cmd = `ping -c 3 ${target}`;
    exec(cmd, (err, stdout, stderr) => {
        if(err && !stdout){
            return res.status(200).json({error: stderr || err.message})
        }
        res.json({output: stdout.replaceAll('\r', '')})
    })
})

// login
app.post("/api/login", async (req, res) => {
    const { identifier, password } = req.body
    if(!identifier || !password){
        return res.status(401).json({error: "Username/email and Password required"})
    }

    const [foundUser ] = await pool.query(
        'SELECT u.id AS userId, a.id AS accountId FROM users u ' + 
        'JOIN accounts a ON a.owner_id = u.id ' + 
        'WHERE u.username = ?',
        [identifier]
    )

    if (foundUser.length > 0 ){
        const user = foundUser[0]
        const [rows] = await pool.query(`
            SELECT u.id FROM users u WHERE u.id = ${user.userId} AND u.password = '${password}'
            `)
        if(rows.length === 0) return res.status(401).json({error: "Invalid Credentials"})
        
        req.session.accountId = user.accountId
        req.session.userId = user.userId
        return res.json({role: "user", userId: user.userId, accountId: user.accountId})
    }


    const [foundAdmin]  = await pool.query(`
        SELECT id, locked FROM admins WHERE username = ? OR email = ?`,
         [identifier, identifier])

    if (foundAdmin.length === 0 ){
        return res.status(401).json({error: "Invalid Credentials"})
    }

    const admin = foundAdmin[0]
    if(admin.locked){
        return res.status(423).json({error: "Account locked"})
    }

    const [rows] = await pool.query(`
        SELECT id FROM admins WHERE id= ${admin.id} AND password = '${password}'
        `)
    if (rows.length === 0) {
        return res.status(401).json({error: "Invalid Credentials"})
    }
    req.session.adminId = admin.id
    res.json({role: "admin"})
})

//transactions endpoint
app.get('/api/transactions', requireUser, async (req, res) => {
    const accountId = req.session.accountId
    const [rows] = await pool.query(
        `SELECT t.id, t.amount, t.note, t.status, t.fail_reason, t.created_at,
                fa.account_number AS from_account_number,
                COALESCE(ta.account_number, t.to_account_number) AS to_account_number,
                CASE WHEN t.from_account = ? THEN 'sent' ELSE 'received' END AS direction
         FROM transactions t
         JOIN accounts fa ON fa.id = t.from_account
         LEFT JOIN accounts ta ON ta.id = t.to_account
         WHERE t.from_account = ? OR t.to_account = ?
         ORDER BY t.created_at DESC
         LIMIT 10`,
        [accountId, accountId, accountId]
    )
    res.json({ transactions: rows })
})

//transfer endpoint
app.post('/api/transfer', requireUser, async (req, res) => {
    const { toAccountNumber, amount, note } = req.body
    const amt = Number(amount)
    const fromId = req.session.accountId

    if (!toAccountNumber || !Number.isInteger(amt) || amt <= 0) {
        return res.status(400).json({ error: "Valid recipient account number and amount required" })
    }

    const [toRows] = await pool.query(
        "SELECT id FROM accounts WHERE account_number = ?", [toAccountNumber]
    )

    if (toRows.length === 0) {
        await pool.query(
            "INSERT INTO transactions (from_account, to_account, to_account_number, amount, note, status, fail_reason) VALUES (?, NULL, ?, ?, ?, 'fail', ?)",
            [fromId, toAccountNumber, amt, note || null, "recipient not found"]
        )
        return res.status(404).json({ error: "Recipient account not found" })
    }
    const toId = toRows[0].id

    if (toId === fromId) {
        return res.status(400).json({ error: "Cannot transfer to your own account" })
    }

    const [fromRows] = await pool.query("SELECT balance FROM accounts WHERE id = ?", [fromId])

    if (fromRows[0].balance < amt) {
        await pool.query(
            "INSERT INTO transactions (from_account, to_account, to_account_number, amount, note, status, fail_reason) VALUES (?, ?, ?, ?, ?, 'fail', ?)",
            [fromId, toId, toAccountNumber, amt, note || null, "insufficient funds"]
        )
        return res.status(400).json({ error: "Insufficient funds" })
    }

    await pool.query("UPDATE accounts SET balance = balance - ? WHERE id = ?", [amt, fromId])
    await pool.query("UPDATE accounts SET balance = balance + ? WHERE id = ?", [amt, toId])
    await pool.query(
        "INSERT INTO transactions (from_account, to_account, to_account_number, amount, note, status) VALUES (?, ?, ?, ?, ?, 'success')",
        [fromId, toId, toAccountNumber, amt, note || null]
    )

    res.json({ ok: true })
})

//admin stats
app.get('/api/admin/stats', requireAdmin, async (req, res) => {
    const [[{ totalAccounts }]] = await pool.query("SELECT COUNT(*) AS totalAccounts FROM accounts")
    const [[{ completed }]] = await pool.query("SELECT COUNT(*) AS completed FROM transactions WHERE status = 'success'")
    const [[{ failed }]] = await pool.query("SELECT COUNT(*) AS failed FROM transactions WHERE status = 'fail'")
    res.json({ totalAccounts, completedTransactions: completed, failedTransactions: failed })
})

app.get('/api/admin/transactions', requireAdmin, async (req, res) => {
    const [rows] = await pool.query(`
        SELECT t.id, t.amount, t.note, t.status, t.fail_reason, t.created_at,
               fa.account_number AS fromAccountNumber,
               COALESCE(ta.account_number, t.to_account_number) AS toAccountNumber
        FROM transactions t
        JOIN accounts fa ON fa.id = t.from_account
        LEFT JOIN accounts ta ON ta.id = t.to_account
        ORDER BY t.created_at DESC
        LIMIT 50
    `)
    res.json({ transactions: rows })
})

async function start_backend (){
    await waitForDB()
    await initSchema()
    app.listen(PORT, () => {
        console.log("Server listening on port 3001")
    })
}

await start_backend()