'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class ai_models extends Model {
    static associate(models) {
      this.hasMany(models.ai_voices, { foreignKey: 'ai_model_id', as: 'voices', onDelete: 'CASCADE' });
    }
  }
  ai_models.init({
    name: { type: DataTypes.STRING(100), allowNull: false },
    provider: { type: DataTypes.STRING(100), allowNull: false },
    active: { type: DataTypes.BOOLEAN, defaultValue: true }
  }, {
    sequelize,
    modelName: 'ai_models',
    tableName: 'ai_models',
    timestamps: true
  });
  return ai_models;
};
