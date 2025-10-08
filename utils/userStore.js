const { Low } = require('lowdb')
const { JSONFile } = require('lowdb/node')
const { join } = require('path')

const file = join(__dirname, '../data/db.json')
const adapter = new JSONFile(file)
const db = new Low(adapter, { users: [] })

async function initDB() {
  await db.read()
  db.data ||= { users: [] }
  await db.write()
}

async function createUser(user) {
  await initDB()
  user.id = user.id || Date.now().toString()
  db.data.users.push(user)
  await db.write()
  return user
}

async function findByEmail(email) {
  await initDB()
  return db.data.users.find(u => u.email === email)
}

async function findById(id) {
  await initDB()
  return db.data.users.find(u => u.id === id)
}


module.exports = { createUser, findByEmail, findById }
