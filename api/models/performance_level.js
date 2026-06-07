'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class performance_level extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.schools,{foreignKey:'school_id'})
    }
  }
  performance_level.init({
    school_id: DataTypes.INTEGER,
    label: DataTypes.STRING,
    description: DataTypes.TEXT,
    meta: DataTypes.JSON
  }, {
    sequelize,
    modelName: 'performance_level',
  });
  return performance_level;
};