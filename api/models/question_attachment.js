'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class question_attachment extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  question_attachment.init({
    question_id: DataTypes.INTEGER,
    filename: DataTypes.STRING,
    type: DataTypes.STRING,
    size: DataTypes.INTEGER,
    owner_id: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'question_attachment',
    tableName: 'question_attachments'

  });
  return question_attachment;
};