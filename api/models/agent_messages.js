'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class agent_messages extends Model {
    static associate(models) {
      this.belongsTo(models.agent_conversations, { foreignKey: 'conversation_id', as: 'conversation' })
    }
  }
  agent_messages.init({
    conversation_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    role: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    images: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    attachments: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'agent_messages',
    tableName: 'agent_messages',
    timestamps: false
  });
  return agent_messages;
};
