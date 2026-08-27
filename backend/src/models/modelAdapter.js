const mongoose = require('mongoose');
const memoryStore = require('./memoryStore');
const { getDBStatus } = require('../config/db');

function createModel(name, schemaDefinition, collectionName) {
  let mongooseModel = null;
  try {
    if (mongoose.models[name]) {
      mongooseModel = mongoose.models[name];
    } else {
      const schema = new mongoose.Schema(schemaDefinition, {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
      });
      mongooseModel = mongoose.model(name, schema, collectionName);
    }
  } catch (e) {
    // If mongoose fails to register
  }

  const memoryCollection = memoryStore.getCollection(collectionName || name.toLowerCase() + 's');

  return {
    async create(data) {
      const status = getDBStatus();
      if (status.isMongoConnected && mongooseModel) {
        try {
          const doc = await mongooseModel.create(data);
          return doc.toObject();
        } catch (err) {
          console.warn(`[Model ${name}] Mongo create failed, falling back to memory store:`, err.message);
        }
      }
      return memoryCollection.create(data);
    },

    async insertMany(items) {
      const status = getDBStatus();
      if (status.isMongoConnected && mongooseModel) {
        try {
          const docs = await mongooseModel.insertMany(items);
          return docs.map(d => d.toObject());
        } catch (err) {
          console.warn(`[Model ${name}] Mongo insertMany fallback:`, err.message);
        }
      }
      return memoryCollection.insertMany(items);
    },

    async find(query = {}, projection = null, options = {}) {
      const status = getDBStatus();
      if (status.isMongoConnected && mongooseModel) {
        try {
          let q = mongooseModel.find(query, projection);
          if (options.sort) q = q.sort(options.sort);
          if (options.skip) q = q.skip(options.skip);
          if (options.limit) q = q.limit(options.limit);
          const docs = await q.lean();
          return docs;
        } catch (err) {
          console.warn(`[Model ${name}] Mongo find fallback:`, err.message);
        }
      }
      return memoryCollection.find(query, projection, options);
    },

    async findOne(query = {}, projection = null) {
      const status = getDBStatus();
      if (status.isMongoConnected && mongooseModel) {
        try {
          const doc = await mongooseModel.findOne(query, projection).lean();
          return doc;
        } catch (err) {
          console.warn(`[Model ${name}] Mongo findOne fallback:`, err.message);
        }
      }
      return memoryCollection.findOne(query);
    },

    async findById(id) {
      if (!id) return null;
      const status = getDBStatus();
      if (status.isMongoConnected && mongooseModel) {
        try {
          const doc = await mongooseModel.findById(id).lean();
          return doc;
        } catch (err) {
          console.warn(`[Model ${name}] Mongo findById fallback:`, err.message);
        }
      }
      return memoryCollection.findById(id);
    },

    async findByIdAndUpdate(id, updateData, options = { new: true }) {
      if (!id) return null;
      const status = getDBStatus();
      if (status.isMongoConnected && mongooseModel) {
        try {
          const doc = await mongooseModel.findByIdAndUpdate(id, updateData, options).lean();
          return doc;
        } catch (err) {
          console.warn(`[Model ${name}] Mongo findByIdAndUpdate fallback:`, err.message);
        }
      }
      return memoryCollection.findByIdAndUpdate(id, updateData, options);
    },

    async findOneAndUpdate(query, updateData, options = { new: true }) {
      const status = getDBStatus();
      if (status.isMongoConnected && mongooseModel) {
        try {
          const doc = await mongooseModel.findOneAndUpdate(query, updateData, options).lean();
          return doc;
        } catch (err) {
          console.warn(`[Model ${name}] Mongo findOneAndUpdate fallback:`, err.message);
        }
      }
      return memoryCollection.findOneAndUpdate(query, updateData, options);
    },

    async findByIdAndDelete(id) {
      if (!id) return null;
      const status = getDBStatus();
      if (status.isMongoConnected && mongooseModel) {
        try {
          const doc = await mongooseModel.findByIdAndDelete(id).lean();
          return doc;
        } catch (err) {
          console.warn(`[Model ${name}] Mongo findByIdAndDelete fallback:`, err.message);
        }
      }
      return memoryCollection.findByIdAndDelete(id);
    },

    async deleteMany(query = {}) {
      const status = getDBStatus();
      if (status.isMongoConnected && mongooseModel) {
        try {
          return await mongooseModel.deleteMany(query);
        } catch (err) {
          console.warn(`[Model ${name}] Mongo deleteMany fallback:`, err.message);
        }
      }
      return memoryCollection.deleteMany(query);
    },

    async countDocuments(query = {}) {
      const status = getDBStatus();
      if (status.isMongoConnected && mongooseModel) {
        try {
          return await mongooseModel.countDocuments(query);
        } catch (err) {
          console.warn(`[Model ${name}] Mongo countDocuments fallback:`, err.message);
        }
      }
      return memoryCollection.countDocuments(query);
    },

    getMongooseModel() {
      return mongooseModel;
    }
  };
}

module.exports = { createModel };
