'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class ai_voices extends Model {
    static associate(models) {
      this.belongsTo(models.ai_models, { foreignKey: 'ai_model_id', as: 'model' });
    }
  }
  ai_voices.init({
    ai_model_id: { type: DataTypes.INTEGER, allowNull: false },
    voice_id: { type: DataTypes.STRING(100), allowNull: false },
    name: { type: DataTypes.STRING(100), allowNull: false },
    nationality: { type: DataTypes.STRING(100), allowNull: true },
    active: { type: DataTypes.BOOLEAN, defaultValue: true }
  }, {
    sequelize,
    modelName: 'ai_voices',
    tableName: 'ai_voices',
    timestamps: true
  });
  return ai_voices;
};
