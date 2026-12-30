const { demoUserIds, demoProjectIds, collections } = require('./data');

const models = Object.fromEntries(
  Object.keys(collections).map((name) => [name, require(`../models/${name}`)])
);
const Application = require('../models/Application');

const ids = (name) => collections[name].map((doc) => doc._id);

/**
 * Puts the sample data in place and removes what others left on the demo accounts.
 * Touches only the fixed demo ids and documents attached to them.
 */
module.exports = async function seedDemo() {
  for (const [name, docs] of Object.entries(collections)) {
    for (const { _id, createdAt = new Date(), ...fields } of docs) {
      await models[name].updateOne(
        { _id },
        { $set: fields, $setOnInsert: { createdAt, updatedAt: createdAt } },
        { upsert: true, runValidators: true, timestamps: false }
      );
    }
  }

  const logins = Object.values(demoUserIds);
  const others = (name, filter) => models[name].deleteMany({ ...filter, _id: { $nin: ids(name) } });

  await Promise.all([
    others('Message', { $or: [{ sender: { $in: logins } }, { recipient: { $in: logins } }] }),
    others('Connection', { $or: [{ from: { $in: logins } }, { to: { $in: logins } }] }),
    others('Notification', { recipient: { $in: logins } }),
    others('Comment', { project: { $in: demoProjectIds } }),
    others('PulseReply', { post: { $in: ids('PulsePost') } }),
    Application.deleteMany({ project: { $in: demoProjectIds } }),
  ]);
};
