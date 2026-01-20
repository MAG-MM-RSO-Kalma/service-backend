"use strict";
import { Model, DataTypes } from "sequelize";
import sequelize from "../db.js";

class ImageJob extends Model {
  /**
   * Helper method for defining associations.
   * This method is not a part of Sequelize lifecycle.
   * The `models/index` file will call this method automatically.
   */
  static associate(models) {
    // define association here
  }
}
ImageJob.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
      allowNull: false,
    },
    userId: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    filename: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    mimetype: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    prompt: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    completed: {
      type: DataTypes.BOOLEAN,
      default: false,
    },
    resized: {
      type: DataTypes.BOOLEAN,
      default: false,
    },
  },
  {
    sequelize,
    modelName: "ImageJob",
    tableName: "image_jobs",
    timestamps: true, // Adds createdAt/updatedAt
    indexes: [
      {
        fields: ["userId"],
      },
    ],
  }
);
export default ImageJob;
