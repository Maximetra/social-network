const postModel = require("../models/post.model");
const PostModel = require("../models/post.model");
const UserModel = require("../models/user.model");
const { uploadErrors } = require("../utils/errors.utils");
const ObjectID = require("mongoose").Types.ObjectId;
const fs = require("fs");

module.exports.readPost = (_, res) => {
  PostModel.find()
    .sort({ createdAt: -1 })
    .then(data => res.send(data))
    .catch(err => console.log("Error to get data : " + err))
  ;
};

module.exports.postInfo = (req, res) => {
  if (!ObjectID.isValid(req.params.id))
    return res.status(400).send("ID unknown : " + req.params.id);

  PostModel.findById(req.params.id).select()
    .then(data => res.send(data))
    .catch(err => console.log("ID unknown : " + err))
  ;
};

module.exports.createPost = async (req, res) => {
  let fileName

  if (req.file !== undefined && req.file !== null) {
    try {
      if (
        req.file.mimetype != "image/jpg" &&
        req.file.mimetype != "image/png" &&
        req.file.mimetype != "image/jpeg"
      )
        throw Error("invalid file");

      if (req.file.size > 500000) throw Error("max size");
    } catch (err) {
      const errors = uploadErrors(err);
      return res.status(201).json({ errors });
    }

    fileName = req.body.posterId + Date.now() + ".jpg";
    fs.writeFileSync(`${__dirname}/../client/public/uploads/posts/${fileName}`, req.file.buffer);
  }

  const newPost = new postModel({
    posterId: req.body.posterId,
    message: req.body.message,
    picture: req.file !== null && req.file !== undefined ? "./uploads/posts/" + fileName : "",
    video: req.body.video,
    likers: [],
    comments: [],
  });

  try {
    const post = await newPost.save();
    return res.status(201).json(post);
  } catch (err) {
    return res.status(400).send(err);
  }
};

module.exports.updatePost = (req, res) => {
  if (!ObjectID.isValid(req.params.id))
    return res.status(400).send("ID unknown : " + req.params.id);

  const updatedRecord = {
    message: req.body.message,
  };

  PostModel.findByIdAndUpdate(
    req.params.id,
    { $set: updatedRecord },
    { new: true }
  )
    .then(data => res.send(data))
    .catch(err => console.log("Update error : " + err))
  ;
};

module.exports.deletePost = (req, res) => {
  if (!ObjectID.isValid(req.params.id))
    return res.status(400).send("ID unknown : " + req.params.id);

  PostModel.deleteOne({ _id: req.params.id })
    .then(data => res.send(data))
    .catch(err => console.log("Delete error : " + err))
  ;
};

module.exports.likePost = async (req, res) => {
  if (!ObjectID.isValid(req.params.id))
    return res.status(400).send("ID unknown : " + req.params.id);

  try {
    await PostModel.findByIdAndUpdate(
      req.params.id,
      {
        $addToSet: { likers: req.body.id },
      },
      { new: true }
    )
      .catch(err => res.status(400).send(err))
    ;

    await UserModel.findByIdAndUpdate(
      req.body.id,
      {
        $addToSet: { likes: req.params.id },
      },
      { new: true }
    )
      .then(data => res.send(data))
      .catch(err => res.status(400).send(err))
    ;
  } catch (err) {
    return res.status(400).send(err);
  }
};

module.exports.unlikePost = async (req, res) => {
  if (!ObjectID.isValid(req.params.id))
    return res.status(400).send("ID unknown : " + req.params.id);

  try {
    await PostModel.findByIdAndUpdate(
      req.params.id,
      {
        $pull: { likers: req.body.id },
      },
      { new: true }
    )
      .catch(err => res.status(400).send(err))
    ;

    await UserModel.findByIdAndUpdate(
      req.body.id,
      {
        $pull: { likes: req.params.id },
      },
      { new: true }
    )
      .then(data => res.send(data))
      .catch(err => res.status(400).send(err))
    ;
  } catch (err) {
    return res.status(400).send(err);
  }
};

module.exports.commentPost = (req, res) => {
  if (!ObjectID.isValid(req.params.id))
    return res.status(400).send("ID unknown : " + req.params.id);

  try {
    return PostModel.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          comments: {
            commenterId: req.body.commenterId,
            commenterPseudo: req.body.commenterPseudo,
            text: req.body.text,
            timestamp: new Date().getTime(),
          },
        },
      },
      { new: true }
    )
      .then(data => res.send(data))
      .catch(err => res.status(400).send(err))
    ;
  } catch (err) {
    return res.status(400).send(err);
  }
};

module.exports.editCommentPost = (req, res) => {
  if (!ObjectID.isValid(req.params.id))
    return res.status(400).send("ID unknown : " + req.params.id);

  try {
    return PostModel.findById(req.params.id)
      .then(data => {
        const theComment = data.comments.find((comment) => comment.commenterId === req.body.commentId);
        
        if (!theComment) return res.status(404).send("Comment not found");

        theComment.text = req.body.text;

        return data.save()
          .then(data => res.status(200).send(data))
          .catch(err => res.status(500).send(err))
        ;
      })
    ;

      
    ;
  } catch (err) {
    return res.status(400).send(err);
  }
};

module.exports.deleteCommentPost = (req, res) => {
  if (!ObjectID.isValid(req.params.id))
    return res.status(400).send("ID unknown : " + req.params.id);

  try {
    return PostModel.findByIdAndUpdate(
      req.params.id,
      {
        $pull: {
          comments: {
            commenterId: req.body.commentId,
          },
        },
      },
      { new: true }
    )
      .then(data => res.send(data))
      .catch(err => res.status(400).send(err))
    ;
  } catch (err) {
    return res.status(400).send(err);
  }
};
