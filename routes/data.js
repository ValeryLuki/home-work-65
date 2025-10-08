const express = require('express');
const { ObjectId } = require('mongodb');
const router = express.Router();


function getUsersCollection(req) {
  const db = req.app.locals.db;
  if (!db) throw new Error('Database not initialized');
  return db.collection('users');
}


router.get('/users', async (req, res) => {
  try {
    const col = getUsersCollection(req);
    const projection = req.query.fields ? JSON.parse(req.query.fields) : {};
    const users = await col.find({}, { projection }).toArray();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.post('/users', async (req, res) => {
  try {
    const col = getUsersCollection(req);
    const body = req.body;

    if (!body) return res.status(400).json({ error: 'Body required' });

    if (Array.isArray(body)) {
      const result = await col.insertMany(body);
      res.status(201).json({
        acknowledged: result.acknowledged,
        insertedCount: result.insertedCount,
      });
    } else {
      const result = await col.insertOne(body);
      res.status(201).json({
        acknowledged: result.acknowledged,
        insertedId: result.insertedId,
      });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.patch('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) return res.status(400).json({ error: 'Invalid ID' });

    const col = getUsersCollection(req);
    const result = await col.updateOne({ _id: new ObjectId(id) }, { $set: req.body });
    res.json({
      acknowledged: true,
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.put('/users', async (req, res) => {
  try {
    const { filter, update } = req.body;
    if (!filter || !update)
      return res.status(400).json({ error: 'Both filter and update required' });

    const col = getUsersCollection(req);
    const result = await col.updateMany(filter, { $set: update });
    res.json({
      acknowledged: true,
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.put('/users/replace/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) return res.status(400).json({ error: 'Invalid ID' });

    const col = getUsersCollection(req);
    const result = await col.replaceOne({ _id: new ObjectId(id) }, req.body);
    res.json({
      acknowledged: true,
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});




function getUsersCollection(req) {
  const db = req.app.locals.db;
  if (!db) throw new Error('Database not initialized');
  return db.collection('users');
}


function buildFilter(req) {

  if (req.body && typeof req.body === 'object' && Object.prototype.hasOwnProperty.call(req.body, 'filter')) {
    return { filter: req.body.filter, force: !!req.body.force };
  }


  if (req.query && req.query.filter) {
    try {
      const parsed = JSON.parse(req.query.filter);
      return { filter: parsed, force: req.query.force === 'true' };
    } catch (e) {
      throw new Error('Invalid JSON in query param "filter"');
    }
  }

  
  if (req.body && Array.isArray(req.body.ids) && req.body.ids.length) {
    const ids = req.body.ids.map(id => {
      if (!ObjectId.isValid(id)) throw new Error(`Invalid ObjectId in ids: ${id}`);
      return new ObjectId(id);
    });
    return { filter: { _id: { $in: ids } }, force: !!req.body.force };
  }

 
  return { filter: null, force: false };
}


router.delete('/users', async (req, res) => {
  try {
    console.log('DELETE /users called. body=', req.body, ' query=', req.query);
    const col = getUsersCollection(req);

    const { filter, force } = buildFilter(req);

    if (!filter) {
      return res.status(400).json({
        error:
          'Filter required. Send JSON body { "filter": {...} } OR use query param ?filter=<encoded JSON> OR send { "ids": ["id1","id2"] }. ' +
          'To delete all documents send { "filter": {}, "force": true }.'
      });
    }

    
    const isEmptyFilter = Object.keys(filter).length === 0 && filter.constructor === Object;
    if (isEmptyFilter && !force) {
      return res.status(400).json({
        error:
          'Empty filter would delete all documents. To confirm full delete set "force": true in body or ?force=true in query.'
      });
    }

    const result = await col.deleteMany(filter);
    return res.json({ acknowledged: true, deletedCount: result.deletedCount });
  } catch (err) {
    console.error('DELETE /users error:', err);
    return res.status(500).json({ error: err.message });
  }
});


router.post('/users/delete', async (req, res) => {
  try {
    console.log('POST /users/delete called. body=', req.body, ' query=', req.query);
    const col = getUsersCollection(req);

    const { filter, force } = buildFilter(req);

    if (!filter) {
      return res.status(400).json({
        error:
          'Filter required in body. Use { "filter": {...} } OR { "ids": ["id1","id2"] }. To delete all: { "filter": {}, "force": true }.'
      });
    }

    const isEmptyFilter = Object.keys(filter).length === 0 && filter.constructor === Object;
    if (isEmptyFilter && !force) {
      return res.status(400).json({ error: 'Empty filter would delete all. Add "force": true to confirm.' });
    }

    const result = await col.deleteMany(filter);
    return res.json({ acknowledged: true, deletedCount: result.deletedCount });
  } catch (err) {
    console.error('POST /users/delete error:', err);
    return res.status(500).json({ error: err.message });
  }
});


module.exports = router;
