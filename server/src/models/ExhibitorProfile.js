import mongoose from 'mongoose'

const { Schema } = mongoose

const exhibitorProfileSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    companyName: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    categories: { type: [String], default: [] },
    website: { type: String, default: '' },
    contactEmail: { type: String, default: '' },
    logoUrl: { type: String, default: '' },
    documents: {
      type: [
        {
          name: { type: String, required: true },
          url: { type: String, required: true },
          uploadedAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
  },
  { timestamps: true },
)

export default mongoose.model('ExhibitorProfile', exhibitorProfileSchema)
