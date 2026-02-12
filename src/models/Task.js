// import mongoose from "mongoose";

// const taskSchema = new mongoose.Schema(
//   {
//     title: {
//       type: String,
//       required: true,
//     },

//     description: String,
//     dueDate: Date,

//     priority: {
//       type: String,
//       enum: ["Low", "Medium", "High"],
//     },

//     status: {
//       type: String,
//       default: "PENDING",
//     },

//     assignedTo: {
//       name: String,
//       email: String,
//       team: String,
//     },

//     assignedBy: {
//       name: String,
//       email: String,
//       team: String,
//       role: String,
//     },


//     attachments: [
//       {
//         name: String,
//         url: String,
//         type: String,
//       },
//     ],

    
//     comments: [
//       {
//         message: String,
//         number: Number,
//         user: {
//           username: String,
//           email: String,
//           role: String,
//         },
//         createdAt: {
//           type: Date,
//           default: Date.now,
//         },
//       },
//     ],
//   },
//   { timestamps: true }
// );

// export default mongoose.models.Task ||
//   mongoose.model("Task", taskSchema);


import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema({
  name: String,
  url: String,
  type: String,
});

const commentSchema = new mongoose.Schema(
  {
    message: String,
    number: Number,
    user: {
      username: String,
      email: String,
      role: String,
    },
  },
  { timestamps: true }
);

const taskSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    dueDate: Date,
    priority: String,

    status: {
      type: String,
      enum: ["PENDING", "IN_PROGRESS", "COMPLETED"],
      default: "PENDING",
    },

    submittedAt: {
      type: Date,
    },

    assignedTo: {
      name: String,
      email: String,
      team: String,
      role: String,
    },

    assignedBy: {
      name: String,
      email: String,
      team: String,
      role: String,
    },

    attachments: [attachmentSchema], //  FIX

    comments: [commentSchema],
  },
  { timestamps: true }
);

export default mongoose.models.Task ||
  mongoose.model("Task", taskSchema);
