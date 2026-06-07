'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class agent_conversations extends Model {
    static associate(models) {
      this.hasMany(models.agent_messages, { foreignKey: 'conversation_id', as: 'messages', onDelete: 'CASCADE' })
    }
  }
  agent_conversations.init({
    owner_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    page_key: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    tab_key: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    uuid: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'agent_conversations',
    tableName: 'agent_conversations',
    hooks: {
      beforeCreate: (conversation) => {
        if (!conversation.uuid) {
          conversation.uuid = require('crypto').randomUUID();
        }
      }
    }
  });
  return agent_conversations;
};