'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class messages extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.users,{foreignKey:'sender_id'})
      this.belongsTo(models.conversations,{foreignKey:'conversation_id'})
      // this.belongsTo(models.users,{foreignKey:'receiver_id',as:'receiver',onDelete:"SET NULL"})
      this.hasMany(models.message_attachments,{foreignKey:'message_id'})
    }
  }
  messages.init({
    sender_id: DataTypes.INTEGER,
    type:DataTypes.STRING,
    file_url:DataTypes.TEXT,
    status: DataTypes.STRING,
    conversation_id: DataTypes.INTEGER,
    cipher_text: DataTypes.TEXT,
    iv: DataTypes.STRING,
    // sender_user_type: DataTypes.STRING,
    // receiver_id: DataTypes.INTEGER,
    // receiver_user_type: DataTypes.STRING,    
    // hasAttachment:DataTypes.BOOLEAN,
    // isRead: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'messages',
    tableName: "messages"

  });
  return messages;
};