'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class message_attachments extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.messages,{foreignKey:'message_id'})
    }
  }
  message_attachments.init({
    name: DataTypes.STRING,
    location: DataTypes.STRING,
    type: DataTypes.STRING,
    size: DataTypes.INTEGER,
    message_id: DataTypes.INTEGER,
    conversation_id:DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'message_attachments',
    tableName: "message_attachments"

  });
  return message_attachments;
};