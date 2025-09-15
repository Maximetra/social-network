const UserModel = require("../models/user.model");
const ObjectID = require("mongoose").Types.ObjectId;

module.exports.getAllUsers = async (_, res) => {
  const users = await UserModel.find().select("-password");
  res.status(200).json(users);
};

module.exports.userInfo = (req, res) => {
  if (!ObjectID.isValid(req.params.id))
    return res.status(400).send("ID unknown : " + req.params.id);

  UserModel.findById(req.params.id).select("-password")
    .then(data => res.send(data))
    .catch(err => console.log("ID unknown : " + err))
  ;
};

module.exports.updateUser = async (req, res) => {
  if (!ObjectID.isValid(req.params.id))
    return res.status(400).send("ID unknown : " + req.params.id);

  try {
    await UserModel.findOneAndUpdate(
      { _id: req.params.id },
      {
        $set: {
          bio: req.body.bio,
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    )
      .then(data => res.send(data))
      .catch(err => res.status(500).send({ message: err }))
    ;
  } catch (err) {
    return res.status(500).json({ message: err });
  }
};

module.exports.deleteUser = async (req, res) => {
  if (!ObjectID.isValid(req.params.id))
    return res.status(400).send("ID unknown : " + req.params.id);

  try {
    await UserModel.deleteOne({ _id: req.params.id }).exec();
    res.status(200).json({ message: "Successfully deleted. " });
  } catch (err) {
    return res.status(500).json({ message: err });
  }
};

module.exports.follow = async (req, res) => {
  if (!ObjectID.isValid(req.params.id)) return res.status(400).send("ID unknown : " + req.params.id);

  if (!ObjectID.isValid(req.body.idToFollow)) return res.status(400).send("id to follow unknown : " + req.body.idToFollow);

  try {
    // add to the follower list
    await UserModel.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { following: req.body.idToFollow } },
      { new: true, upsert: true }
    )
      .then(data => res.status(201).json(data))
      .catch(err => res.status(400).json(err))
    ;
    // add to following list
    await UserModel.findByIdAndUpdate(
      req.body.idToFollow,
      { $addToSet: { followers: req.params.id } },
      { new: true, upsert: true }
    )
      // .then(data => res.status(201).json(data))
      .catch(err => res.status(400).json(err))
    ;
  } catch (err) {    
    return res.status(500).json({ message: err });
  }
};

module.exports.unfollow = async (req, res) => {
  if (!ObjectID.isValid(req.params.id)) return res.status(400).send("ID unknown : " + req.params.id);

  if (!ObjectID.isValid(req.body.idToUnfollow)) return res.status(400).send("id to unfollow unknown : " + req.body.idToUnfollow);

  
  try {
    await UserModel.findByIdAndUpdate(
      req.params.id,
      { $pull: { following: req.body.idToUnfollow } },
      { new: true, upsert: true }
    )
      .then(data => res.status(201).json(data))
      .catch(err => res.status(400).json(err))
    ;
    // remove to following list
    await UserModel.findByIdAndUpdate(
      req.body.idToUnfollow,
      { $pull: { followers: req.params.id } },
      { new: true, upsert: true }
    )
      // .then(data => res.status(201).json(data))
      .catch(err => console.log(err) )
  } catch (err) {
    return res.status(500).json({ message: err });
  }
};
