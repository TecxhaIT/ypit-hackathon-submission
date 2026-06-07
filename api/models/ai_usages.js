'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class ai_usages extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.SchoolOwner, { foreignKey: 'owner_id' });
    }
  }
  ai_usages.init({
    owner_id: DataTypes.INTEGER,
    school_id: DataTypes.INTEGER,
    user_id: DataTypes.INTEGER,
    prompt_tokens: DataTypes.INTEGER,
    completion_tokens: DataTypes.INTEGER,
    total_tokens: DataTypes.INTEGER,
    model_used: DataTypes.STRING,
    purpose: DataTypes.STRING,
    response_status: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'ai_usages',
  });
  return ai_usages;
};