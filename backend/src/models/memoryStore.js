const { v4: uuidv4 } = require('uuid');

class MemoryCollection {
  constructor(name) {
    this.name = name;
    this.documents = new Map();
  }

  _clone(doc) {
    if (!doc) return null;
    return JSON.parse(JSON.stringify(doc));
  }

  _matchesQuery(doc, query) {
    if (!query || Object.keys(query).length === 0) return true;
    for (const [key, value] of Object.entries(query)) {
      if (key === '$or' && Array.isArray(value)) {
        const matchesAny = value.some(subQuery => this._matchesQuery(doc, subQuery));
        if (!matchesAny) return false;
        continue;
      }
      if (key === '$and' && Array.isArray(value)) {
        const matchesAll = value.every(subQuery => this._matchesQuery(doc, subQuery));
        if (!matchesAll) return false;
        continue;
      }
      if (value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof RegExp)) {
        if (value.$in && Array.isArray(value.$in)) {
          if (!value.$in.includes(doc[key])) return false;
          continue;
        }
        if (value.$ne !== undefined) {
          if (doc[key] === value.$ne) return false;
          continue;
        }
        if (value.$regex) {
          const re = new RegExp(value.$regex, value.$options || 'i');
          if (!re.test(String(doc[key] || ''))) return false;
          continue;
        }
      }
      if (value instanceof RegExp) {
        if (!value.test(String(doc[key] || ''))) return false;
        continue;
      }
      if (doc[key] !== value && String(doc[key]) !== String(value)) {
        return false;
      }
    }
    return true;
  }

  async create(data) {
    const id = data._id || uuidv4();
    const now = new Date();
    const doc = {
      ...this._clone(data),
      _id: id,
      id: id,
      createdAt: data.createdAt || now,
      updatedAt: data.updatedAt || now,
    };
    this.documents.set(id, doc);
    return this._clone(doc);
  }

  async insertMany(items) {
    const created = [];
    for (const item of items) {
      created.push(await this.create(item));
    }
    return created;
  }

  async find(query = {}, projection = null, options = {}) {
    let results = [];
    for (const doc of this.documents.values()) {
      if (this._matchesQuery(doc, query)) {
        results.push(this._clone(doc));
      }
    }
    if (options.sort) {
      const [field, order] = Object.entries(options.sort)[0] || ['createdAt', -1];
      const dir = order === -1 || order === 'desc' ? -1 : 1;
      results.sort((a, b) => {
        const valA = a[field] || 0;
        const valB = b[field] || 0;
        return valA > valB ? dir : valA < valB ? -dir : 0;
      });
    }
    if (options.skip) {
      results = results.slice(options.skip);
    }
    if (options.limit) {
      results = results.slice(0, options.limit);
    }
    return results;
  }

  async findOne(query = {}) {
    for (const doc of this.documents.values()) {
      if (this._matchesQuery(doc, query)) {
        return this._clone(doc);
      }
    }
    return null;
  }

  async findById(id) {
    if (!id) return null;
    const doc = this.documents.get(String(id));
    return doc ? this._clone(doc) : null;
  }

  async findByIdAndUpdate(id, updateData, options = {}) {
    if (!id) return null;
    const existing = this.documents.get(String(id));
    if (!existing) {
      if (options.upsert) {
        return this.create({ ...updateData, _id: id });
      }
      return null;
    }
    const update = updateData.$set ? { ...updateData.$set } : { ...updateData };
    const updated = {
      ...existing,
      ...update,
      updatedAt: new Date(),
    };
    this.documents.set(String(id), updated);
    return this._clone(updated);
  }

  async findOneAndUpdate(query, updateData, options = {}) {
    const existing = await this.findOne(query);
    if (!existing) {
      if (options.upsert) {
        return this.create({ ...query, ...updateData });
      }
      return null;
    }
    return this.findByIdAndUpdate(existing._id, updateData, options);
  }

  async findByIdAndDelete(id) {
    if (!id) return null;
    const existing = this.documents.get(String(id));
    if (!existing) return null;
    this.documents.delete(String(id));
    return this._clone(existing);
  }

  async deleteMany(query = {}) {
    let deletedCount = 0;
    for (const [id, doc] of this.documents.entries()) {
      if (this._matchesQuery(doc, query)) {
        this.documents.delete(id);
        deletedCount++;
      }
    }
    return { deletedCount };
  }

  async countDocuments(query = {}) {
    let count = 0;
    for (const doc of this.documents.values()) {
      if (this._matchesQuery(doc, query)) {
        count++;
      }
    }
    return count;
  }
}

class MemoryStore {
  constructor() {
    this.collections = {
      users: new MemoryCollection('users'),
      workflows: new MemoryCollection('workflows'),
      executions: new MemoryCollection('executions'),
      executionLogs: new MemoryCollection('executionLogs'),
      integrations: new MemoryCollection('integrations'),
      notifications: new MemoryCollection('notifications'),
      agentMemories: new MemoryCollection('agentMemories'),
    };
  }

  getCollection(name) {
    if (!this.collections[name]) {
      this.collections[name] = new MemoryCollection(name);
    }
    return this.collections[name];
  }

  clearAll() {
    for (const coll of Object.values(this.collections)) {
      coll.documents.clear();
    }
  }
}

const memoryStore = new MemoryStore();
module.exports = memoryStore;
